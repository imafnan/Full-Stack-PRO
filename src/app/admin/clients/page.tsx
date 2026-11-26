"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MailPlus } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

interface ClientItem {
  _id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  country?: string;
  status: string;
}

export default function AdminClientsPage() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [inviteMessage, setInviteMessage] = useState("");

  const { data: clients = [] } = useQuery({
    queryKey: ["admin-clients"],
    queryFn: () => apiRequest<ClientItem[]>("/clients").then((r) => r.data),
  });

  const createClient = useMutation({
    mutationFn: () =>
      apiRequest("/clients", {
        method: "POST",
        body: JSON.stringify({ name, company, email, country }),
      }),
    onSuccess: () => {
      setName("");
      setCompany("");
      setEmail("");
      setCountry("");
      qc.invalidateQueries({ queryKey: ["admin-clients"] });
    },
  });

  const inviteClient = useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ inviteUrl: string }>(`/clients/${id}/invite`, { method: "POST" }),
    onSuccess: (res) => {
      setInviteMessage(`Client Portal invitation generated: ${res.data.inviteUrl}`);
    },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Clients CRM</h1>
        <p className="text-xs text-zinc-400">
          Manage active clients and send secure invitation links to onboard them into the Client Portal.
        </p>
      </div>

      {inviteMessage ? (
        <div className="rounded-xl border border-[#801CFF]/40 bg-[#801CFF]/15 p-4 font-mono text-xs text-purple-200 break-all">
          {inviteMessage}
        </div>
      ) : null}

      <section className="rounded-2xl border border-[#262626] bg-[#151515] p-6">
        <h2 className="font-display text-lg font-bold">Add Client</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name *"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Company"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email *"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
          <input
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Country"
            className="rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <button
          type="button"
          disabled={!name || !email || createClient.isPending}
          onClick={() => createClient.mutate()}
          className="mt-4 rounded-full bg-[#801CFF] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          Create Client Record
        </button>
      </section>

      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3 text-right">Client Portal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {clients.map((c) => (
              <tr key={c._id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{c.name}</div>
                  <div className="text-zinc-400">{c.email}</div>
                </td>
                <td className="px-4 py-3">{c.company || "—"}</td>
                <td className="px-4 py-3">{c.country || "—"}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => inviteClient.mutate(c._id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#801CFF] px-3.5 py-1.5 text-xs font-semibold text-[#801CFF] hover:bg-[#801CFF] hover:text-white"
                  >
                    <MailPlus className="h-3.5 w-3.5" /> Invite to Portal
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
