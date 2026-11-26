"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

interface MeetingItem {
  _id: string;
  meetingTypeName: string;
  name: string;
  email: string;
  startAt: string;
  timezone: string;
  status: string;
}

export default function AdminMeetingsPage() {
  const qc = useQueryClient();
  const { data: meetings = [] } = useQuery({
    queryKey: ["admin-meetings"],
    queryFn: () => apiRequest<MeetingItem[]>("/meetings").then((r) => r.data),
  });

  const confirm = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/meetings/${id}`, { method: "PATCH", body: JSON.stringify({ action: "confirm" }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-meetings"] }),
  });

  const cancel = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/meetings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "cancel", reason: "Cancelled by administrator" }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-meetings"] }),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Meetings & Bookings</h1>
        <p className="text-xs text-zinc-400">
          Confirm or cancel bookings (cancelling atomically frees the reserved slot buckets).
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#262626] bg-[#151515]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#262626] font-mono uppercase text-zinc-400">
            <tr>
              <th className="px-4 py-3">Session</th>
              <th className="px-4 py-3">Attendee</th>
              <th className="px-4 py-3">Scheduled (Local)</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#262626]">
            {meetings.map((m) => (
              <tr key={m._id}>
                <td className="px-4 py-3 font-semibold">{m.meetingTypeName}</td>
                <td className="px-4 py-3">
                  <div>{m.name}</div>
                  <div className="text-zinc-400">{m.email}</div>
                </td>
                <td className="px-4 py-3">
                  {new Date(m.startAt).toLocaleString()} ({m.timezone})
                </td>
                <td className="px-4 py-3 uppercase text-[#801CFF]">{m.status}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  {m.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => confirm.mutate(m._id)}
                      className="rounded-full bg-[#801CFF] px-3 py-1 font-semibold text-white"
                    >
                      Confirm
                    </button>
                  ) : null}
                  {m.status !== "cancelled" ? (
                    <button
                      type="button"
                      onClick={() => cancel.mutate(m._id)}
                      className="rounded-full border border-rose-500/40 px-3 py-1 text-rose-400"
                    >
                      Cancel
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
