import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";
import { ProjectCarousel3D, type ShowcaseProjectItem } from "@/components/projects/ProjectCarousel3D";

export const metadata: Metadata = {
  title: "Projects",
  description: "Interactive 3D showcase and engineering case studies built by Afnan Alam Anan.",
};

export default async function ProjectsPage() {
  const projects = await fetchPublicApi<ShowcaseProjectItem[]>("/public/projects?limit=24", 60);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        PORTFOLIO ARCHIVE
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Projects & Case Studies
      </h1>
      <p className="mt-4 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
        Drag through featured 3D project cards or browse published full-stack case studies below.
      </p>

      <div className="mt-12">
        <ProjectCarousel3D projects={projects ?? undefined} />
      </div>

      {projects && projects.length > 0 ? (
        <div className="mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[#801CFF]"
            >
              <div>
                <span className="font-mono text-xs text-[#801CFF]">{p.category}</span>
                <h2 className="mt-2 font-display text-xl font-bold group-hover:text-[#801CFF]">
                  {p.title}
                </h2>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">{p.shortDescription}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs font-semibold">
                <span>Read Case Study</span>
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
