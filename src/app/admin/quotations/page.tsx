"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface QuotationItem {
  _id: string;
  quotationNumber: string;
  projectTitle: string;
  clientSnapshot: { name: string };
  currency: string;
  totalMinor: number;
  status: string;
  validUntil: string;
}

export default function AdminQuotationsPage() {
  const qc = useQueryClient();
  const { data: quotations = [] } = useQuery({
    queryKey: ["admin-quotations"],
    queryFn: () => apiRequest<QuotationItem[]>("/quotations").then((r) => r.data),
  });

  const sendQuote = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/quotations/${id}`, { method: "POST", body: JSON.stringify({ action: "send" }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-quotations"] }),
  });

  const convertQuote = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/quotations/${id}`, { method: "POST", body: JSON.stringify({ action: "convert" }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-quotations"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Quotations & Proposals</h1>
        <p className="text-xs text-zinc-400">
          Issue formal proposals, export PDFs, and convert accepted quotations directly into Projects & Draft Invoices.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Proposal</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {quotations.map((q) => (
              <tr key={q._id}>
                <td className="px-4 py-3 font-mono text-[#801CFF]">{q.quotationNumber}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold">{q.projectTitle}</div>
                  <div className="text-zinc-400">{q.clientSnapshot.name}</div>
                </td>
                <td className="px-4 py-3">{formatMinorMoney(q.totalMinor, q.currency)}</td>
                <td className="px-4 py-3 uppercase">{q.status}</td>
                <td className="px-4 py-3">{formatDateShort(q.validUntil)}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <a
                    href={`/api/quotations/${q._id}?format=pdf`}
                    className="rounded-full border border-[#262626] px-3 py-1"
                  >
                    PDF
                  </a>
                  {q.status === "draft" ? (
                    <button
                      type="button"
                      onClick={() => sendQuote.mutate(q._id)}
                      className="rounded-full bg-[#801CFF] px-3 py-1 font-semibold text-white"
                    >
                      Send
                    </button>
                  ) : null}
                  {q.status === "accepted" ? (
                    <button
                      type="button"
                      onClick={() => convertQuote.mutate(q._id)}
                      className="rounded-full bg-emerald-600 px-3 py-1 font-semibold text-white"
                    >
                      Convert to Project + Invoice
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
