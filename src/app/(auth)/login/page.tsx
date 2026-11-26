"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Lock } from "lucide-react";
import type { AuthUser } from "@/types";
import { apiRequest } from "@/lib/api-client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<{ user: AuthUser }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      const role = res.data.user.role;
      router.push(role === "client" ? "/client" : "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#151515] p-8 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/">
            <img src="/brand/logo-dark.svg" alt="AFNAN ALAM ANAN" className="h-9 w-auto" />
          </Link>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#801CFF]/40 bg-[#801CFF]/10 px-2.5 py-1 font-mono text-[10px] uppercase text-purple-200">
            <Lock className="h-3 w-3" /> SECURE LOGIN
          </span>
        </div>

        <h1 className="font-display text-2xl font-bold">Portal & Admin Sign In</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Use your administrator or invited client portal credentials.
        </p>

        {error ? (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white focus:border-[#801CFF] focus:outline-none"
              placeholder="name@company.com"
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Password
              </label>
              <Link href="/forgot-password" className="text-xs text-[#801CFF] hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-white focus:border-[#801CFF] focus:outline-none"
              placeholder="••••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#801CFF] py-3 text-sm font-semibold text-white transition hover:bg-[#6e15e0] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-[#262626] pt-4 text-center text-xs text-zinc-500">
          <Link href="/" className="hover:text-white">
            ← Back to Public Portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
