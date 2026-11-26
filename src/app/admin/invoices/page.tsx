"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Plus, Send, Trash2 } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface ClientItem {
  _id: string;
  name: string;
  company?: string;
}

interface InvoiceItem {
  _id: string;
  invoiceNumber: string;
  clientSnapshot: { name: string; email: string };
  currency: string;
  totalMinor: number;
  amountPaidMinor: number;
  balanceMinor: number;
  status: string;
  dueDate: string;
}

export default function AdminInvoicesPage() {
  const qc = useQueryClient();
  const [clientId, setClientId] = useState("");
  const [currency, setCurrency] = useState("BDT");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10));
  const [taxPercent, setTaxPercent] = useState(0);
  const [items, setItems] = useState([{ description: "Full-Stack Engineering Milestone", quantity: 1, unitPriceMajor: 1000 }]);
  const [feedback, setFeedback] = useState("");

  const { data: clients = [] } = useQuery({
    queryKey: ["admin-clients"],
    queryFn: () => apiRequest<ClientItem[]>("/clients").then((r) => r.data),
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["admin-invoices"],
    queryFn: () => apiRequest<InvoiceItem[]>("/invoices").then((r) => r.data),
  });

  const createInvoice = useMutation({
    mutationFn: () =>
      apiRequest("/invoices", {
        method: "POST",
        body: JSON.stringify({
          clientId,
          currency,
          issueDate: new Date().toISOString().slice(0, 10),
          dueDate,
          items: items.map((it) => ({
            description: it.description,
            quantity: Number(it.quantity),
            unitPriceMinor: Math.round(Number(it.unitPriceMajor) * 100),
          })),
          discountMinor: 0,
          taxRateBps: Math.round(Number(taxPercent) * 100),
        }),
      }),
    onSuccess: () => {
      setFeedback("Invoice created with server-verified minor-unit totals.");
      qc.invalidateQueries({ queryKey: ["admin-invoices"] });
    },
  });

  const sendInvoice = useMutation({
    mutationFn: (id: string) => apiRequest<{ shareUrl: string }>(`/invoices/${id}/send`, { method: "POST" }),
    onSuccess: (res) => {
      setFeedback(`Invoice issued. Share URL: ${res.data.shareUrl}`);
      qc.invalidateQueries({ queryKey: ["admin-invoices"] });
    },
  });

  const recordFullPayment = useMutation({
    mutationFn: ({ id, amountMinor }: { id: string; amountMinor: number }) =>
      apiRequest(`/invoices/${id}/payments`, {
        method: "POST",
        body: JSON.stringify({ amountMinor, method: "bank_transfer", notes: "Recorded via Admin Dashboard" }),
      }),
    onSuccess: () => {
      setFeedback("Manual payment recorded.");
      qc.invalidateQueries({ queryKey: ["admin-invoices"] });
    },
  });

  const previewSubtotal = items.reduce((s, i) => s + i.quantity * i.unitPriceMajor * 100, 0);
  const previewTotal = previewSubtotal + Math.round((previewSubtotal * taxPercent) / 100);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Invoice Generator & Billing</h1>
        <p className="text-xs text-zinc-400">
          Server-validated integer minor-unit calculations, immutable snapshots, PDF export, and manual payment recording.
        </p>
      </div>

      {feedback ? (
        <div className="rounded-xl border border-[#801CFF]/40 bg-[#801CFF]/15 px-4 py-3 text-xs text-purple-200">
          {feedback}
        </div>
      ) : null}

      {/* Dynamic Invoice Builder */}
      <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
        <h2 className="font-display text-lg font-bold">Create New Invoice</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          >
            <option value="">Select Client...</option>
            {clients.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} {c.company ? `(${c.company})` : ""}
              </option>
            ))}
          </select>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          >
            <option value="BDT">BDT</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
          <input
            type="number"
            min={0}
            max={100}
            value={taxPercent}
            onChange={(e) => setTaxPercent(Number(e.target.value))}
            placeholder="Tax %"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>

        <div className="mt-4 space-y-2.5">
          {items.map((item, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-12">
              <input
                value={item.description}
                onChange={(e) =>
                  setItems(items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))
                }
                placeholder="Line item description"
                className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2 text-xs sm:col-span-6"
              />
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) =>
                  setItems(items.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))
                }
                className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="number"
                min={0}
                value={item.unitPriceMajor}
                onChange={(e) =>
                  setItems(items.map((it, i) => (i === idx ? { ...it, unitPriceMajor: Number(e.target.value) } : it)))
                }
                className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2 text-xs sm:col-span-3"
              />
              <button
                type="button"
                onClick={() => items.length > 1 && setItems(items.filter((_, i) => i !== idx))}
                className="flex items-center justify-center rounded-xl border border-[#262626] text-zinc-400 hover:text-rose-400 sm:col-span-1"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#262626] pt-4">
          <button
            type="button"
            onClick={() => setItems([...items, { description: "", quantity: 1, unitPriceMajor: 0 }])}
            className="inline-flex items-center gap-1.5 text-xs text-[#801CFF] hover:underline"
          >
            <Plus className="h-3.5 w-3.5" /> Add Line Item
          </button>
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm font-bold">
              Preview Total: {formatMinorMoney(previewTotal, currency)}
            </span>
            <button
              type="button"
              disabled={!clientId || createInvoice.isPending}
              onClick={() => createInvoice.mutate()}
              className="rounded-full bg-[#801CFF] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Generate Draft Invoice
            </button>
          </div>
        </div>
      </section>

      {/* Invoices Ledger */}
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Total / Balance</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {invoices.map((inv) => (
              <tr key={inv._id}>
                <td className="px-4 py-3 font-mono font-semibold text-[#801CFF]">{inv.invoiceNumber}</td>
                <td className="px-4 py-3">{inv.clientSnapshot.name}</td>
                <td className="px-4 py-3">
                  <div>{formatMinorMoney(inv.totalMinor, inv.currency)}</div>
                  <div className="text-zinc-400">Bal: {formatMinorMoney(inv.balanceMinor, inv.currency)}</div>
                </td>
                <td className="px-4 py-3 uppercase">{inv.status.replaceAll("_", " ")}</td>
                <td className="px-4 py-3">{formatDateShort(inv.dueDate)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-2">
                    <a
                      href={`/api/invoices/${inv._id}/pdf`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#262626] px-3 py-1 hover:border-[#801CFF]"
                    >
                      <Download className="h-3 w-3" /> PDF
                    </a>
                    {inv.status === "draft" ? (
                      <button
                        type="button"
                        onClick={() => sendInvoice.mutate(inv._id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#801CFF] px-3 py-1 font-semibold text-white"
                      >
                        <Send className="h-3 w-3" /> Send
                      </button>
                    ) : null}
                    {inv.balanceMinor > 0 && inv.status !== "cancelled" ? (
                      <button
                        type="button"
                        onClick={() =>
                          recordFullPayment.mutate({ id: inv._id, amountMinor: inv.balanceMinor })
                        }
                        className="rounded-full border border-emerald-500/40 px-3 py-1 text-emerald-400 hover:bg-emerald-500/10"
                      >
                        Mark Paid
                      </button>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
