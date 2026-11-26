"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

const DRAFT_KEY = "anan_start_project_draft_v1";

const SERVICES = [
  "Custom Website Development",
  "Full-Stack Web Application Development",
  "Custom Software Development",
  "SaaS Application Development",
  "E-commerce Development",
  "API Development and Integration",
  "Dashboard and Admin Panel Development",
  "UI/UX & 3D Implementation",
];

const STEPS = [
  "Contact Info",
  "Project & Services",
  "Requirements",
  "Budget & Timeline",
  "References",
  "Review & Submit",
];

interface WizardData {
  fullName: string;
  email: string;
  phone: string;
  company: string;
  projectType: string;
  requiredServices: string[];
  requirements: string;
  objectives: string;
  featuresText: string;
  budgetRange: string;
  currency: "BDT" | "USD" | "EUR" | "GBP";
  deadline: string;
  referenceUrlsText: string;
}

const INITIAL: WizardData = {
  fullName: "",
  email: "",
  phone: "",
  company: "",
  projectType: "Full-Stack Web Application",
  requiredServices: [],
  requirements: "",
  objectives: "",
  featuresText: "",
  budgetRange: "$3,000 – $8,000",
  currency: "USD",
  deadline: "",
  referenceUrlsText: "",
};

export function ProjectInquiryWizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ referenceNumber: string } | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) setData((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch {
      // ignore
    }
  }, [data]);

  function toggleService(service: string) {
    setData((prev) => ({
      ...prev,
      requiredServices: prev.requiredServices.includes(service)
        ? prev.requiredServices.filter((s) => s !== service)
        : [...prev.requiredServices, service],
    }));
  }

  function validateStep(): boolean {
    setError("");
    if (step === 0 && (!data.fullName.trim() || !data.email.includes("@"))) {
      setError("Please provide your full name and a valid email address.");
      return false;
    }
    if (step === 1 && data.requiredServices.length === 0) {
      setError("Please select at least one required service.");
      return false;
    }
    if (step === 2 && data.requirements.trim().length < 20) {
      setError("Please describe your project requirements (at least 20 characters).");
      return false;
    }
    return true;
  }

  async function submitInquiry() {
    setSubmitting(true);
    setError("");
    try {
      const referenceUrls = data.referenceUrlsText
        .split("\n")
        .map((u) => u.trim())
        .filter((u) => u.startsWith("http"));
      const features = data.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean);

      const res = await apiRequest<{ referenceNumber: string }>("/inquiries", {
        method: "POST",
        body: JSON.stringify({
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          company: data.company,
          projectType: data.projectType,
          requiredServices: data.requiredServices,
          requirements: data.requirements,
          objectives: data.objectives,
          features,
          budgetRange: data.budgetRange,
          currency: data.currency,
          deadline: data.deadline,
          referenceUrls,
        }),
      });
      localStorage.removeItem(DRAFT_KEY);
      setResult({ referenceNumber: res.data.referenceNumber });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit project inquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h2 className="mt-4 font-display text-3xl font-bold">Project Inquiry Submitted</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Your inquiry has been logged directly into the CRM pipeline.
        </p>
        <div className="mx-auto mt-5 inline-block rounded-xl border border-[#801CFF] bg-[#080808] px-6 py-3 font-mono text-lg font-bold text-white">
          {result.referenceNumber}
        </div>
        <p className="mt-4 text-xs text-[var(--fg-muted)]">
          Save this reference number for future correspondence or scheduling a consultation.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-10">
      {/* Step Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between font-mono text-xs text-[var(--fg-muted)]">
          <span>
            STEP {step + 1} OF {STEPS.length} — {STEPS[step]}
          </span>
          <span>{Math.round(((step + 1) / STEPS.length) * 100)}%</span>
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
          <div
            className="h-full bg-[#801CFF] transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {error ? (
        <div className="mb-5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-400">
          {error}
        </div>
      ) : null}

      {/* Step Content */}
      {step === 0 ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Full Name *</label>
            <input
              value={data.fullName}
              onChange={(e) => setData({ ...data, fullName: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Email *</label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="you@company.com"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Phone</label>
            <input
              value={data.phone}
              onChange={(e) => setData({ ...data, phone: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="+880 / +1 ..."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Company</label>
            <input
              value={data.company}
              onChange={(e) => setData({ ...data, company: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="Company or startup"
            />
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Project Type</label>
            <input
              value={data.projectType}
              onChange={(e) => setData({ ...data, projectType: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold uppercase">
              Required Services * (Select one or more)
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {SERVICES.map((svc) => {
                const selected = data.requiredServices.includes(svc);
                return (
                  <button
                    key={svc}
                    type="button"
                    onClick={() => toggleService(svc)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm transition ${
                      selected
                        ? "border-[#801CFF] bg-[#801CFF]/15 font-semibold"
                        : "border-[var(--border)] bg-[var(--bg)] hover:border-[#801CFF]/60"
                    }`}
                  >
                    {svc}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">
              Detailed Requirements *
            </label>
            <textarea
              rows={5}
              value={data.requirements}
              onChange={(e) => setData({ ...data, requirements: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="Describe the problem you want to solve, target users, and core workflow..."
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">
              Key Features (One per line)
            </label>
            <textarea
              rows={3}
              value={data.featuresText}
              onChange={(e) => setData({ ...data, featuresText: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder={"Role-based admin dashboard\nClient portal\nAutomated PDF invoicing"}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Business Objectives</label>
            <input
              value={data.objectives}
              onChange={(e) => setData({ ...data, objectives: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder="e.g., Launch MVP in 8 weeks, automate client operations..."
            />
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Currency</label>
            <select
              value={data.currency}
              onChange={(e) =>
                setData({ ...data, currency: e.target.value as WizardData["currency"] })
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
            >
              <option value="USD">USD</option>
              <option value="BDT">BDT</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Budget Range</label>
            <input
              value={data.budgetRange}
              onChange={(e) => setData({ ...data, budgetRange: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">Target Deadline</label>
            <input
              type="date"
              value={data.deadline}
              onChange={(e) => setData({ ...data, deadline: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
            />
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase">
              Reference Websites / Inspirations (One valid URL per line)
            </label>
            <textarea
              rows={4}
              value={data.referenceUrlsText}
              onChange={(e) => setData({ ...data, referenceUrlsText: e.target.value })}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm"
              placeholder={"https://example.com\nhttps://linear.app"}
            />
          </div>
          <p className="text-xs text-[var(--fg-muted)]">
            Need to share large specification PDFs? Mention them in your requirements and you will
            receive a secure private Cloudflare R2 upload folder once onboarded.
          </p>
        </div>
      ) : null}

      {step === 5 ? (
        <div className="space-y-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6 text-sm">
          <div className="font-display text-lg font-bold">Review Your Inquiry</div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="text-xs text-[var(--fg-muted)]">Client:</span>{" "}
              <strong>{data.fullName}</strong> ({data.email})
            </div>
            <div>
              <span className="text-xs text-[var(--fg-muted)]">Company:</span>{" "}
              {data.company || "—"}
            </div>
            <div>
              <span className="text-xs text-[var(--fg-muted)]">Project Type:</span>{" "}
              {data.projectType}
            </div>
            <div>
              <span className="text-xs text-[var(--fg-muted)]">Budget:</span> {data.currency}{" "}
              {data.budgetRange}
            </div>
          </div>
          <div>
            <span className="text-xs text-[var(--fg-muted)]">Selected Services:</span>{" "}
            {data.requiredServices.join(", ")}
          </div>
          <div>
            <span className="text-xs text-[var(--fg-muted)]">Requirements:</span>
            <p className="mt-1 whitespace-pre-wrap text-[var(--fg-muted)]">{data.requirements}</p>
          </div>
        </div>
      ) : null}

      {/* Navigation Buttons */}
      <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
        <button
          type="button"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-xs font-semibold disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              if (validateStep()) setStep((s) => s + 1);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#6e15e0]"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={submitInquiry}
            className="inline-flex items-center gap-2 rounded-full bg-[#801CFF] px-7 py-3 text-sm font-semibold text-white hover:bg-[#6e15e0] disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {submitting ? "Submitting..." : "Submit Project Inquiry"}
          </button>
        )}
      </div>
    </div>
  );
}
