import type { PlanType, SubscriptionStatus } from "./types";

export interface SubscriptionPlanOption {
  type: PlanType;
  label: string;
  months: number;
  durationLabel: string;
}

export const SUBSCRIPTION_PLAN_OPTIONS: SubscriptionPlanOption[] = [
  { type: "monthly", label: "Monthly", months: 1, durationLabel: "1 Month" },
  { type: "quarterly", label: "Quarterly", months: 3, durationLabel: "3 Months" },
  { type: "half-yearly", label: "Half-Yearly", months: 6, durationLabel: "6 Months" },
  { type: "yearly", label: "Yearly", months: 12, durationLabel: "12 Months" },
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CALENDAR_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function todayCalendarString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseCalendarDateUtc(raw?: string | null): Date | null {
  if (!raw) return null;
  const trimmed = raw.trim().slice(0, 10);
  const match = CALENDAR_DATE_RE.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month || d.getUTCDate() !== day) {
    return null;
  }
  return d;
}

export function calculateExpiryDateString(startDateStr: string, planType: PlanType): string {
  const start = parseCalendarDateUtc(startDateStr);
  if (!start) return "";

  const plan = SUBSCRIPTION_PLAN_OPTIONS.find((p) => p.type === planType);
  if (!plan) return "";

  const startYear = start.getUTCFullYear();
  const startMonth = start.getUTCMonth();
  const startDay = start.getUTCDate();

  const totalMonths = startMonth + plan.months;
  const targetYear = startYear + Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;

  const daysInTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay = Math.min(startDay, daysInTargetMonth);

  const expiry = new Date(Date.UTC(targetYear, targetMonth, targetDay));
  return expiry.toISOString().slice(0, 10);
}

export function previewSubscriptionStatus(
  startDateStr: string,
  expiryDateStr: string
): { status: SubscriptionStatus; remainingDays: number; daysUntilStart: number } | null {
  const start = parseCalendarDateUtc(startDateStr);
  const expiry = parseCalendarDateUtc(expiryDateStr);
  const today = parseCalendarDateUtc(todayCalendarString());
  if (!start || !expiry || !today) return null;

  const startMs = start.getTime();
  const expiryMs = expiry.getTime();
  const todayMs = today.getTime();

  let status: SubscriptionStatus;
  if (todayMs < startMs) status = "Upcoming";
  else if (todayMs < expiryMs) status = "Active";
  else status = "Expired";

  const remainingDays = todayMs >= expiryMs ? 0 : Math.round((expiryMs - todayMs) / MS_PER_DAY);
  const daysUntilStart = todayMs < startMs ? Math.round((startMs - todayMs) / MS_PER_DAY) : 0;

  return { status, remainingDays, daysUntilStart };
}

export function formatCalendarDate(raw?: string | null): string {
  const d = parseCalendarDateUtc(raw);
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function statusPillClass(status: SubscriptionStatus): string {
  switch (status) {
    case "Active":
      return "bg-emerald-50 text-emerald-800 border border-emerald-200";
    case "Upcoming":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "Expired":
      return "bg-rose-50 text-rose-700 border border-rose-200";
  }
}

export function statusDotClass(status: SubscriptionStatus): string {
  switch (status) {
    case "Active":
      return "bg-emerald-500 animate-pulse";
    case "Upcoming":
      return "bg-amber-500";
    case "Expired":
      return "bg-rose-500";
  }
}
