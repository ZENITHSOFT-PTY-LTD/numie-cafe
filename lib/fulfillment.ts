// Pure date/time helpers shared by the cart UI and the checkout server action.
import { store } from "@/config/store";

export type Fulfillment =
  | { type: "pickup"; time: string } // "HH:MM", today
  | { type: "catering"; date: string; time: string }; // "YYYY-MM-DD", "HH:MM"

/** Current date ("YYYY-MM-DD") and minutes-since-midnight in the store's timezone. */
export function storeNow(now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: store.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "00";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  return {
    date,
    /** 0 = Sunday … 6 = Saturday */
    weekday: weekdayOf(date),
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** Day of week (0 = Sunday) for a "YYYY-MM-DD" date. */
export function weekdayOf(yyyyMmDd: string) {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/** Today's opening hours in the store's timezone, or null if closed today. */
export function todayHours(now: Date = new Date()) {
  return store.hours[storeNow(now).weekday] ?? null;
}

export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function fromMinutes(mins: number) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatTime(hhmm: string) {
  const mins = toMinutes(hhmm);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatDate(yyyyMmDd: string) {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(store.locale, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function slots(start: number, end: number, step: number) {
  const out: string[] = [];
  for (let t = Math.ceil(start / step) * step; t <= end; t += step) {
    out.push(fromMinutes(t));
  }
  return out;
}

/** Remaining same-day pickup slots. Empty array means pickup is closed for today. */
export function pickupSlots(now: Date = new Date()) {
  const { minutes, weekday } = storeNow(now);
  const hours = store.hours[weekday];
  if (!hours) return [];
  const { slotMinutes, prepMinutes, lastOrderBeforeCloseMinutes } = store.pickup;
  const start = Math.max(toMinutes(hours.open), minutes + prepMinutes);
  return slots(start, toMinutes(hours.close) - lastOrderBeforeCloseMinutes, slotMinutes);
}

export function cateringSlots() {
  const { earliest, latest, slotMinutes } = store.catering;
  return slots(toMinutes(earliest), toMinutes(latest), slotMinutes);
}

function addDays(yyyyMmDd: string, days: number) {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** Allowed catering date range (inclusive), as "YYYY-MM-DD" strings. */
export function cateringDateRange(now: Date = new Date()) {
  const { date } = storeNow(now);
  return {
    min: addDays(date, store.catering.leadDays),
    max: addDays(date, store.catering.maxDaysAhead),
  };
}

/** Returns an error message, or null if the fulfillment choice is valid right now. */
export function validateFulfillment(f: Fulfillment, now: Date = new Date()): string | null {
  if (f.type === "pickup") {
    if (!pickupSlots(now).includes(f.time)) {
      return "Please choose an available pickup time for today.";
    }
    return null;
  }
  if (f.type === "catering") {
    const { min, max } = cateringDateRange(now);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(f.date) || f.date < min || f.date > max) {
      return `Catering orders must be scheduled between ${formatDate(min)} and ${formatDate(max)}.`;
    }
    if (!cateringSlots().includes(f.time)) {
      return "Please choose a valid catering time.";
    }
    return null;
  }
  return "Please choose pickup or catering.";
}
