"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Download, Send } from "lucide-react";
import { apiRequest } from "@/lib/api-client";
import { formatDateShort, formatMinorMoney } from "@/lib/utils";

interface ClientDashboardPayload {
  summary: {
    activeProjectsCount: number;
    totalProjectsCount: number;
    pendingApprovalsCount: number;
    unpaidBalanceMinor: number;
    unreadNotifications: number;
  };
  projects: Array<{ _id: string; title: string; status: string; progress: number; deadline?: string }>;
  milestones: Array<{ _id: string; title: string; status: string; dueDate?: string }>;
  invoices: Array<{ _id: string; invoiceNumber: string; currency: string; totalMinor: number; balanceMinor: number; status: string }>;
  quotations: Array<{ _id: string; quotationNumber: string; projectTitle: string; currency: string; totalMinor: number; status: string }>;
}

export default function ClientPortalDashboardPage() {
  const qc = useQueryClient();
  const [messageBody, setMessageBody] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["client-dashboard"],
    queryFn: () => apiRequest<ClientDashboardPayload>("/client/dashboard").then((r) => r.data),
  });

  const { data: messages = [] } = useQuery({
    queryKey: ["client-messages"],
    queryFn: () =>
      apiRequest<Array<{ _id: string; senderName: string; senderRole: string; body: string; createdAt: string }>>(
        "/client/messages"
      ).then((r) => r.data),
  });

  const approveMilestone = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/client/milestones/${id}/approve`, { method: "POST", body: JSON.stringify({}) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client-dashboard"] }),
  });

  const respondQuote = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "reject" }) =>
      apiRequest(`/client/quotations/${id}/respond`, { method: "POST", body: JSON.stringify({ action }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["client-dashboard"] }),
  });

  const sendMessage = useMutation({
    mutationFn: () =>
      apiRequest("/client/messages", {
        method: "POST",
        body: JSON.stringify({ body: messageBody }),
      }),
    onSuccess: () => {
      setMessageBody("");
      qc.invalidateQueries({ queryKey: ["client-messages"] });
    },
  });

  if (isLoading || !data) {
    return <div className="font-mono text-xs text-zinc-400">Loading your workspace...</div>;
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold">Client Dashboard</h1>
        <p className="text-xs text-zinc-400">
          Scoped exclusively to your projects, milestones, proposals, invoices, and private messages.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
          <div className="font-mono text-[11px] uppercase text-zinc-400">Active Projects</div>
          <div className="mt-2 font-display text-3xl font-bold">{data.summary.activeProjectsCount}</div>
        </div>
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
          <div className="font-mono text-[11px] uppercase text-zinc-400">Pending Approvals</div>
          <div className="mt-2 font-display text-3xl font-bold text-[#801CFF]">
            {data.summary.pendingApprovalsCount}
          </div>
        </div>
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
          <div className="font-mono text-[11px] uppercase text-zinc-400">Invoices</div>
          <div className="mt-2 font-display text-3xl font-bold">{data.invoices.length}</div>
        </div>
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
          <div className="font-mono text-[11px] uppercase text-zinc-400">Proposals</div>
          <div className="mt-2 font-display text-3xl font-bold">{data.quotations.length}</div>
        </div>
      </div>

      {/* Projects & Milestones */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
          <h2 className="font-display text-lg font-bold">Your Projects</h2>
          <div className="mt-4 space-y-3">
            {data.projects.map((p) => (
              <div key={p._id} className="rounded-xl border border-[#262626] bg-[#080808] p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{p.title}</span>
                  <span className="font-mono text-xs uppercase text-[#801CFF]">{p.status}</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
                  <div className="h-full bg-[#801CFF]" style={{ width: `${p.progress}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] text-zinc-400">
                  <span>Progress: {p.progress}%</span>
                  <span>Target: {formatDateShort(p.deadline)}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
          <h2 className="font-display text-lg font-bold">Milestones & Approvals</h2>
          <div className="mt-4 space-y-3">
            {data.milestones.map((m) => (
              <div key={m._id} className="flex items-center justify-between rounded-xl border border-[#262626] bg-[#080808] p-4 text-xs">
                <div>
                  <div className="font-semibold text-white">{m.title}</div>
                  <div className="text-zinc-400">Status: {m.status.replaceAll("_", " ")}</div>
                </div>
                {m.status === "awaiting_approval" ? (
                  <button
                    type="button"
                    onClick={() => approveMilestone.mutate(m._id)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#801CFF] px-3.5 py-1.5 font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Invoices & Proposals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
          <h2 className="font-display text-lg font-bold">Invoices</h2>
          <div className="mt-4 space-y-3 text-xs">
            {data.invoices.map((inv) => (
              <div key={inv._id} className="flex items-center justify-between rounded-xl border border-[#262626] bg-[#080808] p-4">
                <div>
                  <div className="font-mono font-semibold text-[#801CFF]">{inv.invoiceNumber}</div>
                  <div className="text-zinc-400">
                    {formatMinorMoney(inv.totalMinor, inv.currency)} • {inv.status}
                  </div>
                </div>
                <a
                  href={`/api/invoices/${inv._id}/pdf`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#262626] px-3 py-1.5 hover:border-[#801CFF]"
                >
                  <Download className="h-3.5 w-3.5" /> PDF
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
          <h2 className="font-display text-lg font-bold">Proposals / Quotations</h2>
          <div className="mt-4 space-y-3 text-xs">
            {data.quotations.map((q) => (
              <div key={q._id} className="rounded-xl border border-[#262626] bg-[#080808] p-4">
                <div className="flex justify-between">
                  <span className="font-semibold">{q.projectTitle}</span>
                  <span className="font-mono text-[#801CFF]">{formatMinorMoney(q.totalMinor, q.currency)}</span>
                </div>
                {q.status === "sent" ? (
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => respondQuote.mutate({ id: q._id, action: "accept" })}
                      className="rounded-full bg-[#801CFF] px-3.5 py-1 font-semibold text-white"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => respondQuote.mutate({ id: q._id, action: "reject" })}
                      className="rounded-full border border-[#262626] px-3.5 py-1 text-zinc-300"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <div className="mt-1 uppercase text-zinc-400">Status: {q.status}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Private Messaging */}
      <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
        <h2 className="font-display text-lg font-bold">Direct Project Messages</h2>
        <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto">
          {messages.map((m) => (
            <div key={m._id} className="rounded-xl border border-[#262626] bg-[#080808] p-3 text-xs">
              <div className="flex justify-between text-zinc-400">
                <strong className="text-white">{m.senderName}</strong>
                <span>{formatDateShort(m.createdAt)}</span>
              </div>
              <p className="mt-1 text-zinc-300">{m.body}</p>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (messageBody.trim()) sendMessage.mutate();
          }}
          className="mt-4 flex gap-2"
        >
          <input
            value={messageBody}
            onChange={(e) => setMessageBody(e.target.value)}
            placeholder="Write a message to Afnan..."
            className="flex-1 rounded-xl border border-[#262626] bg-[#080808] px-4 py-2.5 text-xs"
          />
          <button
            type="submit"
            disabled={sendMessage.isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#801CFF] px-4 py-2.5 text-xs font-semibold text-white"
          >
            <Send className="h-3.5 w-3.5" /> Send
          </button>
        </form>
      </section>
    </div>
  );
}
