import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { fetchPublicApi } from "@/lib/server-api";

export const metadata: Metadata = {
  title: "Project Case Study",
};

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await fetchPublicApi<{
    project: {
      title: string;
      category: string;
      shortDescription: string;
      caseStudy?: string;
      problemStatement?: string;
      proposedSolution?: string;
      technologies: string[];
      keyFeatures: string[];
      outcomes: string[];
      liveUrl?: string;
      githubUrl?: string;
    };
  }>(`/public/projects/${slug}`, 60);

  const project = data?.project ?? {
    title: slug
      .split("-")
      .map((w) => w[0]!.toUpperCase() + w.slice(1))
      .join(" "),
    category: "Architecture Showcase",
    shortDescription:
      "Publish this project inside Admin → Projects to populate full problem statement, architecture notes, gallery images, and outcomes.",
    technologies: ["Next.js", "TypeScript", "Node.js", "MongoDB"],
    keyFeatures: ["Modular Full-Stack Architecture", "Role-Based Security", "Responsive 3D UI"],
    outcomes: ["Managed via live CMS"],
  };

  return (
    <article className="mx-auto max-w-5xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <Link
        href="/projects"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)] hover:text-[#801CFF]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
      </Link>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <span className="rounded-full border border-[#801CFF]/50 bg-[#801CFF]/15 px-3 py-1 font-mono text-xs uppercase text-[#801CFF]">
          {project.category}
        </span>
        <div className="flex gap-3">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#801CFF] px-4 py-2 text-xs font-semibold text-white"
            >
              Live Demo <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold"
            >
              <Github className="h-3.5 w-3.5" /> Source
            </a>
          ) : null}
        </div>
      </div>

      <h1 className="mt-4 font-display text-4xl font-bold sm:text-6xl">{project.title}</h1>
      <p className="mt-4 text-lg text-[var(--fg-muted)]">{project.shortDescription}</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="rounded border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {project.problemStatement ? (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-xl font-bold">Problem Statement</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
              {project.problemStatement}
            </p>
          </section>
        ) : null}
        {project.proposedSolution ? (
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="font-display text-xl font-bold">Proposed Solution</h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
              {project.proposedSolution}
            </p>
          </section>
        ) : null}
      </div>

      {project.keyFeatures?.length ? (
        <section className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7">
          <h2 className="font-display text-xl font-bold">Key Engineering Highlights</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--fg-muted)]">
            {project.keyFeatures.map((feat, i) => (
              <li key={i}>{feat}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
