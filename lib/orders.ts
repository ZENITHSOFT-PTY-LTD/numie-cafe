import "server-only";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { storeNow } from "@/lib/fulfillment";
import { store } from "@/config/store";

export const ORDER_STATUSES = ["new", "ready", "collected"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type StaffOrder = {
  id: string;
  paymentIntentId: string;
  type: "pickup" | "catering";
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  name: string;
  phone: string;
  email: string;
  notes: string;
  items: { qty: number; name: string }[];
  total: number;
  currency: string;
  createdAt: number; // unix seconds
  status: OrderStatus;
};

export type OrdersData = {
  today: string;
  todayOrders: StaffOrder[];
  upcomingCatering: StaffOrder[];
};

function toStatus(value: string | undefined): OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value ?? "") ? (value as OrderStatus) : "new";
}

async function lineItems(stripe: Stripe, session: Stripe.Checkout.Session) {
  let list = session.line_items;
  if (!list || list.has_more) {
    list = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
  }
  return list.data.map((li) => ({ qty: li.quantity ?? 1, name: li.description ?? "Item" }));
}

/**
 * Paid orders for today (pickup and catering) plus upcoming catering, read
 * straight from Stripe Checkout Sessions created by this site.
 */
export async function listOrders(): Promise<OrdersData> {
  const stripe = getStripe();
  const { date: today } = storeNow();
  // Catering can be booked up to maxDaysAhead in advance, so look back that far.
  const since = Math.floor(Date.now() / 1000) - (store.catering.maxDaysAhead + 2) * 86400;

  const orders: StaffOrder[] = [];
  for await (const s of stripe.checkout.sessions.list({
    status: "complete",
    created: { gte: since },
    limit: 100,
    expand: ["data.line_items"],
  })) {
    const meta = s.metadata ?? {};
    if (s.payment_status !== "paid" || !meta.fulfillment || !meta.date) continue;
    const type = meta.fulfillment === "catering" ? "catering" : "pickup";
    const relevant = meta.date === today || (type === "catering" && meta.date > today);
    if (!relevant) continue;

    const paymentIntentId = typeof s.payment_intent === "string" ? s.payment_intent : (s.payment_intent?.id ?? "");
    orders.push({
      id: s.id,
      paymentIntentId,
      type,
      date: meta.date,
      time: meta.time ?? "",
      name: meta.customer_name ?? s.customer_details?.name ?? "",
      phone: meta.customer_phone ?? s.customer_details?.phone ?? "",
      email: s.customer_details?.email ?? "",
      notes: meta.notes ?? "",
      items: await lineItems(stripe, s),
      total: s.amount_total ?? 0,
      currency: s.currency ?? store.currency,
      createdAt: s.created,
      status: "new",
    });
  }

  // Staff status lives on the PaymentIntent's metadata so it's visible in the Stripe Dashboard too.
  await Promise.all(
    orders.map(async (o) => {
      if (!o.paymentIntentId) return;
      const pi = await stripe.paymentIntents.retrieve(o.paymentIntentId);
      o.status = toStatus(pi.metadata?.staff_status);
    }),
  );

  const byTime = (a: StaffOrder, b: StaffOrder) =>
    a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
  return {
    today,
    todayOrders: orders.filter((o) => o.date === today).sort(byTime),
    upcomingCatering: orders.filter((o) => o.date > today).sort(byTime),
  };
}

export async function updateOrderStatus(paymentIntentId: string, status: OrderStatus) {
  await getStripe().paymentIntents.update(paymentIntentId, {
    metadata: { staff_status: status },
  });
}

// ---------------------------------------------------------------------------
// Customer-facing order lookups (no phone, email or notes)

export type CustomerOrder = {
  id: string;
  type: "pickup" | "catering";
  date: string;
  time: string;
  firstName: string;
  items: { qty: number; name: string }[];
  total: number;
  currency: string;
  status: OrderStatus;
};

const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]+$/;

export function isSessionId(id: unknown): id is string {
  return typeof id === "string" && id.length < 300 && SESSION_ID.test(id);
}

/** A paid order placed through this site, or null. Safe to show to anyone holding the link. */
export async function getCustomerOrder(sessionId: string): Promise<CustomerOrder | null> {
  if (!isSessionId(sessionId)) return null;
  const stripe = getStripe();
  let s: Stripe.Checkout.Session;
  try {
    s = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["line_items", "payment_intent"] });
  } catch {
    return null;
  }
  const meta = s.metadata ?? {};
  if (s.payment_status !== "paid" || !meta.fulfillment || !meta.date) return null;
  const pi = typeof s.payment_intent === "object" ? s.payment_intent : null;
  const fullName = meta.customer_name ?? s.customer_details?.name ?? "";
  return {
    id: s.id,
    type: meta.fulfillment === "catering" ? "catering" : "pickup",
    date: meta.date,
    time: meta.time ?? "",
    firstName: fullName.trim().split(/\s+/)[0] ?? "",
    items: await lineItems(stripe, s),
    total: s.amount_total ?? 0,
    currency: s.currency ?? store.currency,
    status: toStatus(pi?.metadata?.staff_status),
  };
}
