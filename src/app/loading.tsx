export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080808] text-white">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#262626] border-t-[#801CFF]" />
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-zinc-400">
          LOADING
        </span>
      </div>
    </div>
  );
}
