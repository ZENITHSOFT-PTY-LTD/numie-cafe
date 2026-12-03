import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { Gallery, GallerySkeleton } from "@/components/Gallery";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductGrid";
import { PostCard } from "@/components/PostCard";
import { getPosts } from "@/lib/news";

export default async function Home() {
  const posts = (await getPosts()).slice(0, 3);

  return (
    <>
      <section className="border-b border-line bg-hero">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:py-20 lg:grid-cols-2">
          <div>
            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-brand-ink sm:text-6xl lg:text-5xl">
              Fresh from Numie Cafe, ready when you are.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted">
              Numie Café is your new local for quality coffee and fresh, honest
              food. Whether you’re grabbing your morning coffee or staying for a
              bite, we’re here to keep it simple, warm, and consistent.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="rounded-full bg-brand-600 px-6 py-3 font-semibold text-white hover:bg-brand-700"
              >
                See our Menu
              </Link>
            </div>
          </div>
          <Image
            src="/hero/cafe-table-spread-2400.webp"
            alt="A table spread of Numie favourites: smashed avocado on sourdough, eggs and bacon, toasties, a wrap, milkshakes and coffee"
            width={2400}
            height={1920}
            sizes="(min-width: 1152px) 552px, (min-width: 1024px) 50vw, 100vw"
            loading="eager"
            fetchPriority="high"
            quality={60}
            className="h-auto w-full rounded-2xl shadow-sm"
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Featured</h2>
          <Link
            href="/menu"
            className="font-semibold text-brand-700 hover:underline"
          >
            Full menu →
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={3} />}>
          <ProductGrid featured limit={3} />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Gallery</h2>
          <Link
            href="/gallery"
            className="font-semibold text-brand-700 hover:underline"
          >
            Full gallery →
          </Link>
        </div>
        <Suspense fallback={<GallerySkeleton />}>
          <Gallery />
        </Suspense>
      </section>

      {posts.length > 0 && (
        <section className="bg-brand-50">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-3xl font-bold">Latest news</h2>
              <Link
                href="/news"
                className="font-semibold text-brand-700 hover:underline"
              >
                All news →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {posts.map((post) => (
                <PostCard key={post.slug} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
