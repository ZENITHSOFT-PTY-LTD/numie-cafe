import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleSkeleton } from "@/components/ArticleSkeleton";
import { getPolicies, getPolicy } from "@/lib/content";
import { Markdown } from "@/lib/markdown";

export async function generateStaticParams() {
  const policies = await getPolicies();
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const policy = await getPolicy(slug);
  return policy ? { title: policy.title, description: policy.summary } : {};
}

export default function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/policies" className="text-sm font-semibold text-brand-700 hover:underline">
        ← All policies
      </Link>
      <Suspense fallback={<ArticleSkeleton />}>
        <PolicyContent params={params} />
      </Suspense>
    </article>
  );
}

async function PolicyContent({ params }: { params: PageProps<"/policies/[slug]">["params"] }) {
  const { slug } = await params;
  const policy = await getPolicy(slug);
  if (!policy) notFound();

  return (
    <>
      <h1 className="mt-6 text-4xl font-bold tracking-tight">{policy.title}</h1>
      <div className="prose-post mt-8 text-foreground">
        <Markdown source={policy.body} />
      </div>
    </>
  );
}
