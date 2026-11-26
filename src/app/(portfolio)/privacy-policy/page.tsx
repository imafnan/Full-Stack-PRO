import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-24 pt-36 text-sm leading-relaxed text-[var(--fg-muted)] sm:px-6">
      <h1 className="font-display text-4xl font-bold text-[var(--fg)]">Privacy Policy</h1>
      <p>
        AFNAN ALAM ANAN collects only the information you explicitly submit through contact forms,
        project inquiries, meeting bookings, newsletter opt-ins, and authenticated client portal
        sessions.
      </p>
      <p>
        Website analytics are aggregated without invasive cross-site tracking or browser
        fingerprinting. Private client documents are isolated in private Cloudflare R2 storage and
        accessed exclusively via short-lived authenticated presigned URLs.
      </p>
      <p>
        You may request deletion or export of your inquiry data or unsubscribe from newsletter
        emails at any time.
      </p>
    </div>
  );
}
