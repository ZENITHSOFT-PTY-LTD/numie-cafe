// Edit these values to change store hours and ordering rules.

/** Opening hours per day, 24h "HH:MM". Use `null` for a day the cafe is closed. */
export type DayHours = { open: string; close: string } | null;

export const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export const store = {
  name: "Numie Cafe",
  /** Legal business name and ABN shown in the footer and policies. */
  legalName: "Numie Cafe",
  abn: "27 657 847 106",
  /** IANA timezone the cafe operates in. All pickup/catering times use this zone. */
  timeZone: "Australia/Adelaide",
  locale: "en-AU",
  currency: "aud",
  /** Indexed by day of week, 0 = Sunday … 6 = Saturday */
  hours: [
    { open: "09:00", close: "14:00" }, // Sunday
    { open: "07:00", close: "16:00" }, // Monday
    { open: "07:00", close: "16:00" }, // Tuesday
    { open: "07:00", close: "16:00" }, // Wednesday
    { open: "07:00", close: "16:00" }, // Thursday
    { open: "07:00", close: "16:00" }, // Friday
    { open: "07:00", close: "16:00" }, // Saturday
  ] satisfies DayHours[] as DayHours[],
  pickup: {
    /** Minutes between selectable pickup slots */
    slotMinutes: 15,
    /** Minimum minutes from now before the earliest pickup slot */
    prepMinutes: 15,
    /** Last pickup slot is this many minutes before closing */
    lastOrderBeforeCloseMinutes: 0,
  },
  catering: {
    /** Catering orders must be placed at least this many days ahead */
    leadDays: 2,
    /** Furthest a catering order can be scheduled */
    maxDaysAhead: 60,
    /** Earliest and latest catering time, 24h "HH:MM" */
    earliest: "07:00",
    latest: "17:00",
    slotMinutes: 30,
  },
  contact: {
    location: "Avenues Shopping Centre",
    address: "Shop 14/114 Payneham Rd, St Peters SA 5069",
    // TODO: replace with the cafe's real phone and email
    phone: "",
    email: "",
    // TODO: email address that receives job applications (used by "Apply now")
    careersEmail: "",
  },
  /** Values used in the policy pages (content/policies). */
  policies: {
    catering: {
      /** Full refund when cancelled at least this many hours before the scheduled time */
      fullRefundHours: 48,
      /** Partial refund when cancelled at least this many hours before */
      partialRefundHours: 24,
      partialRefundPercent: 50,
    },
    /** How long pickup orders are held after the chosen time */
    pickupHoldMinutes: 60,
    /** Date the policies were last reviewed */
    updated: "2026-11-30",
  },
  /** Emails sent to customers (requires SMTP settings in the environment). */
  emails: {
    confirmation: true,
    ready: true,
    collected: true,
  },
  social: {
    instagram: "https://www.instagram.com/numiecafe/",
  },
};
