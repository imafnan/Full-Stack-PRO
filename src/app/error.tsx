"use client";

export default function GlobalRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-center text-white">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#801CFF]">RUNTIME ERROR</p>
      <h1 className="mt-3 font-display text-4xl font-bold">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        {error.message || "An unexpected error interrupted rendering."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-7 rounded-full bg-[#801CFF] px-6 py-3 text-sm font-semibold text-white"
      >
        Try Again
      </button>
    </main>
  );
}
