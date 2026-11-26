import { H2, Section } from "./Section";

const FAQ = [
  { q: "Do my friends need to download anything?", a: "No. The link opens in their browser." },
  { q: "Does it take payments?", a: "No. It works out who owes what. The money moves however your group already pays each other." },
  { q: "What if two people want totally different things?", a: "It tells you. If no option works for everyone, you'll see who's left out and why, then you decide." },
  { q: "Is my group chat being read?", a: "No. It only sees what people type into the plan, or messages you choose to paste in." },
];

export function Faq() {
  return (
    <Section>
      <H2>Fair questions</H2>
      <div className="mt-8 max-w-[860px] border-t-2 border-ink">
        {FAQ.map((f) => (
          <details key={f.q} className="group border-b border-line">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 font-head text-[18px] font-bold">
              {f.q}
              <span className="text-[24px] leading-none text-pen transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="pb-5 text-[15px] leading-[1.7] text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
