import { Tick } from "./Tick";

export type RegisterCell = "yes" | "no" | "blank" | { note: string };

export interface RegisterRow {
  id: string;
  name: string;
  me?: boolean;
  note?: string;
  cells: RegisterCell[];
  trailing?: string;
}

export function Register({
  caption,
  columns,
  rows,
  highlight,
  trailingLabel,
  loop = false,
  className = "",
}: {
  caption?: React.ReactNode;
  columns: string[];
  rows: RegisterRow[];
  highlight?: number;
  trailingLabel?: string;
  loop?: boolean;
  className?: string;
}) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-collapse text-left">
        {caption && <caption className="pb-3 text-left font-hand text-[24px] font-bold text-pen">{caption}</caption>}
        <thead>
          <tr className="border-b-2 border-ink">
            <th scope="col" className="py-2 pr-2 text-[11px] font-medium tracking-wide text-muted uppercase sm:pr-4 sm:text-[12px]">
              Name
            </th>
            {columns.map((c, i) => (
              <th key={i} scope="col" className={`relative px-1 py-2 text-center text-[11px] leading-tight font-medium whitespace-pre-line sm:px-3 sm:text-[13px] ${i === highlight ? "font-bold" : "text-muted"}`}>
                {c}
              </th>
            ))}
            {trailingLabel && (
              <th scope="col" className="py-2 pl-2 text-right text-[11px] font-medium tracking-wide text-muted uppercase sm:pl-3 sm:text-[12px]">
                {trailingLabel}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={r.id} className="border-b border-line">
              <th scope="row" className={`py-2 pr-2 font-hand text-[19px] leading-tight text-pen sm:pr-4 sm:text-[20px] ${r.me ? "font-bold" : "font-normal"}`}>
                {r.name}
                {r.note && <span className="block font-mono text-[11px] font-normal text-faint">{r.note}</span>}
              </th>
              {r.cells.map((cell, ci) => {
                const band = ci === highlight;
                const delay = 0.3 + ri * 0.45 + ci * 0.08;
                return (
                  <td key={ci} className="relative h-11 px-1 text-center align-middle sm:px-3">
                    {band && (
                      <span
                        className={`marker-fill absolute inset-0 ${loop ? "loop-band" : ""}`}
                        style={loop ? { animationDelay: `${ri * 0.12}s` } : undefined}
                        aria-hidden
                      />
                    )}
                    <span className="relative inline-flex items-center justify-center text-pen">
                      {cell === "yes" ? (
                        <Tick size={20} label="free" loopDelay={loop ? delay : undefined} />
                      ) : cell === "no" ? (
                        <>
                          <span className="text-faint" aria-hidden>
                            –
                          </span>
                          <span className="sr-only">not free</span>
                        </>
                      ) : cell === "blank" ? (
                        <span className="sr-only">no answer</span>
                      ) : (
                        <span className="font-hand text-[15px] whitespace-nowrap text-muted sm:text-[16px]">{cell.note}</span>
                      )}
                    </span>
                  </td>
                );
              })}
              {trailingLabel && <td className="py-2 pl-2 text-right font-hand text-[16px] leading-tight text-pen sm:pl-3 sm:text-[17px] sm:whitespace-nowrap">{r.trailing ?? ""}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
