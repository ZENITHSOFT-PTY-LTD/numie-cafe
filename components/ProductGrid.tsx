import { getProducts } from "@/lib/products";
import { ProductCard } from "./ProductCard";

type Columns = 2 | 3;

// Full class strings so Tailwind can find them. Phones always show one column.
const GRID: Record<Columns, string> = {
  2: "grid grid-cols-1 gap-6 sm:grid-cols-2",
  3: "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
};

export async function ProductGrid({
  limit,
  columns = 3,
  featured = false,
}: {
  limit?: number;
  columns?: Columns;
  /** Only items marked `featured: true`. Falls back to the first items on the menu if none are. */
  featured?: boolean;
}) {
  const all = await getProducts();
  const picked = featured ? all.filter((p) => p.featured) : all;
  const products = picked.length > 0 ? picked : all;
  const shown = limit ? products.slice(0, limit) : products;

  if (shown.length === 0) {
    return <p className="text-center text-muted">No menu items are available right now.</p>;
  }

  return (
    <div className={GRID[columns]}>
      {shown.map((p) => (
        <ProductCard key={p.slug} product={p} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6, columns = 3 }: { count?: number; columns?: Columns }) {
  return (
    <div className={GRID[columns]} aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-32 animate-pulse rounded-2xl bg-brand-50" />
      ))}
    </div>
  );
}
