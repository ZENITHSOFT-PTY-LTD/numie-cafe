import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { store } from "@/config/store";
import { formatDate } from "./fulfillment";

/** Parses simple `key: value` frontmatter between `---` lines. */
export function parseFrontmatter(raw: string) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!match) return { data: {} as Record<string, string>, body: raw };
  const data: Record<string, string> = {};
  for (const line of match[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i === -1) continue;
    const key = line.slice(0, i).trim();
    const value = line
      .slice(i + 1)
      .trim()
      .replace(/^["'](.*)["']$/, "$1");
    if (key) data[key] = value;
  }
  return { data, body: match[2] };
}

// ---------------------------------------------------------------------------
// Policies

export type Policy = {
  slug: string;
  title: string;
  summary: string;
  order: number;
  updated: string;
  body: string;
};

const POLICY_DIR = path.join(process.cwd(), "content", "policies");

/** Values that can be used as {{token}} in policy Markdown. */
function policyTokens(): Record<string, string> {
  const { contact, policies, catering } = store;
  const contactLine =
    [contact.phone && `phone us on ${contact.phone}`, contact.email && `email ${contact.email}`]
      .filter(Boolean)
      .join(" or ") || "visit us in store";
  return {
    name: store.name,
    legalName: store.legalName,
    abn: store.abn ? ` (ABN ${store.abn})` : "",
    location: contact.location,
    address: contact.address,
    phone: contact.phone || "our in-store phone",
    email: contact.email || "our in-store contact",
    contact: contactLine,
    instagram: store.social.instagram,
    leadDays: String(catering.leadDays),
    fullRefundHours: String(policies.catering.fullRefundHours),
    partialRefundHours: String(policies.catering.partialRefundHours),
    partialRefundPercent: String(policies.catering.partialRefundPercent),
    pickupHoldMinutes: String(policies.pickupHoldMinutes),
    updated: formatDate(policies.updated),
  };
}

function substitute(text: string, tokens: Record<string, string>) {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (m, key: string) => tokens[key] ?? m);
}

/** All policies, in display order. Edit them in content/policies/*.md. */
export async function getPolicies(): Promise<Policy[]> {
  "use cache";
  cacheLife("days");

  const tokens = policyTokens();
  const files = (await readdir(POLICY_DIR)).filter((f) => f.endsWith(".md"));
  const policies = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(path.join(POLICY_DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const slug = file.replace(/\.md$/, "");
      return {
        slug,
        title: substitute(data.title ?? slug, tokens),
        summary: substitute(data.summary ?? "", tokens),
        order: Number(data.order ?? 99),
        updated: tokens.updated,
        body: substitute(body, tokens),
      } satisfies Policy;
    }),
  );
  return policies.sort((a, b) => a.order - b.order);
}

export async function getPolicy(slug: string) {
  return (await getPolicies()).find((p) => p.slug === slug) ?? null;
}

// ---------------------------------------------------------------------------
// Careers

export type Job = {
  slug: string;
  title: string;
  employmentType: string;
  hours: string;
  schedule: string;
  pay: string;
  start: string;
  posted: string; // YYYY-MM-DD
  summary: string;
  body: string;
};

const CAREERS_DIR = path.join(process.cwd(), "content", "careers");

/**
 * Open positions, newest first. Add a role by copying content/careers/_template.md.
 * Files starting with "_" and roles with `status: closed` are hidden.
 */
export async function getJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("hours");

  const files = (await readdir(CAREERS_DIR)).filter((f) => f.endsWith(".md") && !f.startsWith("_"));
  const jobs = await Promise.all(
    files.map(async (file) => {
      const raw = await readFile(path.join(CAREERS_DIR, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      if ((data.status ?? "open").toLowerCase() !== "open") return null;
      const slug = file.replace(/\.md$/, "");
      return {
        slug,
        title: data.title ?? slug,
        employmentType: data.employmentType ?? "",
        hours: data.hours ?? "",
        schedule: data.schedule ?? "",
        pay: data.pay ?? "",
        start: data.start ?? "",
        posted: data.posted ?? "",
        summary: data.summary ?? "",
        body,
      } satisfies Job;
    }),
  );
  return jobs.filter((j): j is Job => j !== null).sort((a, b) => b.posted.localeCompare(a.posted));
}

export async function getJob(slug: string) {
  return (await getJobs()).find((j) => j.slug === slug) ?? null;
}
