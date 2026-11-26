import type { Metadata } from "next";
import Link from "next/link";
import { fetchPublicApi } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Experience",
  description: "Professional career timeline, responsibilities, technologies, and achievements.",
};

export default async function ExperiencePage() {
  const data = await fetchPublicApi<{
    experience: Array<{
      organization: string;
      designation: string;
      employmentType?: string;
      startDate: string;
      endDate?: string;
      isCurrent?: boolean;
      responsibilities?: string[];
      technologies?: string[];
      achievements?: string[];
    }>;
  }>("/public/experience", 60);

  const items = data?.experience ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        CAREER TIMELINE
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Professional Experience
      </h1>

      <div className="mt-12 space-y-6">
        {items.length > 0 ? (
          items.map((exp, idx) => (
            <article
              key={`${exp.organization}-${idx}`}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">{exp.designation}</h2>
                <span className="rounded-full border border-[#801CFF]/40 bg-[#801CFF]/10 px-3 py-1 font-mono text-xs text-[#801CFF]">
                  {exp.startDate} — {exp.isCurrent ? "Present" : exp.endDate || "—"}
                </span>
              </div>
              <div className="mt-1 text-sm font-medium text-[var(--fg-muted)]">
                {exp.organization} {exp.employmentType ? `• ${exp.employmentType}` : ""}
              </div>
              {exp.responsibilities?.length ? (
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-[var(--fg-muted)]">
                  {exp.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              ) : null}
              {exp.technologies?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {exp.technologies.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              ) : null}
            </article>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10">
            <h2 className="font-display text-xl font-bold">No Experience Records Published Yet</h2>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              Add your real roles and career milestones in <strong>Admin → Experience</strong>.
            </p>
            <Link
              href="/resume"
              className="mt-5 inline-block rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Go to Resume Page
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
