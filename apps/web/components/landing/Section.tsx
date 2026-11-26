export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`page reveal py-20 md:py-28 ${className}`}>
      {children}
    </section>
  );
}

export function H2({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h2 className={`font-head text-[36px] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance md:text-[52px] ${className}`}>{children}</h2>;
}

export function MarginNumber({ n }: { n: number }) {
  return (
    <span className="font-hand text-[26px] leading-none text-red md:absolute md:top-5 md:-left-[calc(var(--margin-x)/2+20px)]" aria-hidden>
      {n}
    </span>
  );
}
