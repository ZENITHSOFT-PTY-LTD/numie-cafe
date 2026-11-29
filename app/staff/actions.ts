"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import {
  STAFF_COOKIE,
  STAFF_SESSION_HOURS,
  checkStaffPassword,
  isStaff,
  isStaffConfigured,
  staffToken,
} from "@/lib/staff-auth";
import {
  ORDER_STATUSES,
  isSessionId,
  listOrders,
  updateOrderStatus,
  type OrderStatus,
  type OrdersData,
} from "@/lib/orders";
import { sendOrderEmail } from "@/lib/order-notify";
import { isStripeConfigured } from "@/lib/stripe";

export type LoginState = { error: string | null };

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!isStaffConfigured()) {
    return { error: "Staff login isn't set up. Add STAFF_PASSWORD to the environment." };
  }
  const password = form.get("password");
  if (typeof password !== "string" || !checkStaffPassword(password)) {
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Incorrect password." };
  }
  (await cookies()).set(STAFF_COOKIE, staffToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/staff",
    maxAge: STAFF_SESSION_HOURS * 3600,
  });
  redirect("/staff");
}

export async function logout() {
  (await cookies()).delete({ name: STAFF_COOKIE, path: "/staff" });
  redirect("/staff/login");
}

export type OrdersResult = { ok: true; data: OrdersData } | { ok: false; error: string; signedOut?: boolean };

export async function fetchOrders(): Promise<OrdersResult> {
  if (!(await isStaff())) return { ok: false, error: "Signed out.", signedOut: true };
  if (!isStripeConfigured()) return { ok: false, error: "Stripe isn't configured." };
  try {
    return { ok: true, data: await listOrders() };
  } catch (err) {
    console.error("Loading orders failed", err);
    return { ok: false, error: "Couldn't load orders from Stripe. Retrying…" };
  }
}

export async function setOrderStatus(
  sessionId: string,
  paymentIntentId: string,
  status: OrderStatus,
): Promise<{ ok: boolean }> {
  if (!(await isStaff())) return { ok: false };
  if (
    !isSessionId(sessionId) ||
    !/^pi_[A-Za-z0-9]+$/.test(paymentIntentId) ||
    !ORDER_STATUSES.includes(status)
  ) {
    return { ok: false };
  }
  try {
    await updateOrderStatus(paymentIntentId, status);
    if (status === "ready" || status === "collected") {
      after(() =>
        sendOrderEmail(sessionId, status).catch((err) => console.error("Status email failed", err)),
      );
    }
    return { ok: true };
  } catch (err) {
    console.error("Updating order status failed", err);
    return { ok: false };
  }
}
