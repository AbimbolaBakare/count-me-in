export function Tally({
  count,
  height = 26,
  label,
  loopFrom,
  className = "",
}: {
  count: number;
  height?: number;
  label?: string;
  loopFrom?: number;
  className?: string;
}) {
  const strokes: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const gap = 7;
  const groupWidth = gap * 4 + 10;
  for (let i = 0; i < count; i++) {
    const group = Math.floor(i / 5);
    const pos = i % 5;
    const x0 = group * groupWidth;
    if (pos < 4) strokes.push({ x1: x0 + 3 + pos * gap, y1: 3, x2: x0 + 3 + pos * gap, y2: 23 });
    else strokes.push({ x1: x0 - 1, y1: 19, x2: x0 + 3 + 3 * gap + 4, y2: 7 });
  }
  const width = Math.max(1, Math.ceil(count / 5)) * groupWidth;
  return (
    <svg
      width={(width * height) / 26}
      height={height}
      viewBox={`0 0 ${width} 26`}
      fill="none"
      role="img"
      aria-label={label ?? `${count} in`}
      className={className}
    >
      {strokes.map((s, i) => (
        <line
          key={i}
          {...s}
          stroke="currentColor"
          strokeWidth={2.4}
          strokeLinecap="round"
          className={loopFrom !== undefined ? "loop-show" : undefined}
          style={loopFrom !== undefined ? { animationDelay: `${loopFrom + i * 0.12}s` } : undefined}
        />
      ))}
    </svg>
  );
}

export function TallyCount({ count, total, noun }: { count: number; total: number; noun: string }) {
  const label = `${count} of ${total} ${noun}`;
  return (
    <span className="flex items-center gap-2 text-pen">
      <Tally count={count} height={18} label={label} />
      <span className="text-[12px] whitespace-nowrap text-muted">{label}</span>
    </span>
  );
}
