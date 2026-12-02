import { getProducts } from "@/lib/products";
import { ProductCard } from "./ProductCard";

type Columns = 2 | 3;

// Full class strings so Tailwind can find them. Phones always show one column.
const GRID: Record<Columns, string> = {
  2: "grid grid-cols-1 gap-6 sm:grid-cols-2",
  3: "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
};

// Image widths for each layout, so the browser picks a suitably sized image.
const SIZES: Record<Columns, string> = {
  2: "(min-width: 1152px) 552px, (min-width: 640px) 50vw, 100vw",
  3: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
};

export async function ProductGrid({ limit, columns = 3 }: { limit?: number; columns?: Columns }) {
  const products = await getProducts();
  const shown = limit ? products.slice(0, limit) : products;

  if (shown.length === 0) {
    return <p className="text-center text-muted">No menu items are available right now.</p>;
  }

  return (
    <div className={GRID[columns]}>
      {shown.map((p) => (
        <ProductCard key={p.slug} product={p} sizes={SIZES[columns]} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 6, columns = 3 }: { count?: number; columns?: Columns }) {
  return (
    <div className={GRID[columns]} aria-busy>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-80 animate-pulse rounded-2xl bg-brand-50" />
      ))}
    </div>
  );
}
