import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { requireStaff } from "@/lib/staff-auth";
import { listOrders } from "@/lib/orders";
import { isStripeConfigured } from "@/lib/stripe";
import { OrdersBoard } from "./OrdersBoard";

export const metadata: Metadata = { title: "Orders" };

export default function StaffPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">Orders</h1>
      <Suspense fallback={<BoardSkeleton />}>
        <Board />
      </Suspense>
    </>
  );
}

async function Board() {
  await requireStaff();
  await connection();
  if (!isStripeConfigured()) {
    return <p className="mt-6 text-muted">Stripe isn&apos;t configured, so there are no orders to show.</p>;
  }
  return <OrdersBoard initial={await listOrders()} />;
}

function BoardSkeleton() {
  return (
    <div aria-busy className="mt-6 animate-pulse space-y-4">
      <div className="h-12 rounded-xl bg-brand-50" />
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="h-40 rounded-2xl bg-brand-50" />
      ))}
    </div>
  );
}
