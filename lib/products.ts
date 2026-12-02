import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { parseFrontmatter } from "./content";

export type Product = {
  slug: string;
  name: string;
  description: string;
  /** Path under public/, e.g. "/menu/latte.png" */
  image: string | null;
  /** Price in dollars, or null if no price is set */
  price: number | null;
  order: number;
};

const MENU_DIR = path.join(process.cwd(), "content", "menu");

/**
 * Menu items, in display order. Add an item by copying content/menu/_template.md
 * and putting its image in public/menu/. Files starting with "_" and items with
 * `hidden: true` are skipped.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");

  const files = (await readdir(MENU_DIR)).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  const products = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(path.join(MENU_DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      if (data.hidden?.toLowerCase() === "true") return null;
      const slug = file.replace(/\.md$/, "");
      const price = data.price ? Number(data.price.replace(/^\$/, "")) : NaN;
      return {
        slug,
        name: data.name || slug,
        description: body.trim().replace(/\s+/g, " "),
        image: data.image || null,
        price: Number.isFinite(price) ? price : null,
        order: Number(data.order ?? 99),
      } satisfies Product;
    }),
  );
  return products
    .filter((p): p is Product => p !== null)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}
