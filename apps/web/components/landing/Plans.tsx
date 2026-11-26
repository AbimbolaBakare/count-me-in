import { Tally } from "@/components/register/Tally";
import { H2, Section } from "./Section";

const ROWS = [
  { no: "012", plan: "Game night", when: "Fri · 7pm", where: "Dami's place, Lagos", in: 5, note: "Found the one evening all five were free." },
  { no: "013", plan: "Kemi's 30th", when: "Sat · 8pm", where: "Dinner, London", in: 18, note: "Bill split already worked out. Nobody's chasing anybody." },
  { no: "014", plan: "Lisbon, 3 nights", when: "Dec 12 to 15", where: "Alfama, Lisbon", in: 6, note: "Costs split six ways before anyone booked." },
];

export function Plans() {
  return (
    <Section id="plans">
      <H2 className="max-w-[22ch]">Game night on Friday or a long weekend in Lisbon. Same link.</H2>
      <p className="mt-4 text-[15px] text-muted">A page from one group&apos;s register.</p>
      <ol className="mt-8 border-t-2 border-ink md:hidden">
        {ROWS.map((r) => (
          <li key={r.no} className="border-b border-line py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-head text-[18px] font-bold">
                <span className="mr-2 font-mono text-[13px] font-normal text-muted">{r.no}</span>
                {r.plan}
              </h3>
              <span className="flex shrink-0 items-center gap-1.5 text-pen">
                <Tally count={Math.min(r.in, 10)} height={16} label={`${r.in} in`} />
                <span className="font-hand text-[17px]">{r.in}</span>
              </span>
            </div>
            <p className="mt-1 text-[13px] text-muted">
              {r.when} · {r.where}
            </p>
            <p className="mt-1 font-hand text-[17px] leading-snug text-pen">{r.note}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10 hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-left text-[14px]">
          <thead>
            <tr className="border-b-2 border-ink text-[12px] tracking-wide text-muted uppercase">
              {["No.", "Plan", "When", "Where", "In", "Note"].map((h) => (
                <th key={h} scope="col" className="py-2 pr-4 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.no} className="border-b border-line align-top">
                <td className="py-3 pr-4 text-muted">{r.no}</td>
                <th scope="row" className="py-3 pr-4 font-head text-[17px] font-bold">
                  {r.plan}
                </th>
                <td className="py-3 pr-4 whitespace-nowrap">{r.when}</td>
                <td className="py-3 pr-4">{r.where}</td>
                <td className="py-3 pr-4 text-pen">
                  <span className="flex items-center gap-2">
                    <Tally count={Math.min(r.in, 10)} height={18} label={`${r.in} in`} />
                    <span className="font-hand text-[18px]">{r.in}</span>
                  </span>
                </td>
                <td className="py-3 font-hand text-[17px] leading-snug text-pen">{r.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
