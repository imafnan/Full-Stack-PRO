import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "About",
  description: "Engineering philosophy, biography, education, certifications, and career story of Afnan Alam Anan.",
};

export default async function AboutPage() {
  const [settings, expData] = await Promise.all([
    fetchPublicApi<{
      aboutIntro?: string;
      aboutBio?: string;
      philosophy?: string;
      location?: string;
      resumeUrl?: string;
    }>("/public/settings", 60),
    fetchPublicApi<{
      experience: Array<{ organization: string; designation: string; startDate: string; endDate?: string; isCurrent?: boolean }>;
      education: Array<{ institution: string; degree: string; fieldOfStudy?: string; startDate?: string; endDate?: string }>;
      certifications: Array<{ title: string; issuer: string; issuedDate?: string }>;
    }>("/public/experience", 60),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">ABOUT</span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        AFNAN ALAM ANAN
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[var(--fg-muted)]">
        {settings?.aboutIntro ||
          "Software Engineer, Full-Stack Developer, Web Application Developer, and Software Solutions Provider."}
      </p>

      <div className="mt-12 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 lg:col-span-7">
          <h2 className="font-display text-2xl font-bold">Biography & Objectives</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
            {settings?.aboutBio ||
              "[Editable Placeholder — Manage your personal biography, portrait, and career objectives in Admin > Content > About.]"}
          </p>
          <div className="border-t border-[var(--border)] pt-6">
            <h3 className="font-display text-lg font-bold">Engineering Philosophy</h3>
            <p className="mt-2 text-sm text-[var(--fg-muted)]">
              {settings?.philosophy ||
                "Clean architecture, strict typing, measurable performance, security by default, and high-craft interactive UX."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/resume"
              className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white"
            >
              <FileText className="h-4 w-4" /> View Resume
            </Link>
            <Link
              href="/book-meeting"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-xs font-semibold hover:border-[#801CFF]"
            >
              Schedule a Conversation <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-lg font-bold">Education</h2>
            {expData?.education?.length ? (
              <ul className="mt-4 space-y-3 text-sm">
                {expData.education.map((e, i) => (
                  <li key={i} className="border-l-2 border-[#801CFF] pl-3">
                    <div className="font-semibold">{e.degree}</div>
                    <div className="text-xs text-[var(--fg-muted)]">{e.institution}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[var(--fg-muted)]">
                Add verified degrees in Admin → Education.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-lg font-bold">Certifications</h2>
            {expData?.certifications?.length ? (
              <ul className="mt-4 space-y-3 text-sm">
                {expData.certifications.map((c, i) => (
                  <li key={i}>
                    <div className="font-semibold">{c.title}</div>
                    <div className="text-xs text-[var(--fg-muted)]">
                      {c.issuer} {c.issuedDate ? `• ${c.issuedDate}` : ""}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-xs text-[var(--fg-muted)]">
                Add verified certifications in Admin → Certifications.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
