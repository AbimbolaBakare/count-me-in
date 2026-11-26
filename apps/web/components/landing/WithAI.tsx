import { H2, Section } from "./Section";

function Form({ title, tag, children }: { title: string; tag: string; children: React.ReactNode }) {
  return (
    <article className="border border-line bg-card">
      <header className="flex items-baseline justify-between gap-3 border-b-2 border-ink px-5 py-3">
        <h3 className="font-head text-[17px] font-bold">{title}</h3>
        <span className="text-[11px] tracking-wide text-muted uppercase">{tag}</span>
      </header>
      <div className="space-y-4 p-5 text-[14px] leading-[1.7]">{children}</div>
    </article>
  );
}

export function WithAI() {
  return (
    <Section id="ai">
      <H2 className="max-w-[20ch]">Most friends just tap the link. Some will ask their AI.</H2>
      <p className="mt-5 max-w-[60ch] text-[16px] leading-[1.7] text-muted">
        Both work. It&apos;s the same plan either way, and nothing gets locked or sent without a person saying yes.
      </p>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2">
        <Form title="From Claude, or any MCP app" tag="Form MCP">
          <p className="text-muted">Connect Count Me In once. Then plan in plain words.</p>
          <div>
            <p className="text-[12px] text-muted">You asked</p>
            <p className="font-hand text-[20px] leading-snug text-pen">plan a game night with the beach crew next week, keep it cheap</p>
          </div>
          <div>
            <p className="text-[12px] text-muted">It did</p>
            <p>Started &ldquo;Game night&rdquo;. Here&apos;s the link for the group. I&apos;ll tell you once everyone&apos;s answered.</p>
          </div>
        </Form>
        <Form title="From your browser's assistant" tag="Form WebMCP">
          <p className="text-muted">The plan page exposes WebMCP tools, so a browser agent can vote and RSVP for you.</p>
          <p>Your assistant wants to RSVP &ldquo;I&apos;m in&rdquo; for Beach, Sun 26th.</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="min-w-40 border-b-2 border-ink pb-0.5 font-hand text-[22px] text-pen">Sam K.</p>
              <p className="mt-1 text-[11px] text-muted">Signed by a person, not the agent</p>
            </div>
            <div className="flex gap-2" aria-hidden>
              <span className="grid h-11 place-items-center bg-pen px-4 font-head text-[14px] font-bold text-on-pen">Allow</span>
              <span className="grid h-11 place-items-center border-2 border-ink px-4 font-head text-[14px] font-bold">Not now</span>
            </div>
          </div>
        </Form>
      </div>
    </Section>
  );
}
