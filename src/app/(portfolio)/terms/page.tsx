import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-24 pt-36 text-sm leading-relaxed text-[var(--fg-muted)] sm:px-6">
      <h1 className="font-display text-4xl font-bold text-[var(--fg)]">Terms & Conditions</h1>
      <p>
        Project engagements, deliverables, milestones, payment schedules, and intellectual property
        transfers are governed by the approved proposal/quotation and signed service agreement for
        each client project.
      </p>
      <p>
        Scheduled consultations may be cancelled or rescheduled using the secure management link
        provided upon confirmation. Invoices issued through this platform preserve immutable
        billing snapshots and payment records.
      </p>
    </div>
  );
}
