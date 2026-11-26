"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface SharedInvoice {
  invoiceNumber: string;
  status: string;
  currency: string;
  issueDate: string;
  dueDate: string;
  businessSnapshot: { name: string; email: string; address?: string };
  clientSnapshot: { name: string; company?: string; email: string };
  items: Array<{ description: string; quantity: number; unitPriceMinor: number; lineTotalMinor: number }>;
  subtotalMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
  amountPaidMinor: number;
  balanceMinor: number;
  paymentInstructions?: string;
  notes?: string;
}

export default function SharedInvoicePage() {
  const { token } = useParams<{ token: string }>();
  const [invoice, setInvoice] = useState<SharedInvoice | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<SharedInvoice>(`/shared/invoice/${token}`)
      .then((res) => setInvoice(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Invoice link invalid or expired."));
  }, [token]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Invoice Unavailable</h1>
          <p className="mt-2 text-sm text-zinc-400">{error}</p>
        </div>
      </main>
    );
  }

  if (!invoice) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        Loading invoice...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080808] px-4 py-14 text-white">
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#262626] bg-[#151515] p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#262626] pb-6">
          <div>
            <div className="font-display text-xl font-bold">{invoice.businessSnapshot.name}</div>
            <div className="text-xs text-zinc-400">{invoice.businessSnapshot.email}</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-lg font-bold text-[#801CFF]">{invoice.invoiceNumber}</div>
            <div className="text-xs uppercase text-zinc-400">Status: {invoice.status}</div>
            <button
              type="button"
              onClick={() => window.print()}
              className="mt-2 rounded-full border border-[#262626] px-4 py-1.5 text-xs hover:border-[#801CFF]"
            >
              Print / Save PDF
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <div className="font-mono text-xs text-zinc-500">BILLED TO</div>
            <div className="font-semibold">{invoice.clientSnapshot.name}</div>
            <div className="text-zinc-400">{invoice.clientSnapshot.company}</div>
            <div className="text-zinc-400">{invoice.clientSnapshot.email}</div>
          </div>
          <div className="sm:text-right">
            <div>Issue Date: {formatDateShort(invoice.issueDate)}</div>
            <div>Due Date: {formatDateShort(invoice.dueDate)}</div>
          </div>
        </div>

        <table className="mt-8 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#262626] font-mono text-xs text-zinc-400">
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item, i) => (
              <tr key={i} className="border-b border-[#262626]/60">
                <td className="py-3">{item.description}</td>
                <td className="py-3 text-right">{item.quantity}</td>
                <td className="py-3 text-right">{formatMinorMoney(item.unitPriceMinor, invoice.currency)}</td>
                <td className="py-3 text-right font-semibold">{formatMinorMoney(item.lineTotalMinor, invoice.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-6 max-w-xs space-y-2 text-sm">
          <div className="flex justify-between text-zinc-400">
            <span>Subtotal</span>
            <span>{formatMinorMoney(invoice.subtotalMinor, invoice.currency)}</span>
          </div>
          <div className="flex justify-between font-bold text-white">
            <span>Total</span>
            <span className="text-[#801CFF]">{formatMinorMoney(invoice.totalMinor, invoice.currency)}</span>
          </div>
          <div className="flex justify-between text-zinc-300">
            <span>Balance Due</span>
            <span>{formatMinorMoney(invoice.balanceMinor, invoice.currency)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
