import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { parseFrontmatter } from "./content";

export type Post = {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  excerpt: string;
  cover: string | null;
  body: string;
};

const NEWS_DIR = path.join(process.cwd(), "content", "news");

/** All posts, newest first. Add a post by dropping a .md file in content/news. */
export async function getPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("hours");

  const files = (await readdir(NEWS_DIR)).filter((f) => f.endsWith(".md"));
  const posts = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(path.join(NEWS_DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const slug = file.replace(/\.md$/, "");
      return {
        slug,
        title: data.title ?? slug,
        date: data.date ?? "",
        excerpt: data.excerpt ?? "",
        cover: data.cover || null,
        body,
      } satisfies Post;
    }),
  );
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
