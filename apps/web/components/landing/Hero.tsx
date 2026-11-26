import Link from "next/link";
import { button } from "@/components/kit";
import { Register, type RegisterRow } from "@/components/register/Register";
import { Stamp } from "@/components/register/Stamp";
import { Strike } from "@/components/register/Marks";
import { Tally } from "@/components/register/Tally";

const COLUMNS = ["Fri 24", "Sat 25", "Sun 26", "Mon 27"];

const ROWS: RegisterRow[] = [
  { id: "Tolu", name: "Tolu", cells: ["yes", "no", "yes", "yes"], trailing: "ok" },
  { id: "Maya", name: "Maya", cells: ["no", "no", "yes", "yes"], trailing: "after 25th" },
  { id: "Dami", name: "Dami", cells: ["yes", { note: "work" }, "yes", "no"], trailing: "ok" },
  { id: "Jonas", name: "Jonas", cells: ["yes", "yes", "yes", "no"], trailing: "ok" },
  { id: "you", name: "You", me: true, cells: ["no", "no", "yes", "yes"], trailing: "ok" },
];

export function Hero() {
  return (
    <section className="page grid grid-cols-[minmax(0,1fr)] items-start gap-12 pt-10 pb-20 md:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-12 lg:pb-28">
      <div>
        <p className="fade-up font-hand text-[22px] text-red" style={{ animationDelay: "0.05s" }}>
          Beta
        </p>
        <h1
          className="fade-up mt-3 font-head text-[clamp(48px,8.5vw,92px)] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance"
          style={{ animationDelay: "0.15s" }}
        >
          Plans that actually leave the group chat.
        </h1>
        <p className="fade-up mt-7 max-w-[44ch] text-[16px] leading-[1.7] text-muted" style={{ animationDelay: "0.5s" }}>
          Drop one link. Everyone marks when they&apos;re free and what they can spend. You get a plan instead of{" "}
          <Strike>200 unread messages</Strike>.
        </p>
        <div className="fade-up mt-8 flex flex-wrap items-center gap-4" style={{ animationDelay: "0.6s" }}>
          <Link href="/new" className={button("primary")}>
            Start a plan
          </Link>
          <a href="#how" className={button("link")}>
            How it works
          </a>
        </div>
        <p className="fade-up mt-6 text-[13px] text-faint" style={{ animationDelay: "0.7s" }}>
          Free while in beta. Your friends don&apos;t need an account.
        </p>
      </div>

      <div className="fade-up relative [contain-intrinsic-size:auto_480px] [content-visibility:auto]" style={{ animationDelay: "0.4s" }}>
        <Register caption="Beach day: who's free?" columns={COLUMNS} rows={ROWS} highlight={2} trailingLabel="Budget" loop />
        <div className="mt-5 flex items-center gap-3 text-pen">
          <Tally count={7} loopFrom={5.6} />
          <span className="loop-show font-hand text-[22px]" style={{ animationDelay: "6.5s" }}>
            7 in
          </span>
        </div>
        <div className="pointer-events-none mt-2 flex justify-end overflow-x-clip py-4 sm:absolute sm:-bottom-8 sm:right-6 sm:mt-0 sm:overflow-visible sm:py-0">
          <Stamp top="Plan locked" big="Sun 26" small="11am · Tarkwa Bay" size={150} loop />
        </div>
      </div>
    </section>
  );
}
