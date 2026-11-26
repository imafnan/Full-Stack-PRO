"use client";

import { useState, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers } from "lucide-react";

export interface ShowcaseProjectItem {
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  accentTone?: string;
}

const FALLBACK_SHOWCASE: ShowcaseProjectItem[] = [
  {
    slug: "enterprise-business-platform",
    title: "Enterprise Client & Finance Platform",
    category: "Full-Stack Projects",
    shortDescription:
      "Multi-role CRM, atomic booking engine, PDF invoicing, and client portal built with Next.js, Express, and MongoDB.",
    technologies: ["Next.js", "TypeScript", "Node.js", "MongoDB", "Cloudflare R2"],
  },
  {
    slug: "realtime-analytics-saas",
    title: "Real-Time Operational SaaS Suite",
    category: "SaaS",
    shortDescription:
      "High-throughput dashboard system with role-based permissions, live telemetry visualizations, and automated exports.",
    technologies: ["React 19", "TanStack Query", "Recharts", "Express", "Redis"],
  },
  {
    slug: "interactive-webgl-commerce",
    title: "Interactive 3D Product Showcase",
    category: "Web Applications",
    shortDescription:
      "Hardware-accelerated Three.js product experience with custom GLSL materials and WCAG-compliant HTML fallbacks.",
    technologies: ["Three.js", "React Three Fiber", "GSAP", "Tailwind CSS"],
  },
];

export function ProjectCarousel3D({ projects }: { projects?: ShowcaseProjectItem[] }) {
  const items = projects && projects.length > 0 ? projects : FALLBACK_SHOWCASE;
  const [activeIndex, setActiveIndex] = useState(0);
  const dragX = useMotionValue(0);
  const rotateY = useTransform(dragX, [-220, 0, 220], [-14, 0, 14]);
  const rotateZ = useTransform(dragX, [-220, 0, 220], [-3, 0, 3]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 70 || info.velocity.x > 300) {
      goPrev();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  return (
    <div className="relative" style={{ perspective: 1400 }}>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[var(--fg-muted)]">
          <Layers className="h-4 w-4 text-[#801CFF]" />
          <span>Drag card or use arrow keys — {String(activeIndex + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:border-[#801CFF]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next project"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] transition hover:border-[#801CFF]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Stacked 3D Perspective Card Stage */}
      <div className="relative mx-auto h-[420px] w-full max-w-4xl">
        {items.map((project, idx) => {
          const offset = (idx - activeIndex + items.length) % items.length;
          const isFront = offset === 0;
          const visibleDepth = Math.min(offset, 3);

          return (
            <motion.article
              key={project.slug}
              drag={isFront ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              onDragEnd={isFront ? handleDragEnd : undefined}
              data-cursor={isFront ? "drag" : "hover"}
              style={{
                zIndex: items.length - offset,
                rotateY: isFront ? rotateY : 0,
                rotateZ: isFront ? rotateZ : 0,
                x: isFront ? dragX : 0,
                transformStyle: "preserve-3d",
              }}
              animate={{
                scale: 1 - visibleDepth * 0.055,
                y: visibleDepth * 22,
                opacity: offset > 2 ? 0 : 1 - visibleDepth * 0.22,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
              className={`absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border p-8 shadow-2xl md:p-10 ${
                isFront
                  ? "cursor-grab border-[#801CFF]/60 bg-[#080808] text-white active:cursor-grabbing purple-glow"
                  : "pointer-events-none border-[#262626] bg-[#151515] text-white/70"
              }`}
            >
              {/* Perspective angled visual stage inspired by 3D spatial cards */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 top-1/2 h-72 w-72 -translate-y-1/2 rounded-2xl border border-[#801CFF]/30 bg-gradient-to-br from-[#06152E] via-[#801CFF]/30 to-[#080808] opacity-70"
                style={{ transform: "translateY(-50%) perspective(700px) rotateY(-22deg) rotateX(8deg)" }}
              />

              <div className="relative z-10 flex items-start justify-between gap-4">
                <span className="rounded-full border border-[#801CFF]/50 bg-[#801CFF]/15 px-3 py-1 font-mono text-xs uppercase tracking-wider text-purple-200">
                  {project.category}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  CASE STUDY #{String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="relative z-10 max-w-xl space-y-4">
                <h3 className="font-display text-3xl font-bold tracking-tight text-white md:text-4xl">
                  {project.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300 md:text-base">
                  {project.shortDescription}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#262626] bg-[#151515] px-2.5 py-1 font-mono text-xs text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <Link
                  href={`/projects/${project.slug}`}
                  data-cursor="view-project"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#801CFF] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6f14e3]"
                >
                  Explore Case Study
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <span className="font-mono text-xs text-zinc-400">
                  {projects && projects.length > 0 ? "Published in CMS" : "Sample Architecture Preview"}
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </div>
  );
}
