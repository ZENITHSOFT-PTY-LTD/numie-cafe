"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readOrderIds, serverOrderIds, subscribeOrderIds } from "@/lib/order-history";

/** "Orders" link that only appears once this device has placed an order. */
export function OrdersNavLink({ className }: { className?: string }) {
  const ids = useSyncExternalStore(subscribeOrderIds, readOrderIds, serverOrderIds);
  if (ids.length === 0) return null;
  return (
    <Link href="/orders" className={className}>
      Orders
    </Link>
  );
}
