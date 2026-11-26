"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface SharedQuotation {
  quotationNumber: string;
  projectTitle: string;
  projectScope: string;
  deliverables: string[];
  timeline: string;
  currency: string;
  totalMinor: number;
  status: string;
  validUntil: string;
}

export default function SharedQuotationPage() {
  const { token } = useParams<{ token: string }>();
  const [quote, setQuote] = useState<SharedQuotation | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<SharedQuotation>(`/shared/quotation/${token}`)
      .then((res) => setQuote(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Proposal link invalid or expired."));
  }, [token]);

  async function respond(action: "accept" | "reject") {
    try {
      const res = await apiRequest<{ status: string }>(`/shared/quotation/${token}`, {
        method: "POST",
        body: JSON.stringify({ action }),
      });
      setQuote((prev) => (prev ? { ...prev, status: res.data.status } : prev));
      setMessage(action === "accept" ? "Proposal accepted. Thank you!" : "Proposal declined.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed.");
    }
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-8">{error}</div>
      </main>
    );
  }
  if (!quote) {
    return <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">Loading proposal...</main>;
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-14 text-white">
      <div className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-[#262626] bg-[#151515] p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#262626] pb-5">
          <div>
            <div className="font-mono text-xs text-[#801CFF]">{quote.quotationNumber}</div>
            <h1 className="mt-1 font-display text-3xl font-bold">{quote.projectTitle}</h1>
          </div>
          <div className="text-right">
            <div className="font-display text-2xl font-bold">{formatMinorMoney(quote.totalMinor, quote.currency)}</div>
            <div className="text-xs uppercase text-zinc-400">Status: {quote.status}</div>
          </div>
        </div>
        <p className="whitespace-pre-line text-sm text-zinc-300">{quote.projectScope}</p>
        <div>
          <h2 className="font-mono text-xs uppercase text-zinc-400">Deliverables</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-300">
            {quote.deliverables.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="text-xs text-zinc-400">
          Timeline: {quote.timeline} • Valid until {formatDateShort(quote.validUntil)}
        </div>
        {message ? <div className="rounded-xl bg-emerald-500/15 p-3 text-sm text-emerald-300">{message}</div> : null}
        {quote.status === "sent" ? (
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => respond("accept")}
              className="rounded-full bg-[#801CFF] px-6 py-2.5 text-sm font-semibold text-white"
            >
              Accept Proposal
            </button>
            <button
              type="button"
              onClick={() => respond("reject")}
              className="rounded-full border border-[#262626] px-6 py-2.5 text-sm font-semibold text-zinc-300"
            >
              Decline
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
