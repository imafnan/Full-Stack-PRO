import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";
import { defaultServicesFallback } from "@/config/site.config";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Full-stack web application development, custom software, SaaS platforms, APIs, dashboards, 3D UI/UX, and optimization services.",
};

export default async function ServicesPage() {
  const apiServices = await fetchPublicApi<
    Array<{
      slug: string;
      title: string;
      shortDescription: string;
      estimatedTimeline?: string;
      technologies?: string[];
    }>
  >("/public/services", 60);
  const services = apiServices && apiServices.length > 0 ? apiServices : defaultServicesFallback;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        SERVICES & SOLUTIONS
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Engineering Services
      </h1>
      <p className="mt-4 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
        End-to-end software development designed for startups, businesses, and digital teams.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {services.map((svc, idx) => (
          <Link
            key={svc.slug}
            href={`/services/${svc.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition hover:border-[#801CFF]"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                <span>SERVICE {String(idx + 1).padStart(2, "0")}</span>
                <span>{svc.estimatedTimeline || "Custom"}</span>
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold group-hover:text-[#801CFF]">
                {svc.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                {svc.shortDescription}
              </p>
              {svc.technologies?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {svc.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 font-mono text-xs"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs font-semibold">
              <span>Explore Deliverables & Process</span>
              <ArrowUpRight className="h-4 w-4 text-[#801CFF]" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
