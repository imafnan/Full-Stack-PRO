"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRightCircle } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

interface LeadItem {
  _id: string;
  referenceNumber: string;
  name: string;
  email: string;
  company?: string;
  projectType?: string;
  budgetRange?: string;
  currency: string;
  status: string;
  createdAt: string;
}

const LEAD_STATUSES = [
  "new_inquiry",
  "contacted",
  "meeting_scheduled",
  "proposal_sent",
  "negotiation",
  "accepted",
  "rejected",
  "converted",
];

export default function AdminLeadsPage() {
  const qc = useQueryClient();
  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["admin-leads"],
    queryFn: () => apiRequest<LeadItem[]>("/leads").then((r) => r.data),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/leads/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-leads"] }),
  });

  const convertLead = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/leads/${id}`, { method: "POST", body: JSON.stringify({}) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-leads"] });
      qc.invalidateQueries({ queryKey: ["admin-clients"] });
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">CRM Leads Pipeline</h1>
        <p className="text-xs text-zinc-400">
          Manage Start-a-Project inquiries, update pipeline stages, and convert leads atomically into Clients & Projects.
        </p>
      </div>

      {isLoading ? (
        <p className="text-xs text-zinc-400">Loading leads...</p>
      ) : leads.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#262626] p-8 text-sm text-zinc-400">
          No project inquiries yet. Submissions from <code>/start-project</code> appear here automatically.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Project / Budget</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {leads.map((lead) => (
                <tr key={lead._id}>
                  <td className="px-4 py-3 font-mono text-[#801CFF]">{lead.referenceNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-white">{lead.name}</div>
                    <div className="text-zinc-400">{lead.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div>{lead.projectType || "Custom"}</div>
                    <div className="text-zinc-400">
                      {lead.currency} {lead.budgetRange || "TBD"}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={lead.status}
                      onChange={(e) => updateStatus.mutate({ id: lead._id, status: e.target.value })}
                      className="rounded-lg border border-[#262626] bg-[#080808] px-2.5 py-1.5 text-xs"
                    >
                      {LEAD_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {lead.status !== "converted" ? (
                      <button
                        type="button"
                        onClick={() => convertLead.mutate(lead._id)}
                        disabled={convertLead.isPending}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#801CFF] px-3.5 py-1.5 font-semibold text-white hover:bg-[#6e15e0]"
                      >
                        <ArrowRightCircle className="h-3.5 w-3.5" /> Convert to Client
                      </button>
                    ) : (
                      <span className="font-mono text-emerald-400">CONVERTED</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
