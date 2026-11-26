"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  ProjectCarousel3D,
  type ShowcaseProjectItem,
} from "@/components/projects/ProjectCarousel3D";
import {
  defaultServicesFallback,
  defaultSkillsFallback,
} from "@/config/site.config";

const TechOrbit = dynamic(
  () => import("@/components/three/TechOrbit").then((m) => m.TechOrbit),
  { ssr: false }
);

const MARQUEE_TECH = [
  "NEXT.JS",
  "TYPESCRIPT",
  "REACT 19",
  "THREE.JS",
  "WEBGL",
  "GSAP",
  "NODE.JS",
  "EXPRESS",
  "MONGODB",
  "CLOUDFLARE R2",
  "TAILWIND CSS",
  "DOCKER",
];

const DEV_PROCESS = [
  { step: "01", title: "Discovery & Consultation", desc: "Clarifying product vision, business KPIs, constraints, and technical goals." },
  { step: "02", title: "Requirement Analysis", desc: "Mapping user flows, edge cases, data boundaries, and security needs." },
  { step: "03", title: "Planning & Architecture", desc: "Designing schemas, modular REST APIs, caching, and infrastructure." },
  { step: "04", title: "UI/UX & 3D Design", desc: "Building bespoke design tokens, motion choreography, and responsive layouts." },
  { step: "05", title: "Full-Stack Development", desc: "Iterative strict TypeScript builds across frontend, backend, and database." },
  { step: "06", title: "Testing & QA", desc: "Unit, integration, E2E, accessibility, and cross-device verification." },
  { step: "07", title: "Deployment", desc: "Containerized CI/CD rollouts with observability and zero-downtime release." },
  { step: "08", title: "Maintenance & Support", desc: "Security updates, performance monitoring, and ongoing product evolution." },
];

const DEFAULT_FAQS = [
  {
    question: "What types of software and web projects do you engineer?",
    answer:
      "Full-stack web applications, SaaS platforms, custom business systems (CRM, invoicing, portals), interactive 3D websites, and scalable REST APIs.",
  },
  {
    question: "How does collaboration work once a project begins?",
    answer:
      "Clients receive private Client Portal access to track progress, review and approve milestones, manage proposals and invoices, and communicate directly.",
  },
  {
    question: "Do you work with international clients and remote engineering teams?",
    answer:
      "Yes. Based in Asia/Dhaka (UTC+6), I collaborate smoothly across US, UK, EU, Middle East, and APAC timezones with async documentation and scheduled check-ins.",
  },
  {
    question: "Are performance, SEO, and security included by default?",
    answer:
      "Yes. Every production build targets Core Web Vitals, WCAG 2.2 AA accessibility, structured metadata, strict input validation, and role-based security.",
  },
];

interface HomeShowcaseProps {
  projects?: ShowcaseProjectItem[];
  services?: Array<{
    slug: string;
    title: string;
    shortDescription: string;
    estimatedTimeline?: string;
    technologies?: string[];
  }>;
  skills?: Array<{ name: string; category: string; proficiency: number }>;
  experiences?: Array<{
    organization: string;
    designation: string;
    startDate: string;
    endDate?: string;
    isCurrent?: boolean;
    responsibilities?: string[];
  }>;
  testimonials?: Array<{
    clientName: string;
    company?: string;
    designation?: string;
    review: string;
    rating: number;
  }>;
  articles?: Array<{
    slug: string;
    title: string;
    excerpt: string;
    category?: string;
    readingTimeMinutes?: number;
  }>;
  faqs?: Array<{ question: string; answer: string }>;
  aboutIntro?: string;
  aboutBio?: string;
}

export function HomeShowcaseSections({
  projects,
  services,
  skills,
  experiences,
  testimonials,
  articles,
  faqs,
  aboutIntro,
  aboutBio,
}: HomeShowcaseProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const serviceItems = services && services.length > 0 ? services : defaultServicesFallback;
  const skillItems = skills && skills.length > 0 ? skills : defaultSkillsFallback;
  const faqItems = faqs && faqs.length > 0 ? faqs : DEFAULT_FAQS;

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)]">
      {/* 4. Technology Marquee */}
      <div className="overflow-hidden border-y border-[var(--border)] bg-[var(--surface)] py-4">
        <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.24em] text-[var(--fg-muted)]">
          {[...MARQUEE_TECH, ...MARQUEE_TECH].map((tech, i) => (
            <span key={`${tech}-${i}`} className="flex items-center gap-10">
              <span>{tech}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#801CFF]" />
            </span>
          ))}
        </div>
      </div>

      {/* 5. About Me */}
      <section id="about-section" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              01 / ABOUT ME
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              Architecture meets creative precision.
            </h2>
          </div>
          <div className="space-y-6 lg:col-span-7">
            <p className="text-lg leading-relaxed sm:text-xl">
              {aboutIntro ||
                "I am AFNAN ALAM ANAN — a Software Engineer, Full-Stack Web Application Developer, and Software Solutions Provider focused on building durable, high-craft digital systems."}
            </p>
            <p className="text-sm leading-relaxed text-[var(--fg-muted)] sm:text-base">
              {aboutBio ||
                "From interactive Three.js interfaces to transactional MongoDB backends, RBAC security, and client business platforms, every system is engineered for clarity, maintainability, and measurable business impact. Update this biography anytime in Admin > Content."}
            </p>
            <div className="grid gap-4 pt-2 sm:grid-cols-3">
              {[
                { icon: Code2, label: "Strict TypeScript", sub: "End-to-end type safety" },
                { icon: ShieldCheck, label: "Security First", sub: "RBAC, validation & audits" },
                { icon: Cpu, label: "3D & Performance", sub: "Adaptive WebGL + CWV" },
              ].map((pillar) => (
                <div
                  key={pillar.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <pillar.icon className="mb-2.5 h-5 w-5 text-[#801CFF]" />
                  <div className="font-display text-sm font-bold">{pillar.label}</div>
                  <div className="mt-1 text-xs text-[var(--fg-muted)]">{pillar.sub}</div>
                </div>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#801CFF] hover:underline"
              >
                Read Full Engineering Profile <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Skills & 3D Technology Ecosystem */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
                02 / SKILLS & ECOSYSTEM
              </span>
              <h2 className="font-display text-3xl font-bold sm:text-5xl">
                Full-Stack Engineering Constellation.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--fg-muted)]">
                Spanning frontend architecture, 3D WebGL engineering, modular Node.js services,
                MongoDB data modeling, cloud storage, and application security.
              </p>
              <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#080808]">
                <TechOrbit />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
              {skillItems.slice(0, 10).map((skill) => (
                <div
                  key={skill.name}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 transition hover:border-[#801CFF]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold">{skill.name}</span>
                    <span className="font-mono text-xs text-[#801CFF]">{skill.proficiency}%</span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[var(--fg-muted)]">
                    {skill.category}
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div
                      className="h-full rounded-full bg-[#801CFF]"
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="sm:col-span-2 pt-2">
                <Link
                  href="/skills"
                  className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#801CFF] hover:underline"
                >
                  Explore All 10 Skill Categories <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Featured 3D Draggable Projects */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              03 / FEATURED 3D SHOWCASE
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              Selected Engineering Work.
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition hover:border-[#801CFF]"
          >
            View All Projects <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <ProjectCarousel3D projects={projects} />
      </section>

      {/* 8. Professional Services */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
                04 / PROFESSIONAL SERVICES
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
                Software Solutions Built to Scale.
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#801CFF] hover:underline"
            >
              All 10 Services <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {serviceItems.slice(0, 6).map((service, idx) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                data-cursor="explore"
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-6 transition hover:-translate-y-1 hover:border-[#801CFF]"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    <span>{service.estimatedTimeline || "Custom Scope"}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold transition group-hover:text-[#801CFF]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--fg-muted)]">
                    {service.shortDescription}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-xs font-semibold">
                  <span>View Service Details</span>
                  <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#801CFF]" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Experience & Career Timeline */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              05 / EXPERIENCE
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
              Career & Engineering Timeline.
            </h2>
            <p className="mt-4 text-sm text-[var(--fg-muted)]">
              Verified roles, organizations, and deliverables managed directly from the Admin CMS —
              zero fabricated credentials.
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                href="/experience"
                className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-semibold transition hover:border-[#801CFF]"
              >
                Full Timeline
              </Link>
              <Link
                href="/resume"
                className="rounded-full bg-[#801CFF] px-4 py-2 text-xs font-semibold text-white"
              >
                View Resume
              </Link>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-8">
            {experiences && experiences.length > 0 ? (
              experiences.map((exp, i) => (
                <div
                  key={`${exp.organization}-${i}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xl font-bold">{exp.designation}</h3>
                    <span className="font-mono text-xs text-[#801CFF]">
                      {exp.startDate} — {exp.isCurrent ? "Present" : exp.endDate || "—"}
                    </span>
                  </div>
                  <div className="mt-1 text-sm font-medium text-[var(--fg-muted)]">
                    {exp.organization}
                  </div>
                  {exp.responsibilities && exp.responsibilities.length > 0 ? (
                    <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-[var(--fg-muted)]">
                      {exp.responsibilities.map((r, ri) => (
                        <li key={ri}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#801CFF]">
                  <Terminal className="h-4 w-4" />
                  CMS-Driven Experience Timeline
                </div>
                <p className="mt-3 text-sm text-[var(--fg-muted)]">
                  Add your verified roles, organizations, education, and certifications inside{" "}
                  <strong>Admin → Experience / Education / Certifications</strong>. No placeholder
                  employers or fabricated history are displayed.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 10. 8-Stage Software Development Process */}
      <section className="border-y border-[var(--border)] bg-[#080808] py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-14 max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              06 / METHODOLOGY
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              8-Stage Engineering Process.
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DEV_PROCESS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.04 }}
                className="relative rounded-2xl border border-[#262626] bg-[#151515] p-6"
              >
                <div className="font-mono text-xs font-bold text-[#801CFF]">{item.step}</div>
                <h3 className="mt-3 font-display text-lg font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Testimonials (only genuine approved entries) */}
      {testimonials && testimonials.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
            07 / CLIENT VOICES
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
            Verified Testimonials.
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((t, i) => (
              <blockquote
                key={`${t.clientName}-${i}`}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6"
              >
                <p className="text-sm leading-relaxed">“{t.review}”</p>
                <footer className="mt-6 border-t border-[var(--border)] pt-4">
                  <div className="font-display text-sm font-bold">{t.clientName}</div>
                  <div className="text-xs text-[var(--fg-muted)]">
                    {[t.designation, t.company].filter(Boolean).join(" • ")}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      ) : null}

      {/* 12. Latest Technical Articles */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              08 / TECHNICAL WRITING
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              Latest Articles.
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-[#801CFF] hover:underline"
          >
            Read Blog <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        {articles && articles.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-3">
            {articles.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[#801CFF]"
              >
                <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
                  <span>{post.category || "Engineering"}</span>
                  <span>{post.readingTimeMinutes || 5} min read</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-bold group-hover:text-[#801CFF]">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--fg-muted)]">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-sm text-[var(--fg-muted)]">
            Published engineering articles from <strong>Admin → Blog</strong> appear here
            automatically with syntax highlighting, reading time, and dynamic Open Graph metadata.
          </div>
        )}
      </section>

      {/* 13. FAQ Accordion */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)] py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#801CFF]">
              09 / FAQ
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold sm:text-5xl">
              Frequently Asked Questions.
            </h2>
          </div>
          <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-base font-semibold transition hover:text-[#801CFF]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#801CFF]" : ""
                      }`}
                    />
                  </button>
                  {isOpen ? (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[var(--fg-muted)]">
                      {item.answer}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 14. Contact & Meeting CTA */}
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-[#801CFF]/50 bg-[#080808] p-8 text-white sm:p-14 purple-glow">
          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#801CFF]">
                <Sparkles className="h-4 w-4" />
                READY TO LAUNCH
              </div>
              <h2 className="font-display text-3xl font-bold sm:text-5xl">
                Have a software idea or engineering role in mind?
              </h2>
              <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
                Start with a structured project inquiry to receive a detailed architectural proposal,
                or reserve a live discovery call directly on the calendar.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href="/start-project"
                className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6e15e0]"
              >
                <Layers className="h-4 w-4" />
                Start a Project
              </Link>
              <Link
                href="/book-meeting"
                className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#151515] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#801CFF]"
              >
                Book a Call
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
