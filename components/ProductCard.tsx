import Image from "next/image";
import type { Product } from "@/lib/products";
import { formatMoney } from "@/lib/money";
import { AddToCartButton } from "./AddToCartButton";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="relative aspect-[4/3] bg-brand-50">
        {product.image ? (
          // Stripe product images can be hosted anywhere, so skip optimization.
          <Image
            src={product.image}
            alt={product.name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl font-bold text-brand/40">
            {product.name.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold">{product.name}</h3>
          <span className="font-semibold text-brand-700">
            {formatMoney(product.unitAmount, product.currency)}
          </span>
        </div>
        {product.description && (
          <p className="text-sm text-muted">{product.description}</p>
        )}
        <div className="mt-auto pt-2">
          <AddToCartButton
            item={{
              priceId: product.priceId,
              name: product.name,
              unitAmount: product.unitAmount,
              currency: product.currency,
              image: product.image,
            }}
          />
        </div>
      </div>
    </article>
  );
}
