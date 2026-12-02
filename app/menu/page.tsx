import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductGrid";

export const metadata: Metadata = { title: "Menu" };

export default function MenuPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">Menu</h1>
      <p className="mt-2 text-muted">
        Freshly made in store. Ask our team about allergens and dietary options.
      </p>
      <div className="mt-10">
        <Suspense fallback={<ProductGridSkeleton columns={2} />}>
          <ProductGrid columns={2} />
        </Suspense>
      </div>
    </div>
  );
}
