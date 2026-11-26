import { MarginNote, Strike } from "@/components/register/Marks";
import { H2, Section } from "./Section";

const MESSAGES: (readonly [string, string] | null)[] = [
  ["Tolu", "beach this weekend?? we keep saying it"],
  ["Maya", "I'm in but broke till the 25th"],
  ["Dami", "which day sef? I work Saturday"],
  ["Jonas", "Sunday then"],
  ["Tolu", "which Sunday"],
  null,
  ["Dami", "so are we going or not"],
];

export function OldChat() {
  return (
    <Section className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <H2>You&apos;ve been in this chat.</H2>
        <p className="mt-5 max-w-[42ch] text-[16px] leading-[1.7] text-muted">
          Someone says &ldquo;let&apos;s link up&rdquo;. Forty messages later, nobody knows the date. Here&apos;s the shorter version.
        </p>
      </div>
      <div>
        <div className="border border-line bg-card p-5">
          <p className="border-b border-line pb-2 text-[12px] text-muted">The Beach Crew · Tuesday</p>
          <ul className="mt-2 space-y-1.5">
            {MESSAGES.map((m, i) =>
              m ? (
                <li key={i} className="flex items-baseline gap-3 text-[14px]">
                  <span className="w-12 shrink-0 font-hand text-[17px] text-pen">{m[0]}</span>
                  <span className="text-muted">
                    <Strike onScroll>{m[1]}</Strike>
                  </span>
                </li>
              ) : (
                <li key={i} className="py-1 text-[12px] text-faint">
                  · · · 34 more messages · · ·
                </li>
              ),
            )}
          </ul>
        </div>
        <div className="mt-3 text-right">
          <MarginNote>40 messages. No date.</MarginNote>
        </div>
      </div>
    </Section>
  );
}
