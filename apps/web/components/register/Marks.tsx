export function MarkerBand({ children }: { children: React.ReactNode }) {
  return <span className="marker-bg px-1 [box-decoration-break:clone]">{children}</span>;
}

export function Strike({ children, onScroll = false }: { children: React.ReactNode; onScroll?: boolean }) {
  return <s className={`strike no-underline ${onScroll ? "strike-scroll" : ""}`}>{children}</s>;
}

export function MarginNote({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`inline-block -rotate-2 font-hand text-[20px] leading-snug text-red ${className}`}>{children}</p>;
}
