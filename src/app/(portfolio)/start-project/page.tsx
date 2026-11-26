import type { Metadata } from "next";
import { ProjectInquiryWizard } from "@/components/forms/ProjectInquiryWizard";

export const metadata: Metadata = {
  title: "Start a Project",
  description: "Submit a structured 6-step software project inquiry to receive a technical scope and quotation.",
};

export default function StartProjectPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        PROJECT INQUIRY WIZARD
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">Start a Project</h1>
      <p className="mt-4 text-sm text-[var(--fg-muted)] sm:text-base">
        Walk through six concise steps. Your draft is saved locally as you type and submitted
        directly into the CRM pipeline with a unique reference number.
      </p>
      <div className="mt-10">
        <ProjectInquiryWizard />
      </div>
    </div>
  );
}
