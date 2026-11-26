"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Briefcase,
  Calendar,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Receipt,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import type { AuthUser } from "@/types";
import { apiRequest } from "@/lib/api-client";
import { useUiStore } from "@/stores/ui.store";

const NAV_ITEMS = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Portfolio CMS", href: "/admin/projects", icon: Briefcase },
  { label: "Leads Pipeline", href: "/admin/leads", icon: FolderKanban },
  { label: "Clients CRM", href: "/admin/clients", icon: Users },
  { label: "Client Projects", href: "/admin/client-projects", icon: FileSpreadsheet },
  { label: "Meetings", href: "/admin/meetings", icon: Calendar },
  { label: "Quotations", href: "/admin/quotations", icon: FileText },
  { label: "Invoices", href: "/admin/invoices", icon: Receipt },
  { label: "Payments & Expenses", href: "/admin/finance", icon: Wallet },
  { label: "Site & Content CMS", href: "/admin/cms", icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { adminSidebarCollapsed, toggleAdminSidebar } = useUiStore();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    apiRequest<{ user: AuthUser }>("/auth/me")
      .then((res) => {
        if (res.data.user.role === "client") {
          router.replace("/client");
          return;
        }
        setUser(res.data.user);
      })
      .catch(() => {
        router.replace("/login");
      })
      .finally(() => setChecking(false));
  }, [router]);

  async function handleLogout() {
    await apiRequest("/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/login");
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
        <span className="font-mono text-xs uppercase tracking-widest text-zinc-400">
          VERIFYING ADMIN SESSION...
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080808] text-white">
      {/* Sidebar */}
      <aside
        className={`flex flex-col border-r border-[#262626] bg-[#111113] transition-all duration-200 ${
          adminSidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#262626] px-4">
          {!adminSidebarCollapsed ? (
            <Link href="/admin" className="font-display text-sm font-bold tracking-widest">
              ANAN <span className="text-[#801CFF]">ADMIN</span>
            </Link>
          ) : (
            <span className="mx-auto font-display font-bold text-[#801CFF]">A</span>
          )}
          <button
            type="button"
            onClick={toggleAdminSidebar}
            aria-label="Toggle sidebar"
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-[#1f1f23] hover:text-white"
          >
            {adminSidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium transition ${
                  active
                    ? "bg-[#801CFF] text-white"
                    : "text-zinc-400 hover:bg-[#1a1a1e] hover:text-white"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!adminSidebarCollapsed ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-[#262626] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-400 transition hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!adminSidebarCollapsed ? <span>Sign Out</span> : null}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#262626] bg-[#0b0b0d] px-6">
          <div className="font-mono text-xs text-zinc-400">{pathname}</div>
          <div className="flex items-center gap-4 text-xs">
            <Link
              href="/"
              target="_blank"
              className="rounded-full border border-[#262626] px-3 py-1.5 text-zinc-300 hover:border-[#801CFF]"
            >
              View Live Site
            </Link>
            <div className="text-right">
              <div className="font-semibold text-white">{user?.name}</div>
              <div className="font-mono text-[10px] uppercase text-[#801CFF]">{user?.role}</div>
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
