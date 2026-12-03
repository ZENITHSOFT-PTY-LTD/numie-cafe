import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{product.name}</h3>
        {product.price !== null && (
          <span className="font-semibold text-brand-700">{formatPrice(product.price)}</span>
        )}
      </div>
      {product.description && <p className="text-sm text-muted">{product.description}</p>}
    </article>
  );
}
