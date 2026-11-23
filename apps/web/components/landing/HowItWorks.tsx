import { H2, Section } from "./Section";

const STEPS = [
  { title: "Start a plan, drop the link", body: "Pick hangout, birthday or trip. Paste the link where your friends already talk." },
  { title: "Friends tap and answer", body: "Free days, budget, anything they won't do. No sign-up." },
  { title: "Pick from options that work", body: "You get two or three that suit everyone. The group votes." },
  { title: "Lock it and go", body: "Everyone gets the details and their share of the cost." },
];

export function HowItWorks() {
  return (
    <Section id="how" className="grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div>
        <H2>You&apos;ve been in this chat.</H2>
        <p className="mt-5 max-w-[42ch] text-[19px] leading-[1.55] text-muted">
          Someone says &ldquo;let&apos;s link up&rdquo;. Forty messages later, nobody knows the date. Here&apos;s the shorter version.
        </p>
      </div>
      <ol className="space-y-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex gap-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent font-display text-[18px] font-extrabold text-on-accent" aria-hidden>
              {i + 1}
            </span>
            <div>
              <h3 className="font-display text-[21px] font-bold tracking-tight">{s.title}</h3>
              <p className="mt-1 text-[16px] leading-[1.55] text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
