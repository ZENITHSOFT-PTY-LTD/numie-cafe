import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const STAFF_COOKIE = "numie_staff";
export const STAFF_SESSION_HOURS = 12;

export function isStaffConfigured() {
  return Boolean(process.env.STAFF_PASSWORD);
}

/** Session token derived from the password, so changing STAFF_PASSWORD signs everyone out. */
export function staffToken() {
  const secret = process.env.STAFF_PASSWORD;
  if (!secret) throw new Error("STAFF_PASSWORD is not set.");
  return createHmac("sha256", secret).update("numie-staff-session-v1").digest("hex");
}

function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkStaffPassword(input: string) {
  const expected = process.env.STAFF_PASSWORD;
  return Boolean(expected) && safeEqual(input, expected!);
}

export async function isStaff() {
  const value = (await cookies()).get(STAFF_COOKIE)?.value;
  if (!value || !isStaffConfigured()) return false;
  return safeEqual(value, staffToken());
}

export async function requireStaff() {
  if (!(await isStaff())) redirect("/staff/login");
}
