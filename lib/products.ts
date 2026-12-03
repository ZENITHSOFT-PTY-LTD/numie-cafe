import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { menuCategories } from "@/config/menu";
import { parseFrontmatter } from "./content";

export type Product = {
  slug: string;
  name: string;
  description: string;
  /** Price in dollars, or null if no price is set */
  price: number | null;
  /** Category name, as listed in config/menu.ts */
  category: string;
  /** Shown in the home page "Featured" section */
  featured: boolean;
  order: number;
};

export type MenuSection = {
  /** URL-friendly id, used for #anchor links */
  id: string;
  name: string;
  note?: string;
  products: Product[];
};

const MENU_DIR = path.join(process.cwd(), "content", "menu");

/**
 * Menu items, in display order. Add an item by copying content/menu/_template.md.
 * Files starting with "_" and items with `hidden: true` are skipped.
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
        price: Number.isFinite(price) ? price : null,
        category: data.category || "Other",
        featured: data.featured?.toLowerCase() === "true",
        order: Number(data.order ?? 99),
      } satisfies Product;
    }),
  );
  return products
    .filter((p): p is Product => p !== null)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/**
 * Menu items grouped by category, in the order set in config/menu.ts. Categories
 * not listed there follow alphabetically, then "Other". Empty categories are skipped.
 */
export async function getMenu(): Promise<MenuSection[]> {
  const products = await getProducts();
  const configured = new Map(menuCategories.map((c, i) => [c.name.toLowerCase(), { ...c, index: i }]));

  const groups = new Map<string, Product[]>();
  for (const p of products) {
    const key = p.category.toLowerCase();
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }

  const rank = (key: string) =>
    configured.get(key)?.index ?? (key === "other" ? Infinity : menuCategories.length);

  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
    .map(([key, items]) => {
      const config = configured.get(key);
      const name = config?.name ?? items[0].category;
      return { id: slugify(name), name, note: config?.note, products: items };
    });
}
