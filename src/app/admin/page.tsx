"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiRequest } from "@/lib/api-client";
import { formatMinorMoney } from "@/lib/utils";

interface OverviewData {
  traffic: { totalPageViews: number; uniqueVisitors: number };
  portfolioProjectsCount: number;
  activeClientProjects: number;
  completedClientProjects: number;
  clientsCount: number;
  newLeadsCount: number;
  upcomingMeetingsCount: number;
  pendingTasksCount: number;
  invoicesSummary: { total: number; paid: number; unpaid: number; overdue: number };
  revenueByCurrency: Record<string, number>;
  expensesByCurrency: Record<string, number>;
  outstandingByCurrency: Record<string, number>;
}

export default function AdminDashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => apiRequest<OverviewData>("/analytics").then((r) => r.data),
  });

  if (isLoading) {
    return <div className="font-mono text-xs text-zinc-400">Loading real-time metrics...</div>;
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-300">
        Unable to load dashboard analytics. Ensure MONGODB_URI is configured in .env.local.
      </div>
    );
  }

  const currencies = Array.from(
    new Set([
      ...Object.keys(data.revenueByCurrency),
      ...Object.keys(data.expensesByCurrency),
      ...Object.keys(data.outstandingByCurrency),
    ])
  );

  const chartData = currencies.map((cur) => ({
    currency: cur,
    Revenue: (data.revenueByCurrency[cur] ?? 0) / 100,
    Expenses: (data.expensesByCurrency[cur] ?? 0) / 100,
    Outstanding: (data.outstandingByCurrency[cur] ?? 0) / 100,
  }));

  const kpis = [
    { label: "Total Page Views", value: data.traffic.totalPageViews },
    { label: "Unique Visitors", value: data.traffic.uniqueVisitors },
    { label: "Portfolio Projects", value: data.portfolioProjectsCount },
    { label: "Active Client Projects", value: data.activeClientProjects },
    { label: "Total Clients", value: data.clientsCount },
    { label: "New Inquiries", value: data.newLeadsCount },
    { label: "Upcoming Meetings", value: data.upcomingMeetingsCount },
    { label: "Pending Tasks", value: data.pendingTasksCount },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Executive Overview</h1>
        <p className="mt-1 text-xs text-zinc-400">
          100% real MongoDB metrics — currencies are kept strictly separated.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[#262626] bg-[#151515] p-5">
            <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {kpi.label}
            </div>
            <div className="mt-2 font-display text-3xl font-bold text-white">{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Financial Summary by Currency */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Financial Position (By Currency)</h2>
          {currencies.length === 0 ? (
            <p className="mt-4 text-xs text-zinc-400">
              No invoices, payments, or expenses recorded yet.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {currencies.map((cur) => {
                const rev = data.revenueByCurrency[cur] ?? 0;
                const exp = data.expensesByCurrency[cur] ?? 0;
                const net = rev - exp;
                return (
                  <div key={cur} className="rounded-xl border border-[#262626] bg-[#080808] p-4 text-xs">
                    <div className="font-mono font-bold text-[#801CFF]">{cur}</div>
                    <div className="mt-2 flex justify-between">
                      <span className="text-zinc-400">Cash Collected</span>
                      <span>{formatMinorMoney(rev, cur)}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span className="text-zinc-400">Expenses</span>
                      <span>{formatMinorMoney(exp, cur)}</span>
                    </div>
                    <div className="mt-1 flex justify-between font-bold">
                      <span>Net Cash Profit</span>
                      <span className={net >= 0 ? "text-emerald-400" : "text-rose-400"}>
                        {formatMinorMoney(net, cur)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#262626] bg-[#151515] p-6 lg:col-span-7">
          <h2 className="mb-4 font-display text-lg font-bold">Revenue vs Expenses vs Outstanding</h2>
          <div className="h-64 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="currency" stroke="#a1a1aa" fontSize={12} />
                  <YAxis stroke="#a1a1aa" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#080808",
                      borderColor: "#262626",
                      color: "#fff",
                    }}
                  />
                  <Bar dataKey="Revenue" fill="#801CFF" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#ffffff" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Outstanding" fill="#52525b" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                Financial chart will populate once invoices or payments are recorded.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
