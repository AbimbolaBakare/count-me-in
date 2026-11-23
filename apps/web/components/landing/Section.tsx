export function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`reveal mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-32 ${className}`}>
      {children}
    </section>
  );
}

export function H2({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={`font-display text-[36px] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance md:text-[56px] ${className}`}>
      {children}
    </h2>
  );
}
