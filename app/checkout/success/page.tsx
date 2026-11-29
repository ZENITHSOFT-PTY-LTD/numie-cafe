import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { formatMoney } from "@/lib/money";
import { ClearCart } from "./ClearCart";
import { SaveOrder } from "./SaveOrder";

export const metadata: Metadata = { title: "Order confirmed" };

async function OrderSummary({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { session_id } = await searchParams;
  if (!session_id || !isStripeConfigured()) return <NotFound />;

  await connection();
  let session;
  try {
    session = await getStripe().checkout.sessions.retrieve(session_id, {
      expand: ["line_items"],
    });
  } catch {
    return <NotFound />;
  }
  if (session.payment_status !== "paid") return <NotFound />;

  const meta = session.metadata ?? {};
  return (
    <>
      <ClearCart />
      <SaveOrder id={session.id} />
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand text-3xl text-white">
          ✓
        </div>
        <h1 className="mt-6 text-4xl font-bold">Thank you{meta.customer_name ? `, ${meta.customer_name}` : ""}!</h1>
        <p className="mt-3 text-lg text-muted">Your order is confirmed.</p>
        <Link
          href={`/orders/${session.id}`}
          className="mt-6 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-600"
        >
          Track your order
        </Link>
      </div>

      <div className="mt-10 rounded-2xl border border-line bg-surface p-6">
        {meta.summary && (
          <p className="rounded-xl bg-brand-50 p-4 text-center font-semibold text-brand-700">{meta.summary}</p>
        )}
        <ul className="mt-6 divide-y divide-line">
          {session.line_items?.data.map((li) => (
            <li key={li.id} className="flex justify-between py-3">
              <span>
                {li.quantity} × {li.description}
              </span>
              <span className="font-medium">{formatMoney(li.amount_total, li.currency)}</span>
            </li>
          ))}
        </ul>
        {session.amount_total != null && (
          <div className="mt-4 flex justify-between border-t border-line pt-4 text-lg font-semibold">
            <span>Total paid</span>
            <span>{formatMoney(session.amount_total, session.currency ?? "usd")}</span>
          </div>
        )}
        {session.customer_details?.email && (
          <p className="mt-4 text-sm text-muted">
            A receipt was sent to {session.customer_details.email}.
          </p>
        )}
      </div>
    </>
  );
}

function NotFound() {
  return (
    <div className="text-center">
      <h1 className="text-3xl font-bold">We couldn&apos;t find that order</h1>
      <p className="mt-3 text-muted">If you completed payment, check your email for a receipt.</p>
    </div>
  );
}

export default function SuccessPage({ searchParams }: PageProps<"/checkout/success">) {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-brand-50" />}>
        <OrderSummary searchParams={searchParams} />
      </Suspense>
      <div className="mt-10 text-center">
        <Link href="/menu" className="font-semibold text-brand-700 hover:underline">
          Back to the menu
        </Link>
      </div>
    </div>
  );
}
