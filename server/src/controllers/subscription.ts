import { Response } from "express";
import { HydratedDocument, Types } from "mongoose";
import { AuthRequest } from "../middleware/auth";
import { BusinessProfile } from "../models/BusinessProfile";
import { ISubscription, Subscription } from "../models/Subscription";
import { User } from "../models/User";
import { dayKey } from "../utils/stats";
import {
  PlanType,
  SUBSCRIPTION_PLANS,
  calculateExpiryDate,
  computeSubscriptionMetrics,
  isValidPlanType,
  parseCalendarDate,
  toCalendarString,
} from "../utils/subscription";

type SubDoc = HydratedDocument<ISubscription>;

const fail = (res: Response, status: number, message: string) =>
  res.status(status).json({ success: false, message });

const ID_RE = /^[a-f\d]{24}$/i;
const parseId = (raw: unknown): Types.ObjectId | null =>
  typeof raw === "string" && ID_RE.test(raw) ? new Types.ObjectId(raw) : null;

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function currentCalendarDay(): Date {
  return parseCalendarDate(dayKey()) ?? new Date();
}

export function subscriptionDto(sub: SubDoc, now: Date = currentCalendarDay()) {
  const plan = SUBSCRIPTION_PLANS[sub.planType];
  const { status, remainingDays, daysUntilStart } = computeSubscriptionMetrics(sub.startDate, sub.expiryDate, now);
  return {
    id: String(sub._id),
    userId: String(sub.userId),
    planType: sub.planType,
    planName: plan.label,
    durationMonths: plan.months,
    durationLabel: plan.durationLabel,
    startDate: toCalendarString(sub.startDate),
    expiryDate: toCalendarString(sub.expiryDate),
    status,
    remainingDays,
    daysUntilStart,
    allocatedBy: sub.allocatedBy ? String(sub.allocatedBy) : null,
    createdAt: sub.createdAt,
    updatedAt: sub.updatedAt,
  };
}

// ---------- Customer (read-only) ----------
export async function getMySubscription(req: AuthRequest, res: Response) {
  const userId = parseId(req.userId);
  if (!userId) return fail(res, 401, "Not authenticated");

  const sub = await Subscription.findOne({ userId });
  res.json({
    success: true,
    data: {
      subscription: sub ? subscriptionDto(sub) : null,
    },
  });
}

// ---------- Admin ----------
export async function listAdminSubscriptions(req: AuthRequest, res: Response) {
  const q = String(req.query.search ?? "").trim().slice(0, 80);
  const statusFilter = String(req.query.status ?? "").trim().toLowerCase();
  const page = Math.max(1, parseInt(String(req.query.page ?? "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit ?? "20"), 10) || 20));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userFilter: Record<string, any> = { role: { $ne: "admin" } };
  if (q) {
    const re = new RegExp(escapeRegex(q), "i");
    const matchingBusinesses = await BusinessProfile.find({ businessName: re }).select("userId").limit(300);
    const bizUserIds = matchingBusinesses.map((b) => b.userId);
    userFilter.$or = [
      { name: re },
      { email: re },
      ...(bizUserIds.length ? [{ _id: { $in: bizUserIds } }] : []),
    ];
  }

  const users = await User.find(userFilter)
    .sort({ createdAt: -1 })
    .select("name email isActive createdAt");

  const userIds = users.map((u) => u._id);
  const [businesses, subs] = userIds.length
    ? await Promise.all([
        BusinessProfile.find({ userId: { $in: userIds } }).select("userId businessName slug isActive"),
        Subscription.find({ userId: { $in: userIds } }),
      ])
    : [[], []];

  const bizByUser = new Map<string, { id: string; businessName: string; slug: string; isActive: boolean }>();
  for (const b of businesses) {
    const key = String(b.userId);
    if (!bizByUser.has(key)) {
      bizByUser.set(key, {
        id: String(b._id),
        businessName: b.businessName,
        slug: b.slug,
        isActive: b.isActive,
      });
    }
  }

  const now = currentCalendarDay();
  const subByUser = new Map<string, ReturnType<typeof subscriptionDto>>();
  for (const s of subs) {
    subByUser.set(String(s.userId), subscriptionDto(s, now));
  }

  const allItems = users.map((u) => {
    const id = String(u._id);
    return {
      customer: {
        id,
        name: u.name,
        email: u.email,
        isActive: u.isActive !== false,
        createdAt: u.createdAt,
      },
      business: bizByUser.get(id) ?? null,
      subscription: subByUser.get(id) ?? null,
    };
  });

  const filtered = statusFilter
    ? allItems.filter((row) => {
        if (statusFilter === "unassigned") return row.subscription === null;
        return row.subscription?.status.toLowerCase() === statusFilter;
      })
    : allItems;

  const total = filtered.length;
  const pages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, pages);
  const items = filtered.slice((safePage - 1) * limit, safePage * limit);

  res.json({
    success: true,
    data: {
      items,
      total,
      page: safePage,
      pages,
    },
  });
}

export async function getAdminUserSubscription(req: AuthRequest, res: Response) {
  const userId = parseId(req.params.userId);
  if (!userId) return fail(res, 400, "Invalid customer id");

  const user = await User.findById(userId).select("name email role isActive createdAt");
  if (!user) return fail(res, 404, "Customer not found");

  const [biz, sub] = await Promise.all([
    BusinessProfile.findOne({ userId }).select("businessName slug isActive"),
    Subscription.findOne({ userId }),
  ]);

  res.json({
    success: true,
    data: {
      customer: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        isActive: user.isActive !== false,
        createdAt: user.createdAt,
      },
      business: biz
        ? {
            id: String(biz._id),
            businessName: biz.businessName,
            slug: biz.slug,
            isActive: biz.isActive,
          }
        : null,
      subscription: sub ? subscriptionDto(sub) : null,
    },
  });
}

type ValidationResult =
  | { ok: false; error: string }
  | { ok: true; planType: PlanType; startDate: Date; expiryDate: Date };

function validateAllocationBody(body: Record<string, unknown>): ValidationResult {
  const { planType, startDate: rawStartDate } = body;
  if (!isValidPlanType(planType)) {
    return { ok: false, error: "Invalid plan type. Must be monthly, quarterly, half-yearly, or yearly." };
  }
  const startDate = parseCalendarDate(rawStartDate);
  if (!startDate) {
    return { ok: false, error: "Valid start date (YYYY-MM-DD) is required." };
  }
  const expiryDate = calculateExpiryDate(startDate, planType);
  return { ok: true, planType, startDate, expiryDate };
}

export async function assignSubscription(req: AuthRequest, res: Response) {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const userId = parseId(body.userId);
  if (!userId) return fail(res, 400, "Valid customer id is required");

  const parsed = validateAllocationBody(body);
  if (!parsed.ok) return fail(res, 400, parsed.error);

  const user = await User.findById(userId).select("_id role");
  if (!user) return fail(res, 404, "Customer not found");
  if (user.role === "admin") return fail(res, 400, "Subscriptions can only be assigned to customer accounts");

  const existing = await Subscription.findOne({ userId }).select("_id");
  if (existing) {
    return fail(res, 409, "Customer already has a subscription. Please update the existing subscription instead.");
  }

  const adminId = parseId(req.userId);
  const sub = await Subscription.create({
    userId,
    planType: parsed.planType,
    startDate: parsed.startDate,
    expiryDate: parsed.expiryDate,
    allocatedBy: adminId,
  });

  res.status(201).json({
    success: true,
    data: { subscription: subscriptionDto(sub) },
  });
}

export async function updateSubscription(req: AuthRequest, res: Response) {
  const userId = parseId(req.params.userId);
  if (!userId) return fail(res, 400, "Invalid customer id");

  const parsed = validateAllocationBody((req.body ?? {}) as Record<string, unknown>);
  if (!parsed.ok) return fail(res, 400, parsed.error);

  const user = await User.findById(userId).select("_id role");
  if (!user) return fail(res, 404, "Customer not found");
  if (user.role === "admin") return fail(res, 400, "Subscriptions can only be assigned to customer accounts");

  const adminId = parseId(req.userId);
  const updated = await Subscription.findOneAndUpdate(
    { userId },
    {
      $set: {
        planType: parsed.planType,
        startDate: parsed.startDate,
        expiryDate: parsed.expiryDate,
        allocatedBy: adminId,
      },
    },
    { new: true }
  );

  if (!updated) {
    return fail(res, 404, "No subscription found for this customer");
  }

  res.json({
    success: true,
    data: { subscription: subscriptionDto(updated) },
  });
}
