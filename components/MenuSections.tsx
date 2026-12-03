import { getMenu } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import { ProductGridSkeleton } from "./ProductGrid";

const GRID = "grid grid-cols-1 gap-6 sm:grid-cols-2";

/** The full menu, one section per category, with jump links at the top. */
export async function MenuSections() {
  const sections = await getMenu();

  if (sections.length === 0) {
    return <p className="text-center text-muted">No menu items are available right now.</p>;
  }

  return (
    <div>
      <nav aria-label="Menu categories" className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-full border border-line bg-surface px-4 py-1.5 text-sm font-medium hover:border-brand hover:text-brand-700"
          >
            {s.name}
          </a>
        ))}
      </nav>

      <div className="mt-12 flex flex-col gap-14">
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-heading`} className="scroll-mt-24">
            <h2 id={`${s.id}-heading`} className="text-2xl font-bold">
              {s.name}
            </h2>
            {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
            <div className={`mt-6 ${GRID}`}>
              {s.products.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function MenuSectionsSkeleton() {
  return (
    <div aria-busy className="flex flex-col gap-6">
      <div className="h-9 w-2/3 animate-pulse rounded-full bg-brand-50" />
      <div className="h-8 w-48 animate-pulse rounded bg-brand-50" />
      <ProductGridSkeleton columns={2} count={4} />
    </div>
  );
}
