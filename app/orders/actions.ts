"use server";

import { getCustomerOrder, isSessionId, type CustomerOrder } from "@/lib/orders";
import { isStripeConfigured } from "@/lib/stripe";

export async function getOrderStatus(id: string): Promise<CustomerOrder | null> {
  if (!isStripeConfigured() || !isSessionId(id)) return null;
  return getCustomerOrder(id);
}

export async function getOrderSummaries(ids: string[]): Promise<CustomerOrder[]> {
  if (!isStripeConfigured() || !Array.isArray(ids)) return [];
  const valid = [...new Set(ids.filter(isSessionId))].slice(0, 20);
  const orders = await Promise.all(valid.map((id) => getCustomerOrder(id)));
  return orders.filter((o): o is CustomerOrder => o !== null);
}
