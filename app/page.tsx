import Link from "next/link";
import { Suspense } from "react";
import { ProductGrid, ProductGridSkeleton } from "@/components/ProductGrid";
import { PostCard } from "@/components/PostCard";
import { getPosts } from "@/lib/news";
import { store } from "@/config/store";

export default async function Home() {
  const posts = (await getPosts()).slice(0, 3);

  return (
    <>
      <section className="bg-hero text-white">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-6xl">
            Fresh from Numie Cafe, ready when you are.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/90">
            Order ahead for same-day pickup, or book catering for your next event at least{" "}
            {store.catering.leadDays} days in advance.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/menu"
              className="rounded-full bg-white px-6 py-3 font-semibold text-brand-ink hover:bg-white/90"
            >
              Order for pickup
            </Link>
            <Link
              href="/menu"
              className="rounded-full border-2 border-white px-6 py-3 font-semibold hover:bg-white/10"
            >
              Plan catering
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-3xl font-bold">Featured</h2>
          <Link href="/menu" className="font-semibold text-brand-700 hover:underline">
            Full menu →
          </Link>
        </div>
        <Suspense fallback={<ProductGridSkeleton count={3} />}>
          <ProductGrid limit={3} />
        </Suspense>
      </section>

      {posts.length > 0 && (
        <section className="bg-brand-50">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 flex items-end justify-between">
              <h2 className="text-3xl font-bold">Latest news</h2>
              <Link href="/news" className="font-semibold text-brand-700 hover:underline">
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
