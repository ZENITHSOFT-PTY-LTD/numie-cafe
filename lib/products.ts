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

export const PRODUCTS_TAG = "products";

/**
 * Menu shown on the site. Cached, and refreshed instantly by the Stripe webhook
 * when products or prices change (see app/api/stripe/webhook/route.ts).
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PRODUCTS_TAG);
  return fetchProducts();
}

/** Active Stripe products that have a one-time default price, straight from Stripe (uncached). */
export async function fetchProducts(): Promise<Product[]> {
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
