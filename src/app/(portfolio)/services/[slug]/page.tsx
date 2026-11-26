import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";
import { defaultServicesFallback } from "@/config/site.config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fallback = defaultServicesFallback.find((s) => s.slug === slug);
  return {
    title: fallback?.title || "Service Details",
    description: fallback?.shortDescription || "Professional software engineering service.",
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const apiRes = await fetchPublicApi<{
    service: {
      title: string;
      shortDescription: string;
      overview: string;
      features: string[];
      technologies: string[];
      benefits: string[];
      deliverables: string[];
      estimatedTimeline?: string;
    };
  }>(`/public/services/${slug}`, 60);

  const fallback = defaultServicesFallback.find((s) => s.slug === slug);
  const service = apiRes?.service ?? (fallback
    ? {
        ...fallback,
        overview: fallback.shortDescription,
        benefits: ["Production-grade reliability", "Clean maintainable architecture", "Accessible responsive UX"],
        deliverables: ["Source Code Repository", "Deployment Setup", "Technical Documentation"],
      }
    : null);

  if (!service) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)] hover:text-[#801CFF]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All Services
      </Link>

      <h1 className="mt-5 font-display text-4xl font-bold sm:text-6xl">{service.title}</h1>
      <p className="mt-4 text-lg text-[var(--fg-muted)]">{service.overview}</p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-xl font-bold">Core Capabilities</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {service.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#801CFF]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-xl font-bold">Deliverables & Timeline</h2>
          <p className="mt-2 font-mono text-xs text-[#801CFF]">
            Estimated Timeline: {service.estimatedTimeline || "Scoped to requirements"}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-[var(--fg-muted)]">
            {service.deliverables.map((d) => (
              <li key={d}>• {d}</li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {service.technologies.map((t) => (
              <span
                key={t}
                className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3 rounded-2xl border border-[#801CFF]/40 bg-[#080808] p-8 text-white">
        <div className="flex-1">
          <h2 className="font-display text-2xl font-bold">Ready to scope this service?</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Submit your project goals or book a free discovery consultation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/start-project"
            className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-6 py-3 text-xs font-semibold text-white"
          >
            Start Project <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/book-meeting"
            className="rounded-full border border-[#262626] px-5 py-3 text-xs font-semibold"
          >
            Book Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}
