import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type Stripe from "stripe";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export type Product = {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  priceId: string;
  unitAmount: number;
  currency: string;
};

/** Active Stripe products that have a one-time default price. */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  if (!isStripeConfigured()) return [];

  const stripe = getStripe();
  const products: Product[] = [];
  for await (const p of stripe.products.list({
    active: true,
    limit: 100,
    expand: ["data.default_price"],
  })) {
    const price = p.default_price as Stripe.Price | null;
    if (!price || typeof price === "string" || !price.active) continue;
    if (price.type !== "one_time" || price.unit_amount == null) continue;
    products.push({
      id: p.id,
      name: p.name,
      description: p.description ?? null,
      image: p.images[0] ?? null,
      priceId: price.id,
      unitAmount: price.unit_amount,
      currency: price.currency,
    });
  }
  return products;
}
