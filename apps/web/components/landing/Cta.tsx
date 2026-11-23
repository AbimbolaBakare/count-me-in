import Link from "next/link";

const CHIPS = [
  { text: "I'm in", className: "left-[6%] top-[12%] -rotate-6" },
  { text: "count me in", className: "right-[6%] top-[22%] rotate-[5deg]" },
  { text: "see you there", className: "bottom-[10%] left-[14%] rotate-[3deg]" },
];

export function Cta() {
  return (
    <section id="start" className="reveal mx-auto max-w-[1180px] px-4 py-20 sm:px-6 md:py-32">
      <div className="relative overflow-hidden rounded-[40px] bg-accent px-6 py-24 text-center text-on-accent md:py-32">
        {CHIPS.map((c) => (
          <span
            key={c.text}
            className={`absolute hidden rounded-full bg-on-accent px-4 py-2 text-[15px] font-semibold text-on-night shadow-lg sm:inline-block ${c.className}`}
            aria-hidden
          >
            {c.text}
          </span>
        ))}
        <h2 className="font-display text-[clamp(56px,11vw,128px)] leading-[0.92] font-extrabold tracking-[-0.045em]">So, who&apos;s in?</h2>
        <p className="mx-auto mt-6 max-w-[30ch] text-[19px] leading-[1.5]">Start the plan. Drop the link. Let the replies roll in.</p>
        <Link
          href="/new"
          className="lift mt-9 inline-flex h-14 items-center rounded-full bg-on-accent px-8 text-[17px] font-semibold text-on-night"
        >
          Start a plan
        </Link>
      </div>
    </section>
  );
}
