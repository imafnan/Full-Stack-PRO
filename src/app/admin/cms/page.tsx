"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";

interface SiteSettings {
  brandName: string;
  heroHeadline: string;
  heroSubheadline: string;
  availabilityText: string;
  aboutIntro: string;
  aboutBio: string;
  contactEmail: string;
  location: string;
  resumeUrl: string;
  footerHeadline: string;
}

export default function AdminCmsPage() {
  const [form, setForm] = useState<Partial<SiteSettings>>({});
  const [saved, setSaved] = useState(false);

  const { data: settings } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => apiRequest<SiteSettings>("/settings").then((r) => r.data),
  });

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const saveSettings = useMutation({
    mutationFn: () =>
      apiRequest("/settings", {
        method: "PATCH",
        body: JSON.stringify(form),
      }),
    onSuccess: () => setSaved(true),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Site Content & Settings CMS</h1>
        <p className="text-xs text-zinc-400">
          Update Hero copy, About bio, availability status, contact info, and footer without touching code.
        </p>
      </div>

      {saved ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300">
          Site settings saved and public cache revalidation triggered.
        </div>
      ) : null}

      <div className="grid gap-5 rounded-2xl border border-[#262626] bg-[#151515] p-6 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Hero Headline</label>
          <input
            value={form.heroHeadline || ""}
            onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Availability Banner</label>
          <input
            value={form.availabilityText || ""}
            onChange={(e) => setForm({ ...form, availabilityText: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Hero Subheadline</label>
          <textarea
            rows={2}
            value={form.heroSubheadline || ""}
            onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-zinc-400">About Biography</label>
          <textarea
            rows={4}
            value={form.aboutBio || ""}
            onChange={(e) => setForm({ ...form, aboutBio: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Contact Email</label>
          <input
            value={form.contactEmail || ""}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-zinc-400">Resume PDF URL (R2)</label>
          <input
            value={form.resumeUrl || ""}
            onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-3 py-2.5 text-xs"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={() => saveSettings.mutate()}
        disabled={saveSettings.isPending}
        className="rounded-full bg-[#801CFF] px-6 py-3 text-xs font-semibold text-white"
      >
        {saveSettings.isPending ? "Saving..." : "Save & Revalidate Public Site"}
      </button>
    </div>
  );
}
