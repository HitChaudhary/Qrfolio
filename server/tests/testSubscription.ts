import assert from "node:assert";
import http from "node:http";
import mongoose from "mongoose";
import app from "../src/app";
import { env } from "../src/config/env";
import { BusinessProfile } from "../src/models/BusinessProfile";
import { Subscription } from "../src/models/Subscription";
import { User } from "../src/models/User";
import { signToken } from "../src/utils/token";
import {
  PLAN_TYPES,
  SUBSCRIPTION_PLANS,
  calculateExpiryDate,
  computeSubscriptionMetrics,
  isValidPlanType,
  parseCalendarDate,
  toCalendarString,
} from "../src/utils/subscription";
import {
  calculateExpiryDateString,
  previewSubscriptionStatus,
} from "../../client/src/lib/subscription";

console.log("=== RUNNING SUBSCRIPTION MANAGEMENT TESTS ===\n");

// 1. Plan definitions & validation
console.log("Test 1: Verify all four subscription plans");
assert.deepStrictEqual(PLAN_TYPES, ["monthly", "quarterly", "half-yearly", "yearly"]);
assert.strictEqual(SUBSCRIPTION_PLANS.monthly.months, 1);
assert.strictEqual(SUBSCRIPTION_PLANS.quarterly.months, 3);
assert.strictEqual(SUBSCRIPTION_PLANS["half-yearly"].months, 6);
assert.strictEqual(SUBSCRIPTION_PLANS.yearly.months, 12);
assert.strictEqual(isValidPlanType("yearly"), true);
assert.strictEqual(isValidPlanType("weekly"), false);
console.log("✓ Passed");

// 2. Calendar-based expiry calculation (month-end & leap years)
console.log("\nTest 2: Calendar-based expiry calculation & client/server parity");
const expiryCases: Array<{ start: string; plan: (typeof PLAN_TYPES)[number]; expected: string }> = [
  { start: "2027-01-01", plan: "yearly", expected: "2028-01-01" }, // prompt example
  { start: "2027-01-01", plan: "monthly", expected: "2027-02-01" },
  { start: "2027-01-01", plan: "quarterly", expected: "2027-04-01" },
  { start: "2027-01-01", plan: "half-yearly", expected: "2027-07-01" },
  { start: "2027-01-31", plan: "monthly", expected: "2027-02-28" }, // non-leap Feb clamp
  { start: "2024-01-31", plan: "monthly", expected: "2024-02-29" }, // leap Feb clamp
  { start: "2027-03-31", plan: "monthly", expected: "2027-04-30" }, // 30-day month clamp
  { start: "2028-02-29", plan: "yearly", expected: "2029-02-28" }, // leap day + 12 months
  { start: "2027-02-28", plan: "yearly", expected: "2028-02-28" },
  { start: "2027-10-15", plan: "quarterly", expected: "2028-01-15" }, // year rollover
];

for (const c of expiryCases) {
  const start = parseCalendarDate(c.start);
  assert.ok(start, `Valid start date expected: ${c.start}`);
  const serverExpiry = toCalendarString(calculateExpiryDate(start, c.plan));
  const clientExpiry = calculateExpiryDateString(c.start, c.plan);
  assert.strictEqual(serverExpiry, c.expected, `Server expiry mismatch for ${c.start} + ${c.plan}`);
  assert.strictEqual(clientExpiry, c.expected, `Client expiry mismatch for ${c.start} + ${c.plan}`);
}

assert.strictEqual(parseCalendarDate("2027-02-30"), null, "Feb 30 must be rejected");
assert.strictEqual(parseCalendarDate("2027-04-31"), null, "Apr 31 must be rejected");
assert.strictEqual(parseCalendarDate("invalid"), null, "Non-date string must be rejected");
console.log("✓ Passed");

// 3. Dynamic status & remaining days
console.log("\nTest 3: Dynamic status (Upcoming, Active, Expired) and remainingDays");
const subStart = parseCalendarDate("2027-01-10")!;
const subExpiry = calculateExpiryDate(subStart, "monthly"); // 2027-02-10

const beforeStart = computeSubscriptionMetrics(subStart, subExpiry, parseCalendarDate("2027-01-05")!);
assert.strictEqual(beforeStart.status, "Upcoming");
assert.strictEqual(beforeStart.daysUntilStart, 5);
assert.strictEqual(beforeStart.remainingDays, 36);

const onStart = computeSubscriptionMetrics(subStart, subExpiry, parseCalendarDate("2027-01-10")!);
assert.strictEqual(onStart.status, "Active");
assert.strictEqual(onStart.remainingDays, 31);

const dayBeforeExpiry = computeSubscriptionMetrics(subStart, subExpiry, parseCalendarDate("2027-02-09")!);
assert.strictEqual(dayBeforeExpiry.status, "Active");
assert.strictEqual(dayBeforeExpiry.remainingDays, 1);

const onExpiry = computeSubscriptionMetrics(subStart, subExpiry, parseCalendarDate("2027-02-10")!);
assert.strictEqual(onExpiry.status, "Expired");
assert.strictEqual(onExpiry.remainingDays, 0);

const afterExpiry = computeSubscriptionMetrics(subStart, subExpiry, parseCalendarDate("2027-03-01")!);
assert.strictEqual(afterExpiry.status, "Expired");
assert.strictEqual(afterExpiry.remainingDays, 0);

const clientPreview = previewSubscriptionStatus("2027-01-01", "2028-01-01");
assert.ok(clientPreview !== null);
console.log("✓ Passed");

// 4. HTTP Integration + Role-Based Security Tests
console.log("\nTest 4: API endpoints, admin allocation/update, customer visibility, and RBAC");

async function runHttpTests() {
  if (!env.jwtSecret) {
    env.jwtSecret = "test-subscription-jwt-secret";
  }

  const adminId = "650000000000000000000001";
  const cust1Id = "650000000000000000000002";
  const cust2Id = "650000000000000000000003";

  const mockUsers = [
    { _id: adminId, name: "Root Admin", email: "admin@qrfolio.io", role: "admin", isActive: true, createdAt: new Date("2026-01-01T00:00:00Z") },
    { _id: cust1Id, name: "Aarav Patel", email: "aarav@cafe.in", role: "user", isActive: true, createdAt: new Date("2026-02-01T00:00:00Z") },
    { _id: cust2Id, name: "Meera Shah", email: "meera@threads.in", role: "user", isActive: true, createdAt: new Date("2026-03-01T00:00:00Z") },
  ];

  const mockBusinesses = [
    { _id: "660000000000000000000011", userId: cust1Id, businessName: "Nilkanth Cafe", slug: "nilkanth-cafe", isActive: true },
    { _id: "660000000000000000000012", userId: cust2Id, businessName: "Urban Threads", slug: "urban-threads", isActive: true },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subStore: any[] = [];

  // Backup originals
  const origReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, "readyState");
  const origUserFindById = User.findById;
  const origUserFind = User.find;
  const origBizFind = BusinessProfile.find;
  const origBizFindOne = BusinessProfile.findOne;
  const origSubFindOne = Subscription.findOne;
  const origSubFind = Subscription.find;
  const origSubCreate = Subscription.create;
  const origSubUpdate = Subscription.findOneAndUpdate;

  const wrapQuery = <T>(val: T) => {
    const q = {
      select: () => q,
      sort: () => q,
      limit: () => q,
      then: (resolve: (v: T) => unknown, reject?: (e: unknown) => unknown) =>
        Promise.resolve(val).then(resolve, reject),
    };
    return q;
  };

  Object.defineProperty(mongoose.connection, "readyState", { configurable: true, get: () => 1 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (User as any).findById = (id: unknown) => {
    const found = mockUsers.find((u) => String(u._id) === String(id)) ?? null;
    return wrapQuery(found);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (User as any).find = (filter: Record<string, any> = {}) => {
    let list = [...mockUsers];
    if (filter.role?.$ne === "admin") list = list.filter((u) => u.role !== "admin");
    if (Array.isArray(filter.$or)) {
      list = list.filter((u) =>
        filter.$or.some((cond: Record<string, unknown>) => {
          if (cond.name instanceof RegExp) return cond.name.test(u.name);
          if (cond.email instanceof RegExp) return cond.email.test(u.email);
          if (cond._id && typeof cond._id === "object" && "$in" in cond._id) {
            const ids = (cond._id as { $in: unknown[] }).$in.map(String);
            return ids.includes(String(u._id));
          }
          return false;
        })
      );
    }
    return wrapQuery(list);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (BusinessProfile as any).find = (filter: Record<string, any> = {}) => {
    let list = [...mockBusinesses];
    if (filter.businessName instanceof RegExp) {
      list = list.filter((b) => filter.businessName.test(b.businessName));
    }
    if (filter.userId?.$in) {
      const ids = filter.userId.$in.map(String);
      list = list.filter((b) => ids.includes(String(b.userId)));
    }
    return wrapQuery(list);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (BusinessProfile as any).findOne = (filter: Record<string, any> = {}) => {
    const found = mockBusinesses.find((b) => String(b.userId) === String(filter.userId)) ?? null;
    return wrapQuery(found);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Subscription as any).findOne = (filter: Record<string, any> = {}) => {
    const found = subStore.find((s) => String(s.userId) === String(filter.userId)) ?? null;
    return wrapQuery(found);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Subscription as any).find = (filter: Record<string, any> = {}) => {
    let list = [...subStore];
    if (filter.userId?.$in) {
      const ids = filter.userId.$in.map(String);
      list = list.filter((s) => ids.includes(String(s.userId)));
    }
    return wrapQuery(list);
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Subscription as any).create = async (doc: any) => {
    const now = new Date();
    const created = {
      _id: `67000000000000000000000${subStore.length + 1}`,
      ...doc,
      createdAt: now,
      updatedAt: now,
    };
    subStore.push(created);
    return created;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (Subscription as any).findOneAndUpdate = async (filter: Record<string, any>, update: any) => {
    const found = subStore.find((s) => String(s.userId) === String(filter.userId));
    if (!found) return null;
    Object.assign(found, update.$set, { updatedAt: new Date() });
    return found;
  };

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const adminToken = signToken(adminId);
  const cust1Token = signToken(cust1Id);

  async function req(method: string, path: string, token?: string, body?: unknown) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const json = await res.json();
    return { status: res.status, json };
  }

  try {
    // Unauthenticated checks
    const unauthCust = await req("GET", "/api/subscription/me");
    assert.strictEqual(unauthCust.status, 401);

    const unauthAdmin = await req("GET", "/api/admin/subscriptions");
    assert.strictEqual(unauthAdmin.status, 401);

    // Customer cannot allocate or update via admin APIs or write to /api/subscription/me
    const custTryAdminList = await req("GET", "/api/admin/subscriptions", cust1Token);
    assert.strictEqual(custTryAdminList.status, 403);

    const custTryAssign = await req("POST", "/api/admin/subscriptions", cust1Token, {
      userId: cust1Id,
      planType: "yearly",
      startDate: "2027-01-01",
    });
    assert.strictEqual(custTryAssign.status, 403);

    const custTryUpdate = await req("PUT", `/api/admin/subscriptions/${cust1Id}`, cust1Token, {
      planType: "yearly",
      startDate: "2027-01-01",
    });
    assert.strictEqual(custTryUpdate.status, 403);

    const custTrySelfPost = await req("POST", "/api/subscription/me", cust1Token, {
      planType: "yearly",
    });
    assert.strictEqual(custTrySelfPost.status, 404);

    // Customer before assignment sees null
    const custBefore = await req("GET", "/api/subscription/me", cust1Token);
    assert.strictEqual(custBefore.status, 200);
    assert.strictEqual(custBefore.json.data.subscription, null);

    // Validation errors on admin assign
    const badPlan = await req("POST", "/api/admin/subscriptions", adminToken, {
      userId: cust1Id,
      planType: "lifetime",
      startDate: "2027-01-01",
    });
    assert.strictEqual(badPlan.status, 400);

    const badDate = await req("POST", "/api/admin/subscriptions", adminToken, {
      userId: cust1Id,
      planType: "monthly",
      startDate: "2027-02-30",
    });
    assert.strictEqual(badDate.status, 400);

    // Admin assigns Yearly plan starting 2027-01-01
    const assigned = await req("POST", "/api/admin/subscriptions", adminToken, {
      userId: cust1Id,
      planType: "yearly",
      startDate: "2027-01-01",
    });
    assert.strictEqual(assigned.status, 201);
    assert.strictEqual(assigned.json.data.subscription.planName, "Yearly");
    assert.strictEqual(assigned.json.data.subscription.startDate, "2027-01-01");
    assert.strictEqual(assigned.json.data.subscription.expiryDate, "2028-01-01");
    assert.strictEqual(assigned.json.data.subscription.allocatedBy, adminId);

    // Duplicate POST returns 409
    const dupAssign = await req("POST", "/api/admin/subscriptions", adminToken, {
      userId: cust1Id,
      planType: "monthly",
      startDate: "2027-01-01",
    });
    assert.strictEqual(dupAssign.status, 409);

    // Customer sees their assigned subscription
    const custAfter = await req("GET", "/api/subscription/me", cust1Token);
    assert.strictEqual(custAfter.status, 200);
    assert.strictEqual(custAfter.json.data.subscription.planName, "Yearly");
    assert.strictEqual(custAfter.json.data.subscription.expiryDate, "2028-01-01");
    assert.ok(["Upcoming", "Active", "Expired"].includes(custAfter.json.data.subscription.status));

    // Admin updates to Half-Yearly starting 2026-01-01 -> expires 2026-07-01 (Expired in 2027)
    const updated = await req("PUT", `/api/admin/subscriptions/${cust1Id}`, adminToken, {
      planType: "half-yearly",
      startDate: "2026-01-01",
    });
    assert.strictEqual(updated.status, 200);
    assert.strictEqual(updated.json.data.subscription.planName, "Half-Yearly");
    assert.strictEqual(updated.json.data.subscription.expiryDate, "2026-07-01");
    assert.strictEqual(updated.json.data.subscription.status, "Expired");
    assert.strictEqual(updated.json.data.subscription.remainingDays, 0);

    // Admin searches customers by business name ("Nilkanth") and customer name ("Meera")
    const searchByBiz = await req("GET", "/api/admin/subscriptions?search=Nilkanth", adminToken);
    assert.strictEqual(searchByBiz.status, 200);
    assert.strictEqual(searchByBiz.json.data.items.length, 1);
    assert.strictEqual(searchByBiz.json.data.items[0].business.businessName, "Nilkanth Cafe");

    const searchByName = await req("GET", "/api/admin/subscriptions?search=Meera", adminToken);
    assert.strictEqual(searchByName.status, 200);
    assert.strictEqual(searchByName.json.data.items.length, 1);
    assert.strictEqual(searchByName.json.data.items[0].customer.name, "Meera Shah");
    assert.strictEqual(searchByName.json.data.items[0].subscription, null);

    console.log("✓ Passed");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (origReadyState) Object.defineProperty(mongoose.connection, "readyState", origReadyState);
    User.findById = origUserFindById;
    User.find = origUserFind;
    BusinessProfile.find = origBizFind;
    BusinessProfile.findOne = origBizFindOne;
    Subscription.findOne = origSubFindOne;
    Subscription.find = origSubFind;
    Subscription.create = origSubCreate;
    Subscription.findOneAndUpdate = origSubUpdate;
  }
}

runHttpTests()
  .then(() => {
    console.log("\n🎉 ALL SUBSCRIPTION TESTS PASSED SUCCESSFULLY!");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
