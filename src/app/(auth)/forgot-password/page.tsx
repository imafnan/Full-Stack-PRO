"use client";

import Link from "next/link";
import { useState } from "react";
import { apiRequest } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/auth/recovery?action=forgot", {
        method: "POST",
        body: JSON.stringify({ email }),
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
      <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#151515] p-8">
        <h1 className="font-display text-2xl font-bold">Reset Password</h1>
        {sent ? (
          <p className="mt-4 text-sm text-emerald-400">
            If an account exists for {email}, a reset link has been queued.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            {error ? <p className="text-xs text-rose-400">{error}</p> : null}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your account email"
              className="w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#801CFF] py-3 text-sm font-semibold text-white"
            >
              Send Reset Link
            </button>
          </form>
        )}
        <div className="mt-6 text-center text-xs text-zinc-400">
          <Link href="/login" className="hover:text-white">
            Return to Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
