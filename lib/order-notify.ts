import "server-only";
import type Stripe from "stripe";
import { store } from "@/config/store";
import { getStripe } from "@/lib/stripe";
import { sendMail } from "@/lib/mail";
import { renderOrderEmail, type EmailKind, type EmailOrder } from "@/lib/order-emails";

const FLAG: Record<EmailKind, string> = {
  confirmation: "email_confirmation",
  ready: "email_ready",
  collected: "email_collected",
};

function toEmailOrder(s: Stripe.Checkout.Session): EmailOrder {
  const meta = s.metadata ?? {};
  return {
    sessionId: s.id,
    type: meta.fulfillment === "catering" ? "catering" : "pickup",
    date: meta.date ?? "",
    time: meta.time ?? "",
    name: meta.customer_name ?? s.customer_details?.name ?? "",
    items: (s.line_items?.data ?? []).map((li) => ({ qty: li.quantity ?? 1, name: li.description ?? "Item" })),
    total: s.amount_total ?? 0,
    currency: s.currency ?? store.currency,
    notes: meta.notes ?? "",
  };
}

/**
 * Emails the customer about their order, at most once per kind. The "sent"
 * flag is stored on the PaymentIntent's metadata so retries never double-send.
 */
export async function sendOrderEmail(sessionId: string, kind: EmailKind): Promise<void> {
  if (!store.emails[kind]) return;
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items", "payment_intent"],
  });
  const pi = typeof session.payment_intent === "object" ? session.payment_intent : null;
  const to = session.customer_details?.email;
  if (session.payment_status !== "paid" || !session.metadata?.fulfillment || !pi || !to) return;
  if (pi.metadata?.[FLAG[kind]] === "sent") return;

  const sent = await sendMail({ to, ...renderOrderEmail(kind, toEmailOrder(session)) });
  if (sent) {
    await stripe.paymentIntents.update(pi.id, { metadata: { [FLAG[kind]]: "sent" } });
  }
}
