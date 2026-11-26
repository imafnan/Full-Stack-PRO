"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Menu, Moon, Sun, User, X } from "lucide-react";
import { publicNavLinks } from "@/config/site.config";
import { useUiStore } from "@/stores/ui.store";
import { MagneticButton } from "@/components/animations/SmoothScroll";

export function Header() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { mobileMenuOpen, setMobileMenuOpen } = useUiStore();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname, setMobileMenuOpen]);

  const isDark = mounted ? resolvedTheme === "dark" : true;

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-[var(--border)] bg-[var(--bg)]/85 py-3 backdrop-blur-md"
            : "bg-transparent py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Official Brand Logo */}
          <Link href="/" className="group flex items-center gap-3" aria-label="AFNAN ALAM ANAN Home">
            <img
              src={isDark ? "/brand/logo-dark.svg" : "/brand/logo-light.svg"}
              alt="AFNAN ALAM ANAN Logo"
              className="h-10 w-auto transition-transform duration-300 group-hover:scale-[1.03]"
            />
          </Link>

          {/* Desktop Floating Nav */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/80 px-2 py-1.5 backdrop-blur-md lg:flex"
          >
            {publicNavLinks.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition ${
                    active
                      ? "bg-[#801CFF] text-white"
                      : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[11px] font-mono xl:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="text-[var(--fg-muted)]">AVAILABLE</span>
            </div>

            <button
              type="button"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg)] transition hover:border-[#801CFF]"
            >
              {mounted ? (isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />) : <Sun className="h-4 w-4" />}
            </button>

            <Link
              href="/login"
              className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-2 text-xs font-medium transition hover:border-[#801CFF] sm:inline-flex"
            >
              <User className="h-3.5 w-3.5" />
              Portal
            </Link>

            <MagneticButton className="hidden md:inline-block">
              <Link
                href="/book-meeting"
                data-cursor="book-meeting"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#801CFF] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6d15de]"
              >
                <Calendar className="h-3.5 w-3.5" />
                Book Meeting
              </Link>
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Cinematic Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#080808] px-6 pb-10 pt-28 text-white lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <nav className="flex flex-col gap-3">
              {publicNavLinks.map((item, idx) => (
                <motion.div
                  key={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04 }}
                >
                  <Link
                    href={item.href}
                    className="block font-display text-3xl font-bold tracking-tight transition hover:text-[#801CFF]"
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="flex flex-col gap-3 border-t border-[#262626] pt-6">
              <Link
                href="/start-project"
                className="rounded-lg bg-[#801CFF] py-3 text-center text-sm font-semibold text-white"
              >
                Start a Project
              </Link>
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/book-meeting"
                  className="rounded-lg border border-[#262626] py-2.5 text-center text-sm font-medium"
                >
                  Book Meeting
                </Link>
                <Link
                  href="/login"
                  className="rounded-lg border border-[#262626] py-2.5 text-center text-sm font-medium"
                >
                  Client Portal
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
