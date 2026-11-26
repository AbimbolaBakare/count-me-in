import { button } from "@/components/kit";
import { H2, Section } from "./Section";

const NOTES = [
  { term: "The agent", detail: "Calls a date solver and a budget checker instead of guessing the maths." },
  { term: "What it knows", detail: "Hand-picked spots, travel guides, and what each group liked last time." },
  { term: "MCP and WebMCP", detail: "One shared core behind the website, a remote MCP server and the browser tools." },
];

export function BuildNotes() {
  return (
    <Section id="notes" className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
      <div>
        <H2>Build notes</H2>
        <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.7] text-muted">
          I&apos;m Abimbola, a software engineer in Lagos. I built Count Me In because my friends and I can never get a plan out of the chat.
        </p>
        <p className="mt-4 text-[16px] leading-[1.7] text-muted">The code is public. So are the eval results.</p>
        <a href="https://github.com/AbimbolaBakare" className={`${button("link")} mt-3`}>
          See the repo
        </a>
      </div>
      <dl className="border-t-2 border-ink">
        {NOTES.map((n) => (
          <div key={n.term} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[170px_1fr] sm:gap-6">
            <dt className="font-hand text-[20px] text-pen">{n.term}</dt>
            <dd className="text-[14px] leading-[1.7] text-muted">{n.detail}</dd>
          </div>
        ))}
        <div className="grid gap-1 border-b border-line py-4 sm:grid-cols-[170px_1fr] sm:gap-6">
          <dt className="font-hand text-[20px] text-pen">Evals</dt>
          <dd className="text-[14px] font-medium text-red">[TODO: results go here after the first run on Claude and Gemini]</dd>
        </div>
      </dl>
    </Section>
  );
}
