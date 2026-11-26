import { Tally } from "./Tally";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5 text-ink">
      <span className="grid h-8 w-8 place-items-center border-2 border-pen text-pen" aria-hidden>
        <Tally count={5} height={16} label="" />
      </span>
      <span className="font-head text-[18px] font-extrabold tracking-tight">count me in</span>
    </span>
  );
}
