import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactVisualCard } from "@/components/forms/ContactVisualCard";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Afnan Alam Anan for software engineering roles, web applications, or consulting.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        DIRECT CHANNEL
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Let&apos;s Discuss Your Project
      </h1>
      <p className="mt-4 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
        Send a message directly to the backend inbox. Every submission is validated, stored
        securely, and triggers immediate admin notification.
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 lg:col-span-7">
          <ContactForm />
        </div>
        <div className="lg:col-span-5">
          <ContactVisualCard />
        </div>
      </div>
    </div>
  );
}
