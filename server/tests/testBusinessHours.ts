import assert from "node:assert";
import http from "node:http";
import mongoose from "mongoose";
import app from "../src/app";
import { env } from "../src/config/env";
import { BusinessProfile } from "../src/models/BusinessProfile";
import { User } from "../src/models/User";
import { signToken } from "../src/utils/token";
import {
  DAYS_OF_WEEK,
  DayHoursInput,
  getBusinessOpenStatus as serverOpenStatus,
  validateBusinessHours,
} from "../src/utils/businessHours";
import {
  formatDayRange,
  formatTime12h,
  getBusinessOpenStatus as clientOpenStatus,
  validateWeeklyHours,
} from "../../client/src/lib/businessHours";

console.log("=== RUNNING BUSINESS HOURS TESTS ===\n");

function makeSampleSchedule(): DayHoursInput[] {
  return [
    { day: "monday", isOpen: true, openTime: "10:00", closeTime: "21:00", isOvernight: false },
    { day: "tuesday", isOpen: true, openTime: "10:00", closeTime: "21:00", isOvernight: false },
    { day: "wednesday", isOpen: true, openTime: "10:00", closeTime: "21:00", isOvernight: false },
    { day: "thursday", isOpen: true, openTime: "10:00", closeTime: "21:00", isOvernight: false },
    { day: "friday", isOpen: true, openTime: "18:00", closeTime: "02:00", isOvernight: true },
    { day: "saturday", isOpen: true, openTime: "10:00", closeTime: "22:00", isOvernight: false },
    { day: "sunday", isOpen: false, openTime: "10:00", closeTime: "21:00", isOvernight: false },
  ];
}

// 1. Validation tests
console.log("Test 1: Business hours validation (per-day timings, closed days, invalid close <= open, overnight)");
const validRes = validateBusinessHours(makeSampleSchedule());
assert.ok("value" in validRes, "Valid weekly schedule must pass");
assert.strictEqual(validRes.value.length, DAYS_OF_WEEK.length);
assert.strictEqual(validateWeeklyHours(makeSampleSchedule()), null);

// Closing time earlier than opening time (non-overnight) must fail
const badOrder = makeSampleSchedule();
badOrder[0] = { day: "monday", isOpen: true, openTime: "21:00", closeTime: "10:00", isOvernight: false };
const badOrderRes = validateBusinessHours(badOrder);
assert.ok("error" in badOrderRes, "Closing before opening without overnight must fail");
assert.ok(validateWeeklyHours(badOrder)?.includes("Closing time must be later than opening time"));

// Equal opening and closing time must fail
const sameTime = makeSampleSchedule();
sameTime[1] = { day: "tuesday", isOpen: true, openTime: "10:00", closeTime: "10:00", isOvernight: false };
assert.ok("error" in validateBusinessHours(sameTime), "Equal open and close time must fail");

// Missing day must fail
assert.ok("error" in validateBusinessHours(makeSampleSchedule().slice(0, 6)), "Incomplete week must fail");
console.log("✓ Passed");

// 2. Formatting tests
console.log("\nTest 2: Time formatting & weekly schedule display");
assert.strictEqual(formatTime12h("10:00"), "10:00 AM");
assert.strictEqual(formatTime12h("21:00"), "09:00 PM");
assert.strictEqual(formatTime12h("00:00"), "12:00 AM");
assert.strictEqual(formatDayRange(makeSampleSchedule()[0]), "10:00 AM – 09:00 PM");
assert.strictEqual(formatDayRange(makeSampleSchedule()[6]), "Closed");
console.log("✓ Passed");

// 3. Automatic Open/Closed status (daytime, closed day, overnight past midnight)
console.log("\nTest 3: Automatic Open/Closed status calculation & overnight support");
const schedule = makeSampleSchedule();

// Monday (2027-01-04) 09:59 -> CLOSED
const monBefore = new Date(2027, 0, 4, 9, 59, 0);
assert.strictEqual(serverOpenStatus(schedule, monBefore).status, "CLOSED");
assert.strictEqual(clientOpenStatus(schedule, monBefore).status, "CLOSED");

// Monday 10:00 -> OPEN
const monOpen = new Date(2027, 0, 4, 10, 0, 0);
assert.strictEqual(serverOpenStatus(schedule, monOpen).status, "OPEN");
assert.strictEqual(clientOpenStatus(schedule, monOpen).status, "OPEN");

// Monday 21:00 -> CLOSED
const monClose = new Date(2027, 0, 4, 21, 0, 0);
assert.strictEqual(serverOpenStatus(schedule, monClose).status, "CLOSED");
assert.strictEqual(clientOpenStatus(schedule, monClose).status, "CLOSED");

// Sunday (2027-01-10) 14:00 -> CLOSED
const sunAfternoon = new Date(2027, 0, 10, 14, 0, 0);
assert.strictEqual(serverOpenStatus(schedule, sunAfternoon).status, "CLOSED");
assert.strictEqual(clientOpenStatus(schedule, sunAfternoon).status, "CLOSED");

// Friday (2027-01-08) 17:59 -> CLOSED; 22:00 -> OPEN (overnight start)
const friBefore = new Date(2027, 0, 8, 17, 59, 0);
assert.strictEqual(serverOpenStatus(schedule, friBefore).status, "CLOSED");
const friNight = new Date(2027, 0, 8, 22, 0, 0);
assert.strictEqual(serverOpenStatus(schedule, friNight).status, "OPEN");
assert.strictEqual(clientOpenStatus(schedule, friNight).status, "OPEN");

// Saturday (2027-01-09) 01:30 AM -> OPEN (Friday's overnight carryover!)
const satEarlyMorning = new Date(2027, 0, 9, 1, 30, 0);
const satStatusServer = serverOpenStatus(schedule, satEarlyMorning);
const satStatusClient = clientOpenStatus(schedule, satEarlyMorning);
assert.strictEqual(satStatusServer.status, "OPEN");
assert.strictEqual(satStatusServer.isOvernightCarryover, true);
assert.strictEqual(satStatusClient.status, "OPEN");
assert.strictEqual(satStatusClient.isOvernightCarryover, true);

// Saturday 02:00 AM -> CLOSED (overnight ended, Saturday opens at 10:00 AM)
const satAfterOvernight = new Date(2027, 0, 9, 2, 0, 0);
assert.strictEqual(serverOpenStatus(schedule, satAfterOvernight).status, "CLOSED");
assert.strictEqual(clientOpenStatus(schedule, satAfterOvernight).status, "CLOSED");
console.log("✓ Passed");

// 4. HTTP Integration tests: save, edit, ownership check, and public profile retrieval
console.log("\nTest 4: Business Hours API save, update, authorization & public profile");

async function runHttpTests() {
  if (!env.jwtSecret) {
    env.jwtSecret = "test-business-hours-secret";
  }

  const ownerId = "650000000000000000000101";
  const otherId = "650000000000000000000102";
  const bizId = "660000000000000000000201";

  const mockUsers = [
    { _id: ownerId, name: "Owner", email: "owner@cafe.in", phone: "+91 98765 00000", location: "Ahmedabad", role: "user", isActive: true },
    { _id: otherId, name: "Other", email: "other@cafe.in", phone: "", location: "", role: "user", isActive: true },
  ];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bizStore: any = {
    _id: new mongoose.Types.ObjectId(bizId),
    id: bizId,
    userId: new mongoose.Types.ObjectId(ownerId),
    businessName: "Nilkanth Cafe",
    description: "Chai & Snacks",
    category: "Cafe",
    slug: "nilkanth-cafe",
    phone: "+91 98765 00000",
    location: "Ahmedabad",
    businessHours: [],
    logoUrl: "",
    logoPublicId: "",
    links: [
      {
        _id: new mongoose.Types.ObjectId("660000000000000000000301"),
        title: "Directions on Google Maps",
        url: "https://maps.google.com/?q=Nilkanth+Cafe",
        icon: "google-maps",
        isActive: true,
        position: 0,
        clickCount: 0,
      },
    ],
    scanCount: 5,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    set(fields: Record<string, any>) {
      Object.assign(this, fields);
    },
    async save() {
      this.updatedAt = new Date();
      return this;
    },
  };

  const origReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, "readyState");
  const origUserFindById = User.findById;
  const origBizFindOne = BusinessProfile.findOne;
  const origBizExists = BusinessProfile.exists;

  const wrapQuery = <T>(val: T) => {
    const q = {
      select: () => q,
      populate: () => q,
      then: (resolve: (v: T) => unknown, reject?: (e: unknown) => unknown) =>
        Promise.resolve(val).then(resolve, reject),
    };
    return q;
  };

  Object.defineProperty(mongoose.connection, "readyState", { configurable: true, get: () => 1 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (User as any).findById = (id: unknown) => wrapQuery(mockUsers.find((u) => String(u._id) === String(id)) ?? null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (BusinessProfile as any).exists = async () => null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (BusinessProfile as any).findOne = (filter: Record<string, unknown>) => {
    if (filter.slug === bizStore.slug && filter.isActive === true) {
      return wrapQuery(bizStore);
    }
    if (String(filter._id) === bizId && String(filter.userId) === ownerId) {
      return wrapQuery(bizStore);
    }
    return wrapQuery(null);
  };

  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const ownerToken = signToken(ownerId);
  const otherToken = signToken(otherId);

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
    // Reject invalid business hours via API
    const invalidRes = await req("PUT", `/api/business/${bizId}`, ownerToken, {
      businessHours: badOrder,
    });
    assert.strictEqual(invalidRes.status, 400);

    // Other customer cannot modify owner's schedule
    const otherRes = await req("PUT", `/api/business/${bizId}`, otherToken, {
      businessHours: schedule,
    });
    assert.strictEqual(otherRes.status, 404);

    // Owner updates business hours
    const updateRes = await req("PUT", `/api/business/${bizId}`, ownerToken, {
      businessHours: schedule,
    });
    assert.strictEqual(updateRes.status, 200);
    assert.strictEqual(updateRes.json.data.business.businessHours.length, 7);
    assert.strictEqual(updateRes.json.data.business.businessHours[6].isOpen, false);

    // Public profile returns businessHours AND preserves Google Maps link + phone
    const pubRes = await req("GET", "/api/public/nilkanth-cafe");
    assert.strictEqual(pubRes.status, 200);
    assert.strictEqual(pubRes.json.data.businessHours.length, 7);
    assert.strictEqual(pubRes.json.data.phone, "+91 98765 00000");
    assert.strictEqual(pubRes.json.data.links[0].icon, "google-maps");
    console.log("✓ Passed");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    if (origReadyState) Object.defineProperty(mongoose.connection, "readyState", origReadyState);
    User.findById = origUserFindById;
    BusinessProfile.findOne = origBizFindOne;
    BusinessProfile.exists = origBizExists;
  }
}

runHttpTests()
  .then(() => {
    console.log("\n🎉 ALL BUSINESS HOURS TESTS PASSED SUCCESSFULLY!");
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
