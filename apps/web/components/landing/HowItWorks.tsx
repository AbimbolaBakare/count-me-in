import { Stamp } from "@/components/register/Stamp";
import { Tick } from "@/components/register/Tick";
import { H2, MarginNumber, Section } from "./Section";

function LinkBox() {
  return (
    <span className="inline-flex items-center gap-2 border-2 border-dashed border-ink px-3 py-2 text-[13px]">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
      </svg>
      getcountmein.com/join/beach
    </span>
  );
}

function DateBoxes() {
  return (
    <span className="flex gap-2">
      {["Fri", "Sat", "Sun", "Mon"].map((d, i) => (
        <span key={d} className={`grid h-11 w-11 place-items-center border-2 border-ink text-[12px] ${i >= 2 ? "bg-marker text-on-marker" : ""}`}>
          {d}
        </span>
      ))}
    </span>
  );
}

function Ballot() {
  return (
    <table className="text-[13px]">
      <tbody>
        {[
          ["A. Sun 26, beach", 5],
          ["B. Mon 27, games", 3],
        ].map(([label, n]) => (
          <tr key={label as string} className="border-b border-line">
            <td className="py-1.5 pr-6">{label}</td>
            <td className="py-1.5">
              <span className="flex gap-0.5 text-pen" aria-label={`${n} votes`}>
                {Array.from({ length: n as number }, (_, i) => (
                  <Tick key={i} size={15} />
                ))}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const STEPS = [
  { title: "Start a plan, drop the link", body: "Pick hangout, birthday or trip. Paste the link where your friends already talk.", sketch: <LinkBox /> },
  { title: "Friends tap and answer", body: "Free days, budget, anything they won't do. No sign-up.", sketch: <DateBoxes /> },
  { title: "Pick from options that work", body: "You get two or three that suit everyone. The group votes.", sketch: <Ballot /> },
  { title: "Lock it and go", body: "Everyone gets the details and their share of the cost.", sketch: <Stamp top="Locked" big="Sun 26" size={76} /> },
];

export function HowItWorks() {
  return (
    <Section id="how">
      <H2>How it works</H2>
      <ol className="mt-10 border-b-2 border-ink">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative grid grid-cols-[minmax(0,1fr)] gap-5 border-t-2 border-ink py-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10">
            <div>
              <div className="flex items-baseline gap-3">
                <MarginNumber n={i + 1} />
                <h3 className="font-head text-[20px] font-bold tracking-tight">{s.title}</h3>
              </div>
              <p className="mt-1.5 max-w-[52ch] text-[14px] leading-[1.7] text-muted">{s.body}</p>
            </div>
            <div className="md:w-[300px]">{s.sketch}</div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
