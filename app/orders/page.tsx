import type { Metadata } from "next";
import { MyOrders } from "./MyOrders";

export const metadata: Metadata = { title: "My orders" };

export default function OrdersPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">My orders</h1>
      <p className="mt-2 text-muted">Orders placed on this device. Tap one to see its status.</p>
      <MyOrders />
    </>
  );
}
