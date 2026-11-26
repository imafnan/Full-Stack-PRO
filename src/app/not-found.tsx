import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#080808] px-6 text-center text-white">
      <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#801CFF]">404 — NOT FOUND</p>
      <h1 className="mt-3 font-display text-5xl font-bold sm:text-7xl">Page Not Found</h1>
      <p className="mt-4 max-w-md text-sm text-zinc-400">
        The resource or route you requested does not exist or is no longer published.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          href="/"
          className="rounded-full bg-[#801CFF] px-6 py-3 text-sm font-semibold text-white"
        >
          Return Home
        </Link>
        <Link
          href="/projects"
          className="rounded-full border border-[#262626] px-6 py-3 text-sm font-semibold"
        >
          View Projects
        </Link>
      </div>
    </main>
  );
}
