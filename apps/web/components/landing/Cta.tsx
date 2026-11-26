import Link from "next/link";
import { button } from "@/components/kit";
import { Tick } from "@/components/register/Tick";
import { Section } from "./Section";

export function Cta() {
  return (
    <Section id="start">
      <h2 className="font-head text-[clamp(56px,11vw,128px)] leading-[0.92] font-extrabold tracking-[-0.045em]">So, who&apos;s in?</h2>
      <table className="mt-10 w-full max-w-[720px] border-collapse">
        <tbody>
          <tr className="border-t-2 border-b border-ink border-b-line">
            <th scope="row" className="py-3 text-left font-hand text-[22px] font-bold text-pen">
              You
            </th>
            <td className="w-12 py-3">
              <span className="grid h-9 w-9 place-items-center border-2 border-ink text-pen">
                <Tick size={20} label="in" />
              </span>
            </td>
          </tr>
          <tr className="border-b border-line">
            <th scope="row" className="py-3 text-left font-hand text-[20px] font-normal text-faint">
              your friends go here
            </th>
            <td className="w-12 py-3">
              <span className="block h-9 w-9 border-2 border-ink" aria-label="not yet" />
            </td>
          </tr>
        </tbody>
      </table>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Link href="/new" className={button("primary")}>
          Start a plan
        </Link>
        <p className="text-[14px] text-muted">Start the plan. Drop the link. Let the replies roll in.</p>
      </div>
    </Section>
  );
}
