// Edit these values to change store details and opening hours.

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
  /**
   * The live site address, used for search engines (sitemap, robots.txt) and
   * link previews. Change this when the site moves to its own domain.
   */
  siteUrl: "https://numie-cafe.vercel.app",
  /** Legal business name and ABN shown in the footer and policies. */
  legalName: "Numie Cafe",
  abn: "27 657 847 106",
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
    /** Date the policies were last reviewed */
    updated: "2026-11-30",
  },
  social: {
    instagram: "https://www.instagram.com/numiecafe/",
  },
};
