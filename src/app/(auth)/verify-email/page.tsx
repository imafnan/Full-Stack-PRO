"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");
  const [message, setMessage] = useState("Verifying email address...");

  useEffect(() => {
    if (!token) {
      setStatus("err");
      setMessage("Verification token is missing.");
      return;
    }
    apiRequest("/auth/recovery?action=verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    })
      .then(() => {
        setStatus("ok");
        setMessage("Your email address has been verified.");
      })
      .catch((err) => {
        setStatus("err");
        setMessage(err instanceof Error ? err.message : "Verification failed.");
      });
  }, [token]);

  return (
    <div className="w-full max-w-md rounded-2xl border border-[#262626] bg-[#151515] p-8 text-center">
      <h1 className="font-display text-2xl font-bold">Email Verification</h1>
      <p
        className={`mt-4 text-sm ${
          status === "ok" ? "text-emerald-400" : status === "err" ? "text-rose-400" : "text-zinc-400"
        }`}
      >
        {message}
      </p>
      <Link
        href="/login"
        className="mt-6 inline-block rounded-full bg-[#801CFF] px-6 py-2.5 text-xs font-semibold text-white"
      >
        Continue to Sign In
      </Link>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080808] px-4 text-white">
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyEmailInner />
      </Suspense>
    </main>
  );
}
