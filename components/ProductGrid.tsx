import { getProducts } from "@/lib/products";
import { isStripeConfigured } from "@/lib/stripe";
import { ProductCard } from "./ProductCard";

export async function ProductGrid({ limit }: { limit?: number }) {
  if (!isStripeConfigured()) {
    return (
      <p className="rounded-xl border border-dashed border-brand p-6 text-center text-muted">
        The menu isn&apos;t connected yet. Add <code>STRIPE_SECRET_KEY</code> to{" "}
        <code>.env.local</code> to load products from Stripe.
      </p>
    );
  }

  const products = await getProducts();
  const shown = limit ? products.slice(0, limit) : products;

  if (shown.length === 0) {
    return <p className="text-center text-muted">No menu items are available right now.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-80 animate-pulse rounded-2xl bg-brand-50" />
      ))}
    </div>
  );
}
