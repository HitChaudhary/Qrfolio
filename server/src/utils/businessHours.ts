export const DAYS_OF_WEEK = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
};

export interface DayHoursInput {
  day: DayOfWeek;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  isOvernight?: boolean;
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseTimeMinutes(raw: unknown): number | null {
  if (typeof raw !== "string") return null;
  const match = TIME_RE.exec(raw.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function validateBusinessHours(
  raw: unknown
): { error: string } | { value: DayHoursInput[] } {
  if (!Array.isArray(raw)) {
    return { error: "Business hours must be a weekly list of 7 days." };
  }

  const byDay = new Map<DayOfWeek, DayHoursInput>();

  for (const item of raw) {
    if (!item || typeof item !== "object") {
      return { error: "Invalid business hours entry." };
    }
    const obj = item as Record<string, unknown>;
    const dayRaw = String(obj.day ?? "").trim().toLowerCase() as DayOfWeek;
    if (!(DAYS_OF_WEEK as readonly string[]).includes(dayRaw)) {
      return { error: `Invalid day of week: ${String(obj.day ?? "")}` };
    }
    if (byDay.has(dayRaw)) {
      return { error: `Duplicate schedule entry for ${DAY_LABELS[dayRaw]}.` };
    }

    const isOpen = Boolean(obj.isOpen);
    const isOvernight = Boolean(obj.isOvernight);
    const openTime = typeof obj.openTime === "string" ? obj.openTime.trim() : "09:00";
    const closeTime = typeof obj.closeTime === "string" ? obj.closeTime.trim() : "21:00";

    if (isOpen) {
      const openMin = parseTimeMinutes(openTime);
      const closeMin = parseTimeMinutes(closeTime);
      if (openMin === null || closeMin === null) {
        return { error: `Please enter valid opening and closing times for ${DAY_LABELS[dayRaw]}.` };
      }

      if (isOvernight) {
        if (closeMin >= openMin) {
          return {
            error: `For overnight hours on ${DAY_LABELS[dayRaw]}, closing time must be earlier in the next day than opening time.`,
          };
        }
      } else if (closeMin <= openMin) {
        return {
          error: `Closing time must be later than opening time for ${DAY_LABELS[dayRaw]}.`,
        };
      }

      byDay.set(dayRaw, { day: dayRaw, isOpen: true, openTime, closeTime, isOvernight });
    } else {
      const safeOpen = parseTimeMinutes(openTime) !== null ? openTime : "09:00";
      const safeClose = parseTimeMinutes(closeTime) !== null ? closeTime : "21:00";
      byDay.set(dayRaw, {
        day: dayRaw,
        isOpen: false,
        openTime: safeOpen,
        closeTime: safeClose,
        isOvernight: false,
      });
    }
  }

  if (byDay.size !== DAYS_OF_WEEK.length) {
    return { error: "Business hours must include all 7 days from Monday to Sunday." };
  }

  return {
    value: DAYS_OF_WEEK.map((d) => byDay.get(d)!),
  };
}

export function serializeBusinessHours(
  raw?: Array<{
    day: string;
    isOpen: boolean;
    openTime: string;
    closeTime: string;
    isOvernight?: boolean;
  }> | null
): DayHoursInput[] {
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const byDay = new Map<string, DayHoursInput>();
  for (const item of raw) {
    const day = String(item.day ?? "").toLowerCase() as DayOfWeek;
    if ((DAYS_OF_WEEK as readonly string[]).includes(day)) {
      byDay.set(day, {
        day,
        isOpen: Boolean(item.isOpen),
        openTime: item.openTime || "09:00",
        closeTime: item.closeTime || "21:00",
        isOvernight: Boolean(item.isOvernight),
      });
    }
  }
  if (byDay.size === 0) return [];
  return DAYS_OF_WEEK.map(
    (d) =>
      byDay.get(d) ?? {
        day: d,
        isOpen: false,
        openTime: "09:00",
        closeTime: "21:00",
        isOvernight: false,
      }
  );
}

const JS_DAY_TO_KEY: DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export function getBusinessOpenStatus(
  schedule: DayHoursInput[],
  now: Date = new Date()
): {
  isOpen: boolean;
  status: "OPEN" | "CLOSED";
  todayEntry: DayHoursInput | null;
  activeEntry: DayHoursInput | null;
  isOvernightCarryover: boolean;
} {
  if (!schedule.length) {
    return { isOpen: false, status: "CLOSED", todayEntry: null, activeEntry: null, isOvernightCarryover: false };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayIdx = now.getDay();
  const todayKey = JS_DAY_TO_KEY[todayIdx];
  const yesterdayKey = JS_DAY_TO_KEY[(todayIdx + 6) % 7];

  const todayEntry = schedule.find((d) => d.day === todayKey) ?? null;
  const yesterdayEntry = schedule.find((d) => d.day === yesterdayKey) ?? null;

  // 1. Check yesterday's overnight shift extending past midnight into today
  if (yesterdayEntry?.isOpen) {
    const yOpen = parseTimeMinutes(yesterdayEntry.openTime);
    const yClose = parseTimeMinutes(yesterdayEntry.closeTime);
    if (
      yOpen !== null &&
      yClose !== null &&
      (yesterdayEntry.isOvernight || yClose < yOpen) &&
      nowMinutes < yClose
    ) {
      return {
        isOpen: true,
        status: "OPEN",
        todayEntry,
        activeEntry: yesterdayEntry,
        isOvernightCarryover: true,
      };
    }
  }

  // 2. Check today's operating window
  if (todayEntry?.isOpen) {
    const tOpen = parseTimeMinutes(todayEntry.openTime);
    const tClose = parseTimeMinutes(todayEntry.closeTime);
    if (tOpen !== null && tClose !== null) {
      const isOvernight = Boolean(todayEntry.isOvernight) || tClose < tOpen;
      const openNow = isOvernight ? nowMinutes >= tOpen : nowMinutes >= tOpen && nowMinutes < tClose;
      if (openNow) {
        return {
          isOpen: true,
          status: "OPEN",
          todayEntry,
          activeEntry: todayEntry,
          isOvernightCarryover: false,
        };
      }
    }
  }

  return {
    isOpen: false,
    status: "CLOSED",
    todayEntry,
    activeEntry: null,
    isOvernightCarryover: false,
  };
}
