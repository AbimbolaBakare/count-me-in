import { H2, Section } from "./Section";

export function WithAI() {
  return (
    <Section id="ai">
      <H2 className="max-w-[20ch]">Most friends just tap the link. Some will ask their AI.</H2>
      <p className="mt-5 max-w-[52ch] text-[19px] leading-[1.55] text-muted">
        Both work. It&apos;s the same plan either way, and nothing gets locked or sent without a person saying yes.
      </p>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <article className="rounded-[28px] border border-line bg-surface p-6 sm:p-8">
          <h3 className="font-display text-[24px] font-bold tracking-tight">From Claude, or any app that supports MCP</h3>
          <p className="mt-2 text-[16px] text-muted">Connect Count Me In once. Then plan in plain words.</p>
          <div className="mt-6 space-y-3">
            <p className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-panel px-4 py-3 text-[15px] leading-snug">
              plan a game night with the beach crew next week, under 10k each
            </p>
            <p className="max-w-[90%] rounded-2xl rounded-tl-md bg-text px-4 py-3 text-[15px] leading-snug text-bg">
              Started &ldquo;Game night&rdquo;. Here&apos;s the link for the group. I&apos;ll tell you once everyone&apos;s answered.
            </p>
          </div>
        </article>
        <article className="rounded-[28px] border border-line bg-surface p-6 sm:p-8">
          <h3 className="font-display text-[24px] font-bold tracking-tight">From your browser&apos;s assistant</h3>
          <p className="mt-2 text-[16px] text-muted">The plan page exposes WebMCP tools, so a browser agent can vote and RSVP for you.</p>
          <div className="mt-6 rounded-2xl border border-line bg-panel p-5">
            <p className="text-[15px] leading-snug">
              Your assistant wants to RSVP &ldquo;I&apos;m in&rdquo; for Beach, Sun 26th.
            </p>
            <div className="mt-4 flex gap-2" aria-hidden>
              <span className="rounded-full bg-accent px-4 py-2 text-[14px] font-semibold text-on-accent">Allow</span>
              <span className="rounded-full border border-line px-4 py-2 text-[14px] font-semibold">Not now</span>
            </div>
          </div>
        </article>
      </div>
    </Section>
  );
}
