"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contactFormSchema } from "@/validations";
import type { z } from "zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

type ContactValues = z.infer<typeof contactFormSchema>;

export function ContactForm() {
  const [submitted, setSubmitted] = useState<{ id: string; emailStatus?: string } | null>(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { privacyConsent: false },
  });

  async function onSubmit(values: ContactValues) {
    setServerError("");
    try {
      const res = await apiRequest<{ id: string; emailStatus?: { visitor: string } }>(
        "/contact",
        {
          method: "POST",
          body: JSON.stringify(values),
        }
      );
      setSubmitted({ id: res.data.id, emailStatus: res.data.emailStatus?.visitor });
      reset();
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to submit message.");
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
        <h3 className="mt-4 font-display text-2xl font-bold">Message Received</h3>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Thank you for reaching out. Your inquiry has been saved (Ref:{" "}
          <code className="font-mono">{submitted.id}</code>).
          {submitted.emailStatus === "sent"
            ? " A confirmation email has been dispatched."
            : " I will reply directly via email."}
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(null)}
          className="mt-6 rounded-full border border-[var(--border)] px-5 py-2 text-xs font-semibold hover:border-[#801CFF]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {serverError ? (
        <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {serverError}
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Full Name *
          </label>
          <input
            {...register("fullName")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
            placeholder="Your full name"
          />
          {errors.fullName ? (
            <p className="mt-1 text-xs text-rose-400">{errors.fullName.message}</p>
          ) : null}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Email *
          </label>
          <input
            type="email"
            {...register("email")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
            placeholder="you@company.com"
          />
          {errors.email ? <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p> : null}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Phone (Optional)
          </label>
          <input
            {...register("phone")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
            placeholder="+880 ..."
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Company (Optional)
          </label>
          <input
            {...register("company")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
            placeholder="Organization name"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Required Service
          </label>
          <select
            {...register("requiredService")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
          >
            <option value="">Select a service...</option>
            <option value="Custom Website Development">Custom Website Development</option>
            <option value="Full-Stack Web Application">Full-Stack Web Application</option>
            <option value="SaaS Application Development">SaaS Application Development</option>
            <option value="API Development & Integration">API Development & Integration</option>
            <option value="Dashboard & Admin Panel">Dashboard & Admin Panel</option>
            <option value="Hiring / Engineering Role">Hiring / Engineering Role</option>
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
            Estimated Budget
          </label>
          <input
            {...register("estimatedBudget")}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
            placeholder="e.g., $2,000 – $5,000 or BDT 150k"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
          Subject *
        </label>
        <input
          {...register("subject")}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
          placeholder="How can we collaborate?"
        />
        {errors.subject ? <p className="mt-1 text-xs text-rose-400">{errors.subject.message}</p> : null}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
          Message *
        </label>
        <textarea
          rows={5}
          {...register("message")}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm focus:border-[#801CFF] focus:outline-none"
          placeholder="Tell me about your goals, timeline, and technical requirements..."
        />
        {errors.message ? <p className="mt-1 text-xs text-rose-400">{errors.message.message}</p> : null}
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[var(--fg-muted)]">
        <input type="checkbox" {...register("privacyConsent")} className="mt-0.5 accent-[#801CFF]" />
        <span>
          I agree to the Privacy Policy and consent to storing my contact details to respond to this
          inquiry.
        </span>
      </label>
      {errors.privacyConsent ? (
        <p className="text-xs text-rose-400">{errors.privacyConsent.message}</p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#6e15e0] disabled:opacity-60"
      >
        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
