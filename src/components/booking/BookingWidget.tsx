"use client";

import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Clock, Globe, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

interface MeetingTypeItem {
  _id: string;
  name: string;
  description: string;
  durationMinutes: number;
}

interface SlotItem {
  startUtc: string;
  endUtc: string;
}

const TIMEZONES = [
  "Asia/Dhaka",
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Dubai",
  "Asia/Singapore",
];

export function BookingWidget() {
  const [meetingTypes, setMeetingTypes] = useState<MeetingTypeItem[]>([]);
  const [selectedType, setSelectedType] = useState<string>("");
  const [dateIso, setDateIso] = useState<string>(() => {
    const tomorrow = new Date(Date.now() + 86_400_000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<string>("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectNotes, setProjectNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<{ manageUrl: string; startAt: string } | null>(null);

  useEffect(() => {
    apiRequest<MeetingTypeItem[]>("/availability?typesOnly=true")
      .then((res) => {
        setMeetingTypes(res.data);
        if (res.data[0]?._id) setSelectedType(res.data[0]._id);
      })
      .catch(() => {
        // MongoDB may not be connected yet
      });
  }, []);

  useEffect(() => {
    if (!dateIso || !selectedType) return;
    setLoadingSlots(true);
    setSelectedSlot("");
    apiRequest<{ slots: SlotItem[] }>(
      `/availability?date=${encodeURIComponent(dateIso)}&meetingTypeId=${encodeURIComponent(selectedType)}`
    )
      .then((res) => setSlots(res.data.slots))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [dateIso, selectedType]);

  function formatSlotInTimezone(iso: string) {
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  }

  async function handleBook(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedType || !selectedSlot) {
      setError("Please select a meeting type and available time slot.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await apiRequest<{
        meeting: { startAt: string };
        manageUrl: string;
      }>("/meetings", {
        method: "POST",
        body: JSON.stringify({
          meetingTypeId: selectedType,
          startAtUtc: selectedSlot,
          timezone,
          name,
          email,
          company,
          projectNotes,
        }),
      });
      setBooked({ manageUrl: res.data.manageUrl, startAt: res.data.meeting.startAt });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reserve this slot.");
    } finally {
      setSubmitting(false);
    }
  }

  if (booked) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-10 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h2 className="mt-4 font-display text-3xl font-bold">Meeting Confirmed</h2>
        <p className="mt-2 text-sm text-[var(--fg-muted)]">
          Reserved for {new Date(booked.startAt).toLocaleString()} ({timezone}).
        </p>
        <a
          href={booked.manageUrl}
          className="mt-6 inline-block rounded-full bg-[#801CFF] px-6 py-3 text-xs font-semibold text-white"
        >
          Open Booking Management Link
        </a>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Type + Date + Timezone + Slots */}
      <div className="space-y-6 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-7">
        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
            1. Select Meeting Type
          </label>
          {meetingTypes.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {meetingTypes.map((mt) => (
                <button
                  key={mt._id}
                  type="button"
                  onClick={() => setSelectedType(mt._id)}
                  className={`rounded-xl border p-4 text-left transition ${
                    selectedType === mt._id
                      ? "border-[#801CFF] bg-[#801CFF]/15"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-[#801CFF]/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold">{mt.name}</span>
                    <span className="font-mono text-xs text-[#801CFF]">{mt.durationMinutes}m</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--fg-muted)]">{mt.description}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--fg-muted)]">
              Connect MongoDB and run <code>npm run db:seed</code> to load live bookable meeting types.
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 font-mono text-xs uppercase text-[var(--fg-muted)]">
              <Calendar className="h-3.5 w-3.5 text-[#801CFF]" /> 2. Date
            </label>
            <input
              type="date"
              value={dateIso}
              onChange={(e) => setDateIso(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 font-mono text-xs uppercase text-[var(--fg-muted)]">
              <Globe className="h-3.5 w-3.5 text-[#801CFF]" /> Timezone
            </label>
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-2 flex items-center gap-1.5 font-mono text-xs uppercase text-[var(--fg-muted)]">
            <Clock className="h-3.5 w-3.5 text-[#801CFF]" /> 3. Available Slots ({timezone})
          </label>
          {loadingSlots ? (
            <div className="flex items-center gap-2 py-6 text-xs text-[var(--fg-muted)]">
              <Loader2 className="h-4 w-4 animate-spin text-[#801CFF]" /> Checking live availability...
            </div>
          ) : slots.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {slots.map((slot) => (
                <button
                  key={slot.startUtc}
                  type="button"
                  onClick={() => setSelectedSlot(slot.startUtc)}
                  className={`rounded-xl border px-3 py-2.5 font-mono text-xs font-semibold transition ${
                    selectedSlot === slot.startUtc
                      ? "border-[#801CFF] bg-[#801CFF] text-white"
                      : "border-[var(--border)] bg-[var(--bg)] hover:border-[#801CFF]"
                  }`}
                >
                  {formatSlotInTimezone(slot.startUtc)}
                </button>
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-[var(--border)] p-4 text-xs text-[var(--fg-muted)]">
              No open slots on {dateIso}. Try another working day (Sun–Thu, Asia/Dhaka).
            </p>
          )}
        </div>
      </div>

      {/* Right: Attendee Form */}
      <form
        onSubmit={handleBook}
        className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-5"
      >
        <h3 className="font-display text-xl font-bold">4. Confirm Details</h3>
        {error ? (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-400">
            {error}
          </div>
        ) : null}
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">Full Name *</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">Company</label>
          <input
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">Agenda / Project Notes</label>
          <textarea
            rows={4}
            value={projectNotes}
            onChange={(e) => setProjectNotes(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm"
            placeholder="Share key topics or links before our call..."
          />
        </div>
        <button
          type="submit"
          disabled={submitting || !selectedSlot}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#801CFF] py-3 text-sm font-semibold text-white transition hover:bg-[#6e15e0] disabled:opacity-50"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {submitting ? "Reserving Slot..." : "Confirm Atomic Booking"}
        </button>
      </form>
    </div>
  );
}
