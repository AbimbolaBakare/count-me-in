import { H2, Section } from "./Section";

const NOTES = [
  { term: "The agent", detail: "Calls a date solver and a budget checker instead of guessing the maths." },
  { term: "What it knows", detail: "Hand-picked spots, travel guides, and what each group liked last time." },
  { term: "MCP and WebMCP", detail: "One shared core behind the website, a remote MCP server and the browser tools." },
];

export function BuildNotes() {
  return (
    <Section id="notes" className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
      <div>
        <H2>Build notes</H2>
        <p className="mt-5 text-[19px] leading-[1.55] text-muted">
          I&apos;m Abimbola, a software engineer in Lagos. I built Count Me In because my friends and I can never get a plan out of the chat.
        </p>
        <p className="mt-4 text-[19px] leading-[1.55] text-muted">The code is public. So are the eval results.</p>
        <a
          href="https://github.com/AbimbolaBakare"
          className="mt-6 inline-flex items-center gap-1 text-[17px] font-semibold text-link underline underline-offset-4"
        >
          See the repo <span aria-hidden>→</span>
        </a>
      </div>
      <dl className="divide-y divide-line border-y border-line">
        {NOTES.map((n) => (
          <div key={n.term} className="grid gap-1 py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
            <dt className="font-display text-[18px] font-bold">{n.term}</dt>
            <dd className="text-[16px] leading-[1.55] text-muted">{n.detail}</dd>
          </div>
        ))}
        <div className="grid gap-1 py-5 sm:grid-cols-[160px_1fr] sm:gap-6">
          <dt className="font-display text-[18px] font-bold">Evals</dt>
          <dd>
            <span className="inline-block rounded-lg border-2 border-dashed border-danger px-3 py-1 text-[14px] font-semibold text-danger">
              TODO: results go here after the first run on Claude and Gemini
            </span>
          </dd>
        </div>
      </dl>
    </Section>
  );
}
