"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

function ResetForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await apiRequest("/auth/recovery?action=reset", {
        method: "POST",
        body: JSON.stringify({ token, password }),
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset password.");
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#151515] p-8">
      <h1 className="font-display text-2xl font-bold">Choose New Password</h1>
      {done ? (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-emerald-400">Password updated. You may now sign in.</p>
          <Link href="/login" className="inline-block rounded-full bg-[#801CFF] px-5 py-2.5 text-xs font-semibold text-white">
            Go to Sign In
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          {error ? <p className="text-xs text-rose-400">{error}</p> : null}
          <input
            type="password"
            required
            minLength={10}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New strong password (10+ chars, Aa1)"
            className="w-full rounded-xl border border-[#262626] bg-[#080808] px-4 py-3 text-sm"
          />
          <button
            type="submit"
            className="w-full rounded-full bg-[#801CFF] py-3 text-sm font-semibold text-white"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
      <Suspense fallback={<div>Loading...</div>}>
        <ResetForm />
      </Suspense>
    </main>
  );
}
