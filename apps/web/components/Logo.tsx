export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2">
      <span
        className="grid place-items-center rounded-[10px] bg-accent text-on-accent"
        style={{ width: size, height: size }}
        aria-hidden
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight">count me in</span>
    </span>
  );
}
