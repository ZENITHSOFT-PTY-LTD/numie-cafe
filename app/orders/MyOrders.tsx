"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { CustomerOrder, OrderStatus } from "@/lib/orders";
import { formatDate, formatTime } from "@/lib/fulfillment";
import { formatMoney } from "@/lib/money";
import { clearOrderIds, readOrderIds, serverOrderIds, subscribeOrderIds } from "@/lib/order-history";
import { getOrderSummaries } from "./actions";

const STATUS_LABEL: Record<OrderStatus, string> = {
  new: "Preparing",
  ready: "Ready for pickup",
  collected: "Collected",
};

const noopSubscribe = () => () => {};
const itemCount = (o: CustomerOrder) => o.items.reduce((n, i) => n + i.qty, 0);

export function MyOrders() {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const ids = useSyncExternalStore(subscribeOrderIds, readOrderIds, serverOrderIds);
  const [result, setResult] = useState<{ key: string; orders: CustomerOrder[] } | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    getOrderSummaries(key.split(",")).then((orders) => {
      if (!cancelled) setResult({ key, orders });
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (!isClient || (key && result?.key !== key)) {
    return (
      <div aria-busy className="mt-8 animate-pulse space-y-3">
        <div className="h-20 rounded-2xl bg-brand-50" />
        <div className="h-20 rounded-2xl bg-brand-50" />
      </div>
    );
  }

  const orders = key ? (result?.orders ?? []) : [];
  if (orders.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-line-strong p-8 text-center">
        <p className="text-muted">No orders on this device yet.</p>
        <Link
          href="/menu"
          className="mt-4 inline-block rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-600"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="mt-8 space-y-3">
        {orders.map((o) => (
          <li key={o.id}>
            <Link
              href={`/orders/${o.id}`}
              className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-brand"
            >
              <div className="min-w-0">
                <p className="font-semibold">
                  {o.type === "catering" ? "Catering" : "Pickup"} · {formatDate(o.date)}
                  {o.time && ` · ${formatTime(o.time)}`}
                </p>
                <p className="text-sm text-muted">
                  {itemCount(o)} {itemCount(o) === 1 ? "item" : "items"} · {formatMoney(o.total, o.currency)}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  o.status === "ready" ? "bg-brand text-white" : "bg-brand-50 text-brand-700"
                }`}
              >
                {STATUS_LABEL[o.status]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" onClick={clearOrderIds} className="mt-6 text-sm text-subtle underline">
        Clear this list
      </button>
    </>
  );
}
