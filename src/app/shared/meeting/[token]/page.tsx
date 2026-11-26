"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

interface SharedMeeting {
  meetingTypeName: string;
  name: string;
  startAt: string;
  timezone: string;
  status: string;
  meetingUrl?: string;
}

export default function SharedMeetingPage() {
  const { token } = useParams<{ token: string }>();
  const [meeting, setMeeting] = useState<SharedMeeting | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest<SharedMeeting>(`/shared/meeting/${token}`)
      .then((res) => setMeeting(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Meeting link invalid or expired."));
  }, [token]);

  async function cancelMeeting() {
    try {
      await apiRequest(`/shared/meeting/${token}`, {
        method: "POST",
        body: JSON.stringify({ action: "cancel", reason: "Cancelled via management link" }),
      });
      setMeeting((m) => (m ? { ...m, status: "cancelled" } : m));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel meeting.");
    }
  }

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-8">{error}</div>
      </main>
    );
  }
  if (!meeting) {
    return <main className="flex min-h-screen items-center justify-center bg-[#080808] text-white">Loading booking...</main>;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] p-6 text-white">
      <div className="w-full max-w-lg space-y-5 rounded-2xl border border-[#262626] bg-[#151515] p-8">
        <div className="font-mono text-xs uppercase text-[#801CFF]">{meeting.status}</div>
        <h1 className="font-display text-2xl font-bold">{meeting.meetingTypeName}</h1>
        <p className="text-sm text-zinc-300">
          Scheduled for <strong>{new Date(meeting.startAt).toLocaleString()}</strong> ({meeting.timezone})
        </p>
        {meeting.meetingUrl ? (
          <a
            href={meeting.meetingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-block rounded-full bg-[#801CFF] px-5 py-2 text-xs font-semibold text-white"
          >
            Join Video Meeting
          </a>
        ) : null}
        {meeting.status !== "cancelled" ? (
          <div className="border-t border-[#262626] pt-4">
            <button
              type="button"
              onClick={cancelMeeting}
              className="rounded-full border border-rose-500/40 px-5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
            >
              Cancel Booking
            </button>
          </div>
        ) : null}
      </div>
    </main>
  );
}
