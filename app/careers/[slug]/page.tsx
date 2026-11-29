import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getJob, getJobs, type Job } from "@/lib/content";
import { formatDate } from "@/lib/fulfillment";
import { Markdown } from "@/lib/markdown";
import { store } from "@/config/store";

export async function generateStaticParams() {
  const jobs = await getJobs();
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: PageProps<"/careers/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const job = await getJob(slug);
  return job ? { title: `${job.title} — Careers`, description: job.summary } : {};
}

const EMPLOYMENT_TYPES: Record<string, string> = {
  "full-time": "FULL_TIME",
  "part-time": "PART_TIME",
  casual: "PART_TIME",
  contract: "CONTRACTOR",
  temporary: "TEMPORARY",
};

function jobPostingJsonLd(job: Job) {
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: `${job.summary}\n\n${job.body}`.trim(),
    datePosted: job.posted,
    employmentType: EMPLOYMENT_TYPES[job.employmentType.toLowerCase()] ?? undefined,
    hiringOrganization: {
      "@type": "Organization",
      name: store.legalName,
      sameAs: store.social.instagram,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Shop 14/114 Payneham Rd",
        addressLocality: "St Peters",
        addressRegion: "SA",
        postalCode: "5069",
        addressCountry: "AU",
      },
    },
  };
}

function applyHref(job: Job) {
  const subject = `Application: ${job.title}`;
  const body = [
    `Hi ${store.name} team,`,
    "",
    `I'd like to apply for the ${job.title} position.`,
    "",
    "Name:",
    "Phone:",
    "Availability (days/times):",
    "Earliest start date:",
    "",
    "I've attached my resume.",
  ].join("\n");
  return `mailto:${store.contact.careersEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function JobPage({ params }: PageProps<"/careers/[slug]">) {
  return (
    <article className="mx-auto max-w-6xl px-4 py-12">
      <Link href="/careers" className="text-sm font-semibold text-brand-700 hover:underline">
        ← All positions
      </Link>
      <Suspense fallback={<JobSkeleton />}>
        <JobDetails params={params} />
      </Suspense>
    </article>
  );
}

function JobSkeleton() {
  return (
    <div aria-busy className="animate-pulse">
      <div className="mt-6 h-10 w-2/3 rounded-lg bg-brand-50" />
      <div className="mt-4 flex gap-2">
        <div className="h-7 w-24 rounded-full bg-brand-50" />
        <div className="h-7 w-36 rounded-full bg-brand-50" />
        <div className="h-7 w-28 rounded-full bg-brand-50" />
      </div>
      <div className="mt-6 h-6 w-full max-w-3xl rounded bg-brand-50" />
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-4 rounded bg-brand-50" style={{ width: `${90 - (i % 3) * 12}%` }} />
          ))}
        </div>
        <div className="h-96 rounded-2xl bg-brand-50" />
      </div>
    </div>
  );
}

async function JobDetails({ params }: { params: PageProps<"/careers/[slug]">["params"] }) {
  const { slug } = await params;
  const job = await getJob(slug);
  if (!job) notFound();

  const details = [
    { label: "Employment type", value: job.employmentType },
    { label: "Hours", value: job.hours },
    { label: "Schedule", value: job.schedule },
    { label: "Pay", value: job.pay },
    { label: "Start date", value: job.start },
    { label: "Location", value: `${store.contact.location}, ${store.contact.address}` },
    { label: "Posted", value: job.posted ? formatDate(job.posted) : "" },
  ].filter((d) => d.value);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jobPostingJsonLd(job)).replace(/</g, "\\u003c"),
        }}
      />
      <h1 className="mt-6 text-4xl font-bold tracking-tight">{job.title}</h1>
      <div className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
        {[job.employmentType, job.hours, "St Peters, SA"].filter(Boolean).map((t) => (
          <span key={t} className="rounded-full bg-brand-50 px-3 py-1 text-brand-700">
            {t}
          </span>
        ))}
      </div>
      {job.summary && <p className="mt-6 max-w-3xl text-lg text-muted">{job.summary}</p>}

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="prose-post text-foreground">
          <Markdown source={job.body} />

          <h2 id="apply">How to apply</h2>
          <ApplyText job={job} />
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-semibold">Role details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {details.map((d) => (
                <div key={d.label}>
                  <dt className="font-medium text-subtle">{d.label}</dt>
                  <dd className="mt-0.5 text-foreground">{d.value}</dd>
                </div>
              ))}
            </dl>
            {store.contact.careersEmail ? (
              <a
                href={applyHref(job)}
                className="mt-6 block rounded-full bg-brand px-6 py-3 text-center font-semibold text-white hover:bg-brand-600"
              >
                Apply now
              </a>
            ) : (
              <a
                href="#apply"
                className="mt-6 block rounded-full bg-brand px-6 py-3 text-center font-semibold text-white hover:bg-brand-600"
              >
                How to apply
              </a>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

function ApplyText({ job }: { job: Job }) {
  const { careersEmail, location, address } = store.contact;
  if (careersEmail) {
    return (
      <p>
        Email your resume and a short note about your experience and availability to{" "}
        <a href={applyHref(job)}>{careersEmail}</a> with the subject &ldquo;Application: {job.title}
        &rdquo;. Only shortlisted applicants will be contacted.
      </p>
    );
  }
  return (
    <p>
      Drop your resume in store at {location}, {address}, and ask for the manager. Please mention
      the <strong>{job.title}</strong> position and your availability. Only shortlisted applicants
      will be contacted.
    </p>
  );
}
