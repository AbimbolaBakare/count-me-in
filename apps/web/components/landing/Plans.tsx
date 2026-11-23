import { H2, Section } from "./Section";

type Ticket = {
  kind: string;
  title: string;
  when: string;
  what: string;
  count: string;
  note: string;
  tone: string;
  muted: string;
  tilt: string;
  offset: string;
};

const TICKETS: Ticket[] = [
  {
    kind: "HANGOUT",
    title: "Game night",
    when: "Fri · 7pm",
    what: "Seun's place",
    count: "5 in",
    note: "Found the one evening all five were free.",
    tone: "bg-card text-on-card",
    muted: "text-on-card-muted",
    tilt: "-2deg",
    offset: "md:mt-0",
  },
  {
    kind: "BIRTHDAY",
    title: "Kemi's 30th",
    when: "Sat · 8pm",
    what: "Dinner",
    count: "18 in",
    note: "Bill split already worked out. Nobody's chasing anybody.",
    tone: "bg-accent text-on-accent",
    muted: "text-on-accent/75",
    tilt: "1.5deg",
    offset: "md:mt-16",
  },
  {
    kind: "TRIP",
    title: "Accra, 3 nights",
    when: "Dec 12 to 15",
    what: "Day-by-day plan",
    count: "6 in",
    note: "Costs split: ₵850 each.",
    tone: "bg-night text-on-night",
    muted: "text-on-night-muted",
    tilt: "-1deg",
    offset: "md:mt-6",
  },
];

export function Plans() {
  return (
    <Section id="plans">
      <H2 className="max-w-[18ch]">Game night on Friday or a week in Accra. Same link.</H2>
      <ul className="mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
        {TICKETS.map((t) => (
          <li
            key={t.kind}
            className={`ticket rounded-[28px] p-6 shadow-[0_18px_40px_-28px_rgb(0_0_0/0.4)] ${t.tone} ${t.offset}`}
            style={{ "--tilt": t.tilt } as React.CSSProperties}
          >
            <p className={`text-[12px] font-bold tracking-[0.16em] ${t.muted}`}>{t.kind}</p>
            <h3 className="mt-3 font-display text-[30px] leading-tight font-extrabold tracking-tight">{t.title}</h3>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-current/25 pt-4 text-[15px] font-semibold">
              <span>{t.when}</span>
              <span>{t.what}</span>
              <span>{t.count}</span>
            </div>
            <p className={`mt-4 text-[15px] leading-[1.5] ${t.muted}`}>{t.note}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
