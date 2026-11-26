"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import { formatMinorMoney } from "@/lib/utils";

interface ClientProjectItem {
  _id: string;
  title: string;
  clientId?: { name: string; company?: string };
  status: string;
  progress: number;
  budgetMinor: number;
  currency: string;
}

const STATUSES = ["planning", "designing", "development", "testing", "review", "completed", "on_hold"];

export default function AdminClientProjectsPage() {
  const qc = useQueryClient();
  const { data: projects = [] } = useQuery({
    queryKey: ["admin-client-projects"],
    queryFn: () => apiRequest<ClientProjectItem[]>("/client-projects").then((r) => r.data),
  });

  const updateProject = useMutation({
    mutationFn: ({ id, status, progress }: { id: string; status: string; progress: number }) =>
      apiRequest(`/client-projects/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, progress }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-client-projects"] }),
  });

  const toDraft = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/client-projects/${id}`, { method: "POST", body: JSON.stringify({}) }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Internal Client Projects</h1>
        <p className="text-xs text-zinc-400">
          Kept strictly separate from public portfolio case studies. Internal notes are never shown to clients.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <div key={p._id} className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-[#801CFF]">{p.clientId?.name || "Client"}</span>
              <span className="font-mono">{formatMinorMoney(p.budgetMinor || 0, p.currency)}</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold">{p.title}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
              <select
                value={p.status}
                onChange={(e) =>
                  updateProject.mutate({ id: p._id, status: e.target.value, progress: p.progress })
                }
                className="rounded-lg border border-[#262626] bg-[#080808] px-3 py-1.5"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
              <span>Progress: {p.progress}%</span>
              {p.status === "completed" ? (
                <button
                  type="button"
                  onClick={() => toDraft.mutate(p._id)}
                  className="ml-auto rounded-full border border-[#801CFF] px-3 py-1 text-[#801CFF]"
                >
                  Create Draft Case Study
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
