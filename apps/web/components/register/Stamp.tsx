export function Stamp({
  top,
  big,
  small,
  size = 152,
  loop = false,
  className = "",
}: {
  top: string;
  big: string;
  small?: string;
  size?: number;
  loop?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full border-[3px] border-red text-center font-head font-extrabold text-red uppercase ${loop ? "loop-stamp" : ""} ${className}`}
      style={{ width: size, height: size, transform: "rotate(-8deg)" }}
      role="img"
      aria-label={[top, big, small].filter(Boolean).join(", ")}
    >
      <span className="leading-none">
        <span className="block tracking-[0.12em]" style={{ fontSize: size * 0.09 }}>
          {top}
        </span>
        <span className="mt-1 block tracking-tight" style={{ fontSize: size * 0.21 }}>
          {big}
        </span>
        {small && (
          <span className="mt-1.5 block font-mono font-medium tracking-normal normal-case" style={{ fontSize: size * 0.075 }}>
            {small}
          </span>
        )}
      </span>
    </div>
  );
}
