import type { PlanStatus } from "@countmein/core";

export const inputClass =
  "h-14 w-full rounded-2xl border border-line bg-panel px-4 text-base text-text outline-none transition-colors placeholder:text-faint focus:border-focus focus:ring-4 focus:ring-focus/20";

export const textareaClass = inputClass.replace("h-14", "min-h-24 py-3");

const BUTTON_VARIANTS = {
  primary: "bg-accent text-on-accent",
  secondary: "border border-line bg-surface text-text",
  whatsapp: "bg-whatsapp text-on-whatsapp",
};

const BUTTON_SIZES = { sm: "h-10 px-4 text-[15px]", md: "h-12 px-5 text-base", lg: "h-14 px-7 text-[17px]" };

export function button(variant: keyof typeof BUTTON_VARIANTS = "primary", size: keyof typeof BUTTON_SIZES = "lg"): string {
  return `lift inline-flex items-center justify-center rounded-full font-semibold disabled:opacity-60 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]}`;
}

export const primaryButtonClass = `${button()} w-full`;

export const choiceTileClass =
  "border-2 border-line bg-panel transition-colors peer-checked:border-focus peer-checked:bg-accent-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus";


export function Card({ children, className = "", highlight = false }: { children: React.ReactNode; className?: string; highlight?: boolean }) {
  const tone = highlight ? "border-2 border-accent bg-accent-soft" : "border border-line bg-surface";
  return <div className={`rounded-[28px] p-5 sm:p-6 ${tone} ${className}`}>{children}</div>;
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-[24px] font-extrabold tracking-tight">{title}</h2>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageTitle({ eyebrow, title, sub }: { eyebrow?: string; title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <header>
      {eyebrow && <p className="text-[13px] font-bold tracking-[0.14em] text-muted uppercase">{eyebrow}</p>}
      <h1 className="mt-2 font-display text-[40px] leading-[1] font-extrabold tracking-[-0.035em] text-balance">{title}</h1>
      {sub && <p className="mt-3 text-[17px] leading-[1.5] text-muted">{sub}</p>}
    </header>
  );
}

const TONES = [
  "bg-tolu text-on-avatar",
  "bg-kemi text-on-avatar",
  "bg-dami text-on-avatar",
  "bg-seun text-on-avatar",
  "bg-accent text-on-accent",
];

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "?";

export function Avatar({ name, index, size = 36, ring = "border-surface" }: { name: string; index: number; size?: number; ring?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full border-2 font-bold ${ring} ${TONES[index % TONES.length]}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function AvatarStack({ names, max = 5, ring }: { names: string[]; max?: number; ring?: string }) {
  const extra = names.length - max;
  return (
    <span className="flex -space-x-2">
      {names.slice(0, max).map((n, i) => (
        <Avatar key={`${n}-${i}`} name={n} index={i} size={32} ring={ring} />
      ))}
      {extra > 0 && (
        <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-surface bg-line text-[11px] font-bold">+{extra}</span>
      )}
    </span>
  );
}

const STATUS: Record<PlanStatus, { label: string; className: string }> = {
  collecting: { label: "Collecting answers", className: "bg-accent-soft text-text" },
  voting: { label: "Voting", className: "bg-ok-soft text-ok" },
  locked: { label: "Locked", className: "bg-text text-bg" },
};

export function StatusPill({ status }: { status: PlanStatus }) {
  const s = STATUS[status];
  return <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${s.className}`}>{s.label}</span>;
}

export function TypePill({ label }: { label: string }) {
  return <span className="rounded-full border border-line px-3 py-1 text-[13px] font-semibold">{label}</span>;
}

export function Badge({ children }: { children: React.ReactNode }) {
  return <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-bold text-on-accent">{children}</span>;
}

export function ProgressBar({ value, total }: { value: number; total: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
      <div className="h-full rounded-full bg-accent" style={{ width: `${(value / Math.max(total, 1)) * 100}%` }} />
    </div>
  );
}

export function TypingDots({ dotClass = "bg-muted" }: { dotClass?: string }) {
  return (
    <>
      {[0, 0.15, 0.3].map((d) => (
        <span key={d} className={`typing-dot h-2 w-2 rounded-full ${dotClass}`} style={{ animationDelay: `${d}s` }} />
      ))}
    </>
  );
}

export function Ticket({ children }: { children: React.ReactNode }) {
  return <div className="rotate-[-1.5deg] rounded-[32px] bg-card p-6 text-on-card shadow-ticket">{children}</div>;
}
