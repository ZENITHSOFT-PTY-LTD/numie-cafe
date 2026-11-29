import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";
import { getPost, getPosts } from "@/lib/news";
import { formatDate } from "@/lib/fulfillment";
import { Markdown } from "@/lib/markdown";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default function PostPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/news" className="text-sm font-semibold text-brand-700 hover:underline">
        ← All news
      </Link>
      <Suspense fallback={<ArticleSkeleton withDate />}>
        <PostContent params={params} />
      </Suspense>
    </article>
  );
}

async function PostContent({ params }: { params: PageProps<"/news/[slug]">["params"] }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  return (
    <>
      {post.date && (
        <time dateTime={post.date} className="mt-6 block text-sm font-medium uppercase tracking-wide text-brand-700">
          {formatDate(post.date)}
        </time>
      )}
      <h1 className="mt-2 text-4xl font-bold tracking-tight">{post.title}</h1>
      {post.cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl">
          <Image src={post.cover} alt="" fill unoptimized className="object-cover" />
        </div>
      )}
      <div className="prose-post mt-8 text-lg text-foreground">
        <Markdown source={post.body} />
      </div>
    </>
  );
}
