import type { MetadataRoute } from "next";
import { store } from "@/config/store";
import { getJobs, getPolicies } from "@/lib/content";
import { getPosts } from "@/lib/news";

/** Every public page, for search engines. New posts, jobs and policies are picked up automatically. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${store.siteUrl}${path}`;
  const [posts, jobs, policies] = await Promise.all([getPosts(), getJobs(), getPolicies()]);

  return [
    { url: url("/"), priority: 1 },
    { url: url("/menu"), priority: 0.9 },
    { url: url("/gallery") },
    { url: url("/news") },
    { url: url("/careers") },
    ...posts.map((p) => ({ url: url(`/news/${p.slug}`), lastModified: p.date || undefined })),
    ...jobs.map((j) => ({ url: url(`/careers/${j.slug}`), lastModified: j.posted || undefined })),
    ...policies.map((p) => ({ url: url(`/policies/${p.slug}`) })),
  ];
}
