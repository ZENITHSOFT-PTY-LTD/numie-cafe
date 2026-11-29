import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { getCustomerOrder } from "@/lib/orders";
import { isStripeConfigured } from "@/lib/stripe";
import { OrderTracker } from "./OrderTracker";

export const metadata: Metadata = { title: "Track your order" };

export default function OrderPage({ params }: PageProps<"/orders/[id]">) {
  return (
    <>
      <Link href="/orders" className="text-sm font-semibold text-brand-700 hover:underline">
        ← My orders
      </Link>
      <Suspense fallback={<TrackerSkeleton />}>
        <OrderDetails params={params} />
      </Suspense>
    </>
  );
}

async function OrderDetails({ params }: { params: PageProps<"/orders/[id]">["params"] }) {
  const { id } = await params;
  await connection();
  const order = isStripeConfigured() ? await getCustomerOrder(id) : null;
  if (!order) {
    return (
      <div className="mt-10 text-center">
        <h1 className="text-3xl font-bold">We couldn&apos;t find that order</h1>
        <p className="mt-3 text-muted">
          Check the link from your confirmation email, or see{" "}
          <Link href="/orders" className="text-brand-700 underline">
            orders saved on this device
          </Link>
          .
        </p>
      </div>
    );
  }
  return <OrderTracker initial={order} />;
}

function TrackerSkeleton() {
  return (
    <div aria-busy className="mt-6 animate-pulse">
      <div className="h-10 w-2/3 rounded-lg bg-brand-50" />
      <div className="mt-8 h-24 rounded-2xl bg-brand-50" />
      <div className="mt-6 h-56 rounded-2xl bg-brand-50" />
    </div>
  );
}
