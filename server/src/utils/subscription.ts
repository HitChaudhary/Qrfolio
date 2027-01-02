export const PLAN_TYPES = ["monthly", "quarterly", "half-yearly", "yearly"] as const;
export type PlanType = (typeof PLAN_TYPES)[number];

export type SubscriptionStatus = "Upcoming" | "Active" | "Expired";

export interface PlanDefinition {
  type: PlanType;
  label: string;
  months: number;
  durationLabel: string;
}

export const SUBSCRIPTION_PLANS: Record<PlanType, PlanDefinition> = {
  monthly: { type: "monthly", label: "Monthly", months: 1, durationLabel: "1 Month" },
  quarterly: { type: "quarterly", label: "Quarterly", months: 3, durationLabel: "3 Months" },
  "half-yearly": { type: "half-yearly", label: "Half-Yearly", months: 6, durationLabel: "6 Months" },
  yearly: { type: "yearly", label: "Yearly", months: 12, durationLabel: "12 Months" },
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const CALENDAR_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidPlanType(value: unknown): value is PlanType {
  return typeof value === "string" && (PLAN_TYPES as readonly string[]).includes(value);
}

/**
 * Parses a "YYYY-MM-DD" calendar date string into UTC midnight Date.
 * Rejects impossible calendar dates such as "2027-02-30" or "2027-04-31".
 */
export function parseCalendarDate(raw: unknown): Date | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const match = CALENDAR_DATE_RE.exec(trimmed);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);

  if (year < 1970 || year > 2100 || month < 0 || month > 11 || day < 1 || day > 31) {
    return null;
  }

  const candidate = new Date(Date.UTC(year, month, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  return candidate;
}

/**
 * Normalizes any Date to UTC midnight for its UTC calendar day.
 */
export function toUtcMidnight(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

/**
 * Formats a Date as "YYYY-MM-DD" using its UTC calendar components.
 */
export function toCalendarString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Calculates calendar-based expiry date by adding plan months while clamping
 * month-end overflow (e.g. Jan 31 + 1 month -> Feb 28/29; Feb 29 + 12 months -> Feb 28).
 */
export function calculateExpiryDate(startDate: Date, planType: PlanType): Date {
  const { months } = SUBSCRIPTION_PLANS[planType];
  const startYear = startDate.getUTCFullYear();
  const startMonth = startDate.getUTCMonth();
  const startDay = startDate.getUTCDate();

  const totalMonths = startMonth + months;
  const targetYear = startYear + Math.floor(totalMonths / 12);
  const targetMonth = totalMonths % 12;

  const daysInTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const targetDay = Math.min(startDay, daysInTargetMonth);

  return new Date(Date.UTC(targetYear, targetMonth, targetDay));
}

/**
 * Dynamically computes subscription status and remaining days relative to a calendar reference day.
 * - Upcoming: currentDate < startDate
 * - Active:   startDate <= currentDate < expiryDate
 * - Expired:  currentDate >= expiryDate
 */
export function computeSubscriptionMetrics(
  startDate: Date,
  expiryDate: Date,
  currentDate: Date = new Date()
): {
  status: SubscriptionStatus;
  remainingDays: number;
  daysUntilStart: number;
} {
  const start = toUtcMidnight(startDate).getTime();
  const expiry = toUtcMidnight(expiryDate).getTime();
  const today = toUtcMidnight(currentDate).getTime();

  let status: SubscriptionStatus;
  if (today < start) {
    status = "Upcoming";
  } else if (today < expiry) {
    status = "Active";
  } else {
    status = "Expired";
  }

  const remainingDays = today >= expiry ? 0 : Math.round((expiry - today) / MS_PER_DAY);
  const daysUntilStart = today < start ? Math.round((start - today) / MS_PER_DAY) : 0;

  return { status, remainingDays, daysUntilStart };
}
