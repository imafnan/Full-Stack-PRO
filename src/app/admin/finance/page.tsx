"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface ExpenseItem {
  _id: string;
  title: string;
  category: string;
  amountMinor: number;
  currency: string;
  date: string;
  paymentMethod: string;
}

export default function AdminFinancePage() {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Cloud & Infrastructure");
  const [amountMajor, setAmountMajor] = useState("0");
  const [currency, setCurrency] = useState("BDT");
  const [paymentMethod, setPaymentMethod] = useState("bank_transfer");

  const { data: expenses = [] } = useQuery({
    queryKey: ["admin-expenses"],
    queryFn: () => apiRequest<ExpenseItem[]>("/expenses").then((r) => r.data),
  });

  const addExpense = useMutation({
    mutationFn: () =>
      apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          amountMinor: Math.round(Number(amountMajor) * 100),
          currency,
          date: new Date().toISOString().slice(0, 10),
          paymentMethod,
        }),
      }),
    onSuccess: () => {
      setTitle("");
      setAmountMajor("0");
      qc.invalidateQueries({ queryKey: ["admin-expenses"] });
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Payments & Expense Ledger</h1>
        <p className="text-xs text-zinc-400">
          Track operational expenses by currency alongside manual invoice payments.
        </p>
      </div>

      <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
        <h2 className="font-display text-lg font-bold">Record Expense</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-5">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Expense title"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs sm:col-span-2"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
          <input
            type="number"
            min={0}
            value={amountMajor}
            onChange={(e) => setAmountMajor(e.target.value)}
            placeholder="Amount"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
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
        </div>
        <div className="mt-3 flex items-center gap-3">
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2 text-xs"
          >
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cash">Cash</option>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="card">Card</option>
          </select>
          <button
            type="button"
            disabled={!title || Number(amountMajor) <= 0 || addExpense.isPending}
            onClick={() => addExpense.mutate()}
            className="rounded-full bg-[#801CFF] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            Add Expense
          </button>
        </div>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {expenses.map((ex) => (
              <tr key={ex._id}>
                <td className="px-4 py-3">{formatDateShort(ex.date)}</td>
                <td className="px-4 py-3 font-semibold">{ex.title}</td>
                <td className="px-4 py-3 text-zinc-400">{ex.category}</td>
                <td className="px-4 py-3 uppercase">{ex.paymentMethod}</td>
                <td className="px-4 py-3 text-right font-mono">
                  {formatMinorMoney(ex.amountMinor, ex.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
