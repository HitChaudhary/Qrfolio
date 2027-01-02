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

export interface DayHours {
  day: DayOfWeek;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  isOvernight?: boolean;
}

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function createDefaultBusinessHours(): DayHours[] {
  return DAYS_OF_WEEK.map((day) => ({
    day,
    isOpen: day !== "sunday",
    openTime: "10:00",
    closeTime: "21:00",
    isOvernight: false,
  }));
}

export function normalizeBusinessHoursForForm(raw?: DayHours[] | null): DayHours[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return createDefaultBusinessHours();
  }
  const byDay = new Map<DayOfWeek, DayHours>();
  for (const item of raw) {
    if (item && (DAYS_OF_WEEK as readonly string[]).includes(item.day)) {
      byDay.set(item.day, {
        day: item.day,
        isOpen: Boolean(item.isOpen),
        openTime: item.openTime || "10:00",
        closeTime: item.closeTime || "21:00",
        isOvernight: Boolean(item.isOvernight),
      });
    }
  }
  return DAYS_OF_WEEK.map(
    (day) =>
      byDay.get(day) ?? {
        day,
        isOpen: false,
        openTime: "10:00",
        closeTime: "21:00",
        isOvernight: false,
      }
  );
}

export function parseTimeMinutes(raw: string): number | null {
  const match = TIME_RE.exec((raw || "").trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function getDayValidationError(entry: DayHours): string | null {
  if (!entry.isOpen) return null;
  const openMin = parseTimeMinutes(entry.openTime);
  const closeMin = parseTimeMinutes(entry.closeTime);
  if (openMin === null || closeMin === null) {
    return `Enter valid opening and closing times for ${DAY_LABELS[entry.day]}.`;
  }
  if (entry.isOvernight) {
    if (closeMin >= openMin) {
      return `For overnight hours on ${DAY_LABELS[entry.day]}, closing time must be earlier than opening time.`;
    }
  } else if (closeMin <= openMin) {
    return `Closing time must be later than opening time for ${DAY_LABELS[entry.day]}.`;
  }
  return null;
}

export function validateWeeklyHours(schedule: DayHours[]): string | null {
  for (const entry of schedule) {
    const err = getDayValidationError(entry);
    if (err) return err;
  }
  return null;
}

export function formatTime12h(time24: string): string {
  const mins = parseTimeMinutes(time24);
  if (mins === null) return time24;
  const hours24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

export function formatDayRange(entry: DayHours): string {
  if (!entry.isOpen) return "Closed";
  return `${formatTime12h(entry.openTime)} – ${formatTime12h(entry.closeTime)}`;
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
  schedule: DayHours[],
  now: Date = new Date()
): {
  isOpen: boolean;
  status: "OPEN" | "CLOSED";
  todayKey: DayOfWeek;
  todayEntry: DayHours | null;
  activeEntry: DayHours | null;
  isOvernightCarryover: boolean;
} {
  const todayIdx = now.getDay();
  const todayKey = JS_DAY_TO_KEY[todayIdx];
  const yesterdayKey = JS_DAY_TO_KEY[(todayIdx + 6) % 7];

  if (!Array.isArray(schedule) || schedule.length === 0) {
    return {
      isOpen: false,
      status: "CLOSED",
      todayKey,
      todayEntry: null,
      activeEntry: null,
      isOvernightCarryover: false,
    };
  }

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayEntry = schedule.find((d) => d.day === todayKey) ?? null;
  const yesterdayEntry = schedule.find((d) => d.day === yesterdayKey) ?? null;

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
        todayKey,
        todayEntry,
        activeEntry: yesterdayEntry,
        isOvernightCarryover: true,
      };
    }
  }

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
          todayKey,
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
    todayKey,
    todayEntry,
    activeEntry: null,
    isOvernightCarryover: false,
  };
}
