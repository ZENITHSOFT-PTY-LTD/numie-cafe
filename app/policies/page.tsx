import type { Metadata } from "next";
import Link from "next/link";
import { getPolicies } from "@/lib/content";

export const metadata: Metadata = { title: "Policies" };

export default async function PoliciesPage() {
  const policies = await getPolicies();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-4xl font-bold">Policies</h1>
      <p className="mt-2 text-muted">
        How we handle orders, refunds, your privacy and dietary needs.
      </p>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {policies.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/policies/${p.slug}`}
              className="block h-full rounded-2xl border border-line bg-surface p-6 shadow-sm hover:border-brand"
            >
              <h2 className="text-lg font-semibold">{p.title}</h2>
              {p.summary && <p className="mt-2 text-sm text-muted">{p.summary}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
