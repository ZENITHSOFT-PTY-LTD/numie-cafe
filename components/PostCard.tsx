import Link from "next/link";
import type { Post } from "@/lib/news";
import { formatDate } from "@/lib/fulfillment";

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="flex flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm">
      {post.date && (
        <time dateTime={post.date} className="text-xs font-medium uppercase tracking-wide text-brand-700">
          {formatDate(post.date)}
        </time>
      )}
      <h3 className="mt-2 text-xl font-semibold">
        <Link href={`/news/${post.slug}`} className="hover:text-brand-700">
          {post.title}
        </Link>
      </h3>
      {post.excerpt && <p className="mt-2 text-muted">{post.excerpt}</p>}
      <Link
        href={`/news/${post.slug}`}
        className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
      >
        Read more →
      </Link>
    </article>
  );
}
