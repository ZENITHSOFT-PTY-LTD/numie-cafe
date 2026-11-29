import type { Metadata } from "next";
import { PostCard } from "@/components/PostCard";
import { getPosts } from "@/lib/news";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  const posts = await getPosts();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl font-bold">News</h1>
      <p className="mt-2 text-muted">What&apos;s new at Numie Cafe.</p>
      {posts.length === 0 ? (
        <p className="mt-10 text-muted">No posts yet — check back soon.</p>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
