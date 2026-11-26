export function SceneFallback({ label = "AFNAN ALAM ANAN" }: { label?: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-[#262626] bg-gradient-to-br from-[#080808] via-[#06152E] to-[#080808]">
      <div className="h-52 w-52 rounded-full bg-[#801CFF]/25 blur-3xl" />
      <span className="absolute font-display text-3xl font-bold tracking-[0.2em] text-white/25">
        {label}
      </span>
    </div>
  );
}
