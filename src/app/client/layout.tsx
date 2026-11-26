"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LogOut } from "lucide-react";
import type { AuthUser } from "@/types";
import { apiRequest } from "@/lib/api-client";

export default function ClientPortalLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    apiRequest<{ user: AuthUser }>("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => router.replace("/login"))
      .finally(() => setChecking(false));
  }, [router]);

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
          LOADING CLIENT PORTAL...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-[#262626] bg-[#111113]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/client" className="font-display text-sm font-bold tracking-widest">
              ANAN <span className="text-[#801CFF]">CLIENT PORTAL</span>
            </Link>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/book-meeting" className="rounded-full border border-[#262626] px-3 py-1.5 hover:border-[#801CFF]">
              Book Call
            </Link>
            <span className="hidden text-zinc-400 sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#262626] px-3 py-1.5 text-zinc-300 hover:border-rose-500/40 hover:text-rose-400"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">{children}</main>
    </div>
  );
}
