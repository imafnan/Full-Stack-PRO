"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight, CheckCircle2, Clock, Mail, MapPin } from "lucide-react";
import { publicNavLinks, siteConfig } from "@/config/site.config";
import { apiRequest } from "@/lib/api-client";
import { MagneticButton } from "@/components/animations/SmoothScroll";

export function Footer() {
  const [dhakaTime, setDhakaTime] = useState<string>("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [subStatus, setSubStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [subMessage, setSubMessage] = useState("");

  useEffect(() => {
    const updateClock = () => {
      try {
        setDhakaTime(
          new Intl.DateTimeFormat("en-US", {
            timeZone: siteConfig.defaultTimezone,
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          }).format(new Date())
        );
      } catch {
        setDhakaTime("");
      }
    };
    updateClock();
    const id = window.setInterval(updateClock, 30_000);
    return () => window.clearInterval(id);
  }, []);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !consent) return;
    setSubStatus("loading");
    setSubMessage("");
    try {
      await apiRequest("/newsletter", {
        method: "POST",
        body: JSON.stringify({ email, consent }),
      });
      setSubStatus("done");
      setSubMessage("Subscribed successfully.");
      setEmail("");
      setConsent(false);
    } catch (err) {
      setSubStatus("error");
      setSubMessage(err instanceof Error ? err.message : "Could not subscribe right now.");
    }
  }

  return (
    <footer className="border-t border-[var(--border)] bg-[#080808] text-white">
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-20 sm:px-6 lg:px-8">
        {/* Top Cinematic Statement */}
        <div className="grid gap-10 border-b border-[#262626] pb-16 lg:grid-cols-12 lg:items-end">
          <div className="space-y-5 lg:col-span-8">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-[#801CFF]" />
              NEXT GENERATION SOFTWARE ENGINEERING
            </span>
            <h2 className="font-display text-4xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              Let&apos;s Build <span className="text-[#801CFF]">Something</span> Great.
            </h2>
            <p className="max-w-xl text-sm text-zinc-400 sm:text-base">
              Available for full-stack software architecture, bespoke web applications, SaaS builds,
              and high-impact engineering collaborations worldwide.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <MagneticButton>
              <Link
                href="/start-project"
                data-cursor="contact"
                className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6e15e0]"
              >
                Start a Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
            <Link
              href="/book-meeting"
              data-cursor="book-meeting"
              className="inline-flex items-center gap-2 rounded-full border border-[#262626] bg-[#151515] px-6 py-3.5 text-sm font-semibold text-white transition hover:border-[#801CFF]"
            >
              Book a Meeting
            </Link>
          </div>
        </div>

        {/* Middle Grid */}
        <div className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <img src="/brand/logo-dark.svg" alt="AFNAN ALAM ANAN" className="h-10 w-auto" />
            <p className="text-sm leading-relaxed text-zinc-400">
              AFNAN ALAM ANAN — Software Engineer, Full-Stack Web Application Developer, and Custom
              Software Solutions Provider.
            </p>
            <div className="space-y-2 pt-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#801CFF]" />
                <a href={`mailto:${siteConfig.defaultContactEmail}`} className="hover:text-white">
                  {siteConfig.defaultContactEmail}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#801CFF]" />
                <span>{siteConfig.defaultLocation}</span>
              </div>
              <div className="flex items-center gap-2 font-mono">
                <Clock className="h-3.5 w-3.5 text-[#801CFF]" />
                <span>Local Time ({siteConfig.defaultTimezone}): {dhakaTime || "—"}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-zinc-500">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              {publicNavLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-[#801CFF]">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/resume" className="transition hover:text-[#801CFF]">
                  Resume
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-zinc-500">
              Core Services
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-300">
              <li>
                <Link href="/services/custom-website-development" className="hover:text-[#801CFF]">
                  Custom Website Development
                </Link>
              </li>
              <li>
                <Link href="/services/full-stack-web-application-development" className="hover:text-[#801CFF]">
                  Full-Stack Web Applications
                </Link>
              </li>
              <li>
                <Link href="/services/saas-application-development" className="hover:text-[#801CFF]">
                  SaaS Application Development
                </Link>
              </li>
              <li>
                <Link href="/services/dashboard-and-admin-panel-development" className="hover:text-[#801CFF]">
                  Admin Panels & Dashboards
                </Link>
              </li>
              <li>
                <Link href="/services/api-development-and-integration" className="hover:text-[#801CFF]">
                  API & Backend Engineering
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-4 font-mono text-xs uppercase tracking-widest text-zinc-500">
              Engineering Dispatches
            </h3>
            <p className="mb-3 text-xs text-zinc-400">
              Occasional architecture notes, case studies, and availability updates. Unsubscribe
              anytime.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                aria-label="Email address for newsletter"
                className="w-full rounded-lg border border-[#262626] bg-[#151515] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#801CFF] focus:outline-none"
              />
              <label className="flex items-start gap-2 text-xs text-zinc-400">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  required
                  className="mt-0.5 accent-[#801CFF]"
                />
                <span>I consent to receive occasional technical updates.</span>
              </label>
              <button
                type="submit"
                disabled={subStatus === "loading"}
                className="w-full rounded-lg bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#080808] transition hover:bg-[#801CFF] hover:text-white disabled:opacity-60"
              >
                {subStatus === "loading" ? "Subscribing..." : "Subscribe"}
              </button>
              {subMessage ? (
                <p
                  className={`flex items-center gap-1.5 text-xs ${
                    subStatus === "done" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {subStatus === "done" ? <CheckCircle2 className="h-3.5 w-3.5" /> : null}
                  {subMessage}
                </p>
              ) : null}
            </form>
          </div>
        </div>

        {/* Bottom Legal & Back to Top */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#262626] pt-8 text-xs text-zinc-500 sm:flex-row">
          <div>
            © {new Date().getFullYear()} AFNAN ALAM ANAN. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms & Conditions
            </Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] px-3 py-1.5 text-zinc-300 transition hover:border-[#801CFF] hover:text-white"
            >
              Top <ArrowUp className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
