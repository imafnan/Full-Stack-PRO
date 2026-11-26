import type { Metadata } from "next";
import { BookingWidget } from "@/components/booking/BookingWidget";

export const metadata: Metadata = {
  title: "Book a Meeting",
  description: "Schedule a Free Discovery Call, Project Consultation, or Technical Discussion in your timezone.",
};

export default function BookMeetingPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
      <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">
        APPOINTMENT SCHEDULING
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold sm:text-6xl">
        Book a Meeting
      </h1>
      <p className="mt-4 max-w-2xl text-sm text-[var(--fg-muted)] sm:text-base">
        Real-time availability stored in UTC with atomic double-booking protection and optional
        Google Meet calendar sync.
      </p>
      <div className="mt-10">
        <BookingWidget />
      </div>
    </div>
  );
}
