import type { PlanStatus } from "@countmein/core";

export const inputClass =
  "h-12 w-full border-0 border-b-2 border-ink bg-transparent px-0 text-[17px] text-ink outline-none placeholder:text-faint focus-visible:border-pen";

export const textareaClass =
  "min-h-24 w-full border-2 border-ink bg-card px-3 py-2 text-[16px] text-ink outline-none placeholder:text-faint focus-visible:border-pen";

export const selectClass = `${inputClass} cursor-pointer`;

export const checkTileClass =
  "border-2 border-ink peer-checked:bg-marker peer-checked:text-on-marker peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pen";

const BUTTON_VARIANTS = {
  primary: "bg-pen text-on-pen hover:opacity-90",
  secondary: "border-2 border-ink text-ink hover:bg-ink/5",
  link: "text-pen underline decoration-2 underline-offset-4 hover:decoration-[3px]",
};

const BUTTON_SIZES = { sm: "h-11 px-4 text-[15px]", md: "h-12 px-5 text-[16px]", lg: "h-14 px-7 text-[17px]" };

export function button(variant: keyof typeof BUTTON_VARIANTS = "primary", size: keyof typeof BUTTON_SIZES = "lg"): string {
  return `inline-flex items-center justify-center gap-2 font-head font-bold transition disabled:opacity-50 ${BUTTON_VARIANTS[variant]} ${variant === "link" ? "h-11 px-1" : BUTTON_SIZES[size]}`;
}

export const primaryButtonClass = `${button()} w-full`;

export function Sheet({ children, className = "", highlight = false }: { children: React.ReactNode; className?: string; highlight?: boolean }) {
  return <div className={`${highlight ? "border-2 border-pen" : "border border-line"} bg-card p-5 ${className}`}>{children}</div>;
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-3 border-t-2 border-ink pt-3">
      <div>
        <h2 className="font-head text-[22px] font-extrabold tracking-tight">{title}</h2>
        {hint && <p className="mt-0.5 text-[14px] text-muted">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHead({
  back,
  number,
  title,
  sub,
}: {
  back?: { href: string; label: string; icon: "back" | "close" };
  number?: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <header>
      <div className="flex h-11 items-center justify-between">
        {back ? (
          <a href={back.href} aria-label={back.label} className="-ml-2 grid h-11 w-11 place-items-center text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {back.icon === "close" ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M15 4l-8 8 8 8" />}
            </svg>
          </a>
        ) : (
          <span />
        )}
        {number && <span className="text-[13px] text-muted">No. {number}</span>}
      </div>
      <h1 className="mt-1 font-head text-[40px] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance">{title}</h1>
      {sub && <p className="mt-1.5 text-[13px] text-muted">{sub}</p>}
    </header>
  );
}

const STATUS: Record<PlanStatus, string> = { collecting: "Collecting answers", voting: "Voting", locked: "Locked" };

export function StatusLabel({ status, type }: { status: PlanStatus; type: string }) {
  return (
    <p className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
      {type} · <span className={status === "locked" ? "text-red" : "text-pen"}>{STATUS[status]}</span>
    </p>
  );
}

export function SheetTitle({ children }: { children: React.ReactNode }) {
  return <p className="font-head text-[20px] font-extrabold">{children}</p>;
}

export function StickyBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 mt-10 border-t-2 border-ink bg-paper py-4">{children}</div>
  );
}

export function NameList({ names, className = "" }: { names: string[]; className?: string }) {
  return <p className={`font-hand text-[20px] leading-snug text-pen ${className}`}>{names.join(", ")}</p>;
}

export function ReviewCard({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Sheet highlight>
      <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">{eyebrow}</p>
      <p className="mt-2 font-head text-[24px] leading-tight font-extrabold">{title}</p>
      {sub && <div className="mt-1 text-[15px]">{sub}</div>}
      {children}
    </Sheet>
  );
}

export function RadioTiles<T extends string>({
  name,
  options,
  value,
  onChange,
}: {
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      {options.map((o) => (
        <label key={o.value} className="cursor-pointer">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
          <span className={`grid h-14 place-items-center text-[14px] ${checkTileClass}`}>{o.label}</span>
        </label>
      ))}
    </div>
  );
}
