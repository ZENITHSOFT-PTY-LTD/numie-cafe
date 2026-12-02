import type { Metadata } from "next";
import Link from "next/link";
import { getJobs } from "@/lib/content";
import { store } from "@/config/store";

export const metadata: Metadata = {
  title: "Careers",
  description: "Join the Numie Cafe team. See our open positions.",
};

export default async function CareersPage() {
  const jobs = await getJobs();

  return (
    <>
      <section className="border-b border-line bg-hero">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h1 className="text-4xl font-bold tracking-tight text-brand-ink sm:text-5xl">Join the team</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            We&apos;re always keen to meet friendly, hard-working people who love great coffee and
            hospitality. See our open positions below.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-bold">Open positions</h2>
        {jobs.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-line-strong p-10 text-center text-muted">
            <p className="text-lg">No open positions right now.</p>
            <p className="mt-2">
              You&apos;re welcome to drop your resume in store at {store.contact.location} for future
              roles.
            </p>
          </div>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {jobs.map((job) => (
              <li key={job.slug}>
                <Link
                  href={`/careers/${job.slug}`}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6 shadow-sm hover:border-brand"
                >
                  <h3 className="text-xl font-semibold">{job.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium">
                    {[job.employmentType, job.hours, "St Peters, SA"].filter(Boolean).map((t) => (
                      <span key={t} className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">
                        {t}
                      </span>
                    ))}
                  </div>
                  {job.summary && <p className="mt-4 text-muted">{job.summary}</p>}
                  <span className="mt-auto pt-4 text-sm font-semibold text-brand-700">View role →</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
