import { store } from "@/config/store";

/** "14:30" → "2:30 PM" */
export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** "2026-11-30" → "Monday, 30 November 2026" */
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

/** 7.5 → "$7.50" */
export function formatPrice(dollars: number) {
  return new Intl.NumberFormat(store.locale, {
    style: "currency",
    currency: store.currency.toUpperCase(),
  }).format(dollars);
}
