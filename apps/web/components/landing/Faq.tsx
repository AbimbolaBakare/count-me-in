import { H2, Section } from "./Section";

const FAQ = [
  { q: "Do my friends need to download anything?", a: "No. The link opens in their browser." },
  {
    q: "Does it take payments?",
    a: "No. It works out who owes what. The money moves however your group already pays each other.",
  },
  {
    q: "What if two people want totally different things?",
    a: "It tells you. If no option works for everyone, you'll see who's left out and why, then you decide.",
  },
  {
    q: "Is my group chat being read?",
    a: "No. It only sees what people type into the plan, or messages you choose to paste in.",
  },
];

export function Faq() {
  return (
    <Section className="max-w-[860px]">
      <H2>Fair questions</H2>
      <div className="mt-10 divide-y divide-line border-y border-line">
        {FAQ.map((f) => (
          <details key={f.q} className="group py-2">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-display text-[20px] font-bold tracking-tight [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-[20px] leading-none transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="pb-5 text-[17px] leading-[1.55] text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
