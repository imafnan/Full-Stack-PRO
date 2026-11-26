"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight, Calendar, FileText, Sparkles } from "lucide-react";
import { MagneticButton } from "@/components/animations/SmoothScroll";

const HeroScene = dynamic(
  () => import("@/components/three/HeroScene").then((m) => m.HeroScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center rounded-2xl bg-gradient-to-br from-[#080808] via-[#06152E] to-[#080808]">
        <div className="h-44 w-44 animate-pulse rounded-full bg-[#801CFF]/25 blur-3xl" />
      </div>
    ),
  }
);

interface HomeHeroProps {
  headline?: string;
  subheadline?: string;
  availabilityText?: string;
  resumeUrl?: string;
}

export function HomeHero({
  headline = "Engineering Digital Experiences That Matter.",
  subheadline = "I build scalable web applications, intelligent software solutions, and immersive digital experiences that transform ideas into reality.",
  availabilityText = "Available for selective client projects & software engineering roles",
  resumeUrl = "/resume",
}: HomeHeroProps) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#080808] pt-24 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-7xl flex-col justify-between px-4 pb-8 sm:px-6 lg:px-8">
        {/* Main Editorial Split Frame inspired by high-craft creative developer studios */}
        <div className="my-auto grid items-center gap-8 rounded-3xl border border-[#262626] bg-[#0b0b0d] p-5 shadow-2xl sm:p-8 lg:grid-cols-12 lg:p-10">
          {/* Left 3D WebGL Sculpture Stage */}
          <div className="relative h-[380px] overflow-hidden rounded-2xl border border-[#801CFF]/40 bg-[#06152E] sm:h-[460px] lg:col-span-6 lg:h-[540px]">
            <HeroScene />
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#080808]/75 px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-zinc-200 backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-[#801CFF]" />
              INTERACTIVE WEBGL MONOGRAM
            </div>
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              <span>THREE.JS / GLSL SHADER</span>
              <span>MOVE POINTER TO ORBIT</span>
            </div>
          </div>

          {/* Right Editorial Typography & CTAs */}
          <div className="flex flex-col justify-between space-y-7 lg:col-span-6 lg:pl-4">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#262626] bg-[#151515] px-3.5 py-1.5 text-xs text-zinc-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                <span>{availabilityText}</span>
              </div>

              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#801CFF]">
                  SOFTWARE ENGINEER & SOLUTIONS ARCHITECT
                </p>
                <div className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  AFNAN ALAM <span className="text-outline text-white">ANAN</span>
                </div>
              </div>

              <h1
                className="font-display font-bold leading-[1.03] tracking-tight text-white"
                style={{ fontSize: "clamp(2.25rem, 4.4vw, 4.1rem)" }}
              >
                {headline}
              </h1>

              <p className="max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                {subheadline}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="flex flex-wrap items-center gap-3"
            >
              <MagneticButton>
                <Link
                  href="/projects"
                  data-cursor="explore"
                  className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6e15e0]"
                >
                  View My Work
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </MagneticButton>
              <Link
                href="/start-project"
                data-cursor="contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#080808] transition hover:bg-zinc-200"
              >
                Start a Project
              </Link>
              <Link
                href="/book-meeting"
                data-cursor="book-meeting"
                className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#151515] px-5 py-3 text-sm font-medium text-white transition hover:border-[#801CFF]"
              >
                <Calendar className="h-4 w-4 text-[#801CFF]" />
                Book Meeting
              </Link>
              <Link
                href={resumeUrl}
                className="inline-flex items-center gap-2 rounded-full border border-[#262626] px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-white hover:text-white"
              >
                <FileText className="h-4 w-4" />
                Resume
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Minimal Editorial Scroll Bar */}
        <div className="mt-6 flex items-center justify-between border-t border-[#262626] pt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
          <span>DHAKA / GLOBAL REMOTE</span>
          <a
            href="#about-section"
            className="inline-flex items-center gap-2 text-zinc-300 transition hover:text-[#801CFF]"
          >
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-[#801CFF]" />
            EXPLORE THE SCROLL
          </a>
          <span className="hidden sm:inline">FULL-STACK • 3D • SAAS</span>
        </div>
      </div>
    </section>
  );
}
