import type Stripe from "stripe";
import { revalidateTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/products";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { sendOrderEmail } from "@/lib/order-notify";

const MENU_EVENTS = new Set<string>([
  "product.created",
  "product.updated",
  "product.deleted",
  "price.created",
  "price.updated",
  "price.deleted",
]);

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !isStripeConfigured()) {
    return new Response("Webhook not configured", { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, signature ?? "", secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  if (MENU_EVENTS.has(event.type)) {
    revalidateTag(PRODUCTS_TAG, { expire: 0 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    if (session.payment_status === "paid") {
      try {
        await sendOrderEmail(session.id, "confirmation");
      } catch (err) {
        console.error("Order confirmation email failed", err);
        return new Response("Email step failed", { status: 500 });
      }
    }
  }

  return Response.json({ received: true });
}
