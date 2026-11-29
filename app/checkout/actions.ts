"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { fetchProducts } from "@/lib/products";
import { formatDate, formatTime, storeNow, validateFulfillment, type Fulfillment } from "@/lib/fulfillment";

export type CheckoutState = { error: string | null };

const MAX_QTY = 100;

function str(form: FormData, key: string, max = 200) {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function createCheckoutSession(
  _prev: CheckoutState,
  form: FormData,
): Promise<CheckoutState> {
  if (!isStripeConfigured()) {
    return { error: "Online ordering isn't available yet. Please try again later." };
  }

  // --- Cart: only price IDs and quantities come from the client. Prices are
  // looked up from Stripe so amounts can't be tampered with.
  let raw: unknown;
  try {
    raw = JSON.parse(str(form, "items", 20_000) || "[]");
  } catch {
    return { error: "Your cart couldn't be read. Please refresh and try again." };
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "Your cart is empty." };
  }

  const products = await fetchProducts();
  const byPrice = new Map(products.map((p) => [p.priceId, p]));
  const lineItems: { price: string; quantity: number }[] = [];
  for (const entry of raw) {
    const priceId = typeof entry?.priceId === "string" ? entry.priceId : "";
    const qty = Number(entry?.qty);
    if (!byPrice.has(priceId)) {
      return { error: "An item in your cart is no longer available. Please remove it and try again." };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      return { error: "Please check the quantities in your cart." };
    }
    lineItems.push({ price: priceId, quantity: qty });
  }

  // --- Fulfillment
  const type = str(form, "fulfillment");
  const fulfillment: Fulfillment =
    type === "catering"
      ? { type: "catering", date: str(form, "cateringDate"), time: str(form, "cateringTime") }
      : { type: "pickup", time: str(form, "pickupTime") };
  if (type !== "pickup" && type !== "catering") {
    return { error: "Please choose pickup or catering." };
  }
  const fulfillmentError = validateFulfillment(fulfillment);
  if (fulfillmentError) return { error: fulfillmentError };

  const name = str(form, "name", 100);
  const phone = str(form, "phone", 40);
  const notes = str(form, "notes", 450);
  if (!name) return { error: "Please enter your name." };
  if (!phone) return { error: "Please enter a phone number." };

  const date = fulfillment.type === "catering" ? fulfillment.date : storeNow().date;
  const metadata: Record<string, string> = {
    fulfillment: fulfillment.type,
    date,
    time: fulfillment.time,
    summary: `${fulfillment.type === "catering" ? "Catering" : "Pickup"} — ${formatDate(date)} at ${formatTime(fulfillment.time)}`,
    customer_name: name,
    customer_phone: phone,
    notes,
  };

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    `${(await headers()).get("x-forwarded-proto") ?? "http"}://${(await headers()).get("host")}`;

  let url: string | null;
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      metadata,
      payment_intent_data: { metadata, description: metadata.summary },
      success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    });
    url = session.url;
  } catch (err) {
    console.error("Stripe checkout session failed", err);
    return { error: "We couldn't start checkout. Please try again." };
  }

  if (!url) return { error: "We couldn't start checkout. Please try again." };
  redirect(url);
}
