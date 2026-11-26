"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Calendar, Clock, Mail, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site.config";

const ContactScene = dynamic(
  () => import("@/components/three/TechOrbit").then((m) => m.ContactScene),
  { ssr: false }
);

export function ContactVisualCard() {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-2xl border border-[#801CFF]/40 bg-[#080808]">
        <ContactScene />
      </div>
      <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-sm">
        <div className="flex items-center gap-3">
          <Mail className="h-4 w-4 text-[#801CFF]" />
          <span>{siteConfig.defaultContactEmail}</span>
        </div>
        <div className="flex items-center gap-3">
          <MapPin className="h-4 w-4 text-[#801CFF]" />
          <span>{siteConfig.defaultLocation}</span>
        </div>
        <div className="flex items-center gap-3">
          <Clock className="h-4 w-4 text-[#801CFF]" />
          <span>Default Business Timezone: {siteConfig.defaultTimezone}</span>
        </div>
        <div className="pt-2">
          <Link
            href="/book-meeting"
            className="inline-flex items-center gap-2 rounded-full border border-[#801CFF] px-5 py-2.5 text-xs font-semibold text-[#801CFF] transition hover:bg-[#801CFF] hover:text-white"
          >
            <Calendar className="h-3.5 w-3.5" /> Prefer a live call? Book a slot
          </Link>
        </div>
      </div>
    </div>
  );
}
