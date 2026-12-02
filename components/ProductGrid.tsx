import { getProducts } from "@/lib/products";
import { ProductCard } from "./ProductCard";

export async function ProductGrid({ limit }: { limit?: number }) {
  const products = await getProducts();
  const shown = limit ? products.slice(0, limit) : products;

  if (shown.length === 0) {
    return <p className="text-center text-muted">No menu items are available right now.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((p) => (
        <ProductCard key={p.slug} product={p} />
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
