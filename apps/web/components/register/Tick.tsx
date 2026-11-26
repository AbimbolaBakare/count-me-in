export function Tick({
  size = 22,
  draw = false,
  loopDelay,
  className = "",
  label,
}: {
  size?: number;
  draw?: boolean;
  loopDelay?: number;
  className?: string;
  label?: string;
}) {
  const motion = loopDelay !== undefined ? "loop-tick" : draw ? "tick-draw" : "";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 26 22"
      fill="none"
      className={`tick ${motion} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d="M3 12 L10 18 L23 3"
        pathLength={1}
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={loopDelay !== undefined ? { animationDelay: `${loopDelay}s` } : undefined}
      />
    </svg>
  );
}
