import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Download, Mail } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";
import { defaultSkillsFallback, siteConfig } from "@/config/site.config";

export const metadata: Metadata = {
  title: "Resume",
  description: "Curriculum Vitae and technical qualifications for recruiters and hiring teams.",
};

export default async function ResumePage() {
  const [settings, expData, skills] = await Promise.all([
    fetchPublicApi<{ aboutIntro?: string; resumeUrl?: string; location?: string; contactEmail?: string }>(
      "/public/settings",
      60
    ),
    fetchPublicApi<{
      experience: Array<{
        organization: string;
        designation: string;
        startDate: string;
        endDate?: string;
        isCurrent?: boolean;
        responsibilities?: string[];
      }>;
      education: Array<{ institution: string; degree: string; endDate?: string }>;
      certifications: Array<{ title: string; issuer: string; issuedDate?: string }>;
    }>("/public/experience", 60),
    fetchPublicApi<Array<{ name: string; category: string }>>("/public/skills", 60),
  ]);

  const skillList = skills && skills.length > 0 ? skills : defaultSkillsFallback;

  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-8">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
            CURRICULUM VITAE
          </span>
          <h1 className="mt-2 font-display text-4xl font-bold sm:text-5xl">AFNAN ALAM ANAN</h1>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            {siteConfig.roleTitle} • {settings?.location || siteConfig.defaultLocation}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {settings?.resumeUrl ? (
            <a
              href={settings.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </a>
          ) : null}
          <Link
            href="/book-meeting"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-xs font-semibold hover:border-[#801CFF]"
          >
            <Calendar className="h-3.5 w-3.5" /> Schedule Interview
          </Link>
        </div>
      </div>

      <section className="mt-8 space-y-8">
        <div>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#801CFF]">Summary</h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--fg-muted)]">
            {settings?.aboutIntro ||
              "Software Engineer specializing in TypeScript, Next.js, Node.js, MongoDB, scalable SaaS platforms, and interactive 3D web experiences."}
          </p>
        </div>

        <div>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#801CFF]">Core Stack</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {skillList.map((s) => (
              <span
                key={s.name}
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs"
              >
                {s.name}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h2 className="font-mono text-xs uppercase tracking-widest text-[#801CFF]">Experience</h2>
          {expData?.experience?.length ? (
            <div className="mt-3 space-y-4">
              {expData.experience.map((e, i) => (
                <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
                  <div className="flex justify-between font-semibold">
                    <span>
                      {e.designation} — {e.organization}
                    </span>
                    <span className="font-mono text-xs text-[var(--fg-muted)]">
                      {e.startDate} – {e.isCurrent ? "Present" : e.endDate}
                    </span>
                  </div>
                  {e.responsibilities?.length ? (
                    <ul className="mt-2 list-disc pl-5 text-xs text-[var(--fg-muted)]">
                      {e.responsibilities.map((r, ri) => (
                        <li key={ri}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-xs text-[var(--fg-muted)]">
              Populate verified employment history via Admin → Experience.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#801CFF]/40 bg-[var(--surface)] p-6">
          <h2 className="font-display text-xl font-bold">For Recruiters & Hiring Managers</h2>
          <p className="mt-2 text-sm text-[var(--fg-muted)]">
            Reach out directly for engineering interviews, technical assessments, or architecture
            leadership discussions.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <Mail className="h-3.5 w-3.5" /> Contact Directly
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
