import { AvatarStack, TypingDots } from "@/components/kit";

const CREW = ["Tolu A", "Kemi O", "Dami A", "Seun E"];

function Message({ name, color, text, step }: { name: string; color: string; text: string; step: string }) {
  return (
    <li className={`${step} max-w-[85%]`}>
      <div className="rounded-2xl rounded-tl-md bg-bg px-4 py-2.5 dark:bg-line">
        <p className={`text-[13px] font-semibold ${color}`}>{name}</p>
        <p className="text-[15px] leading-snug">{text}</p>
      </div>
    </li>
  );
}

export function HeroChat() {
  return (
    <div className="relative mx-auto max-w-[460px] pb-24 lg:mr-0">
      <div className="rounded-[28px] border border-line bg-panel p-4 shadow-[0_30px_80px_-40px_rgb(0_0_0/0.45)] sm:p-5">
        <div className="flex items-center gap-3 border-b border-line pb-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent font-display text-[15px] font-extrabold text-on-accent" aria-hidden>
            BC
          </span>
          <div>
            <p className="font-semibold">The Beach Crew</p>
            <p className="text-[13px] text-muted">Tolu, Kemi, Dami, Seun, you +2</p>
          </div>
        </div>
        <ol className="chat-loop mt-4 flex min-h-[340px] flex-col gap-2.5" aria-label="Example group chat">
          <Message step="chat-1" name="Tolu" color="text-tolu" text="beach this weekend?? we keep saying it" />
          <Message step="chat-2" name="Kemi" color="text-kemi" text="I'm in but broke till the 25th" />
          <Message step="chat-3" name="Dami" color="text-dami" text="which day sef? I work Saturday" />
          <li className="chat-4 max-w-[85%] self-end rounded-2xl rounded-tr-md bg-accent px-4 py-2.5 text-[15px] leading-snug text-on-accent">
            ok everyone fill this, 30 seconds: <span className="font-semibold underline underline-offset-2">getcountmein.com/join/beach</span>
          </li>
          <li className="chat-typing" aria-hidden>
            <span className="inline-flex gap-1 rounded-2xl bg-bg px-4 py-3 dark:bg-line">
              <TypingDots />
            </span>
          </li>
          <Message step="chat-5" name="Seun" color="text-seun" text="done. count me in" />
          <li
            className="chat-card absolute right-2 -bottom-2 w-[260px] rounded-3xl bg-card p-5 text-on-card shadow-[0_24px_60px_-24px_rgb(0_0_0/0.5)] sm:-right-6"
            style={{ transform: "rotate(-3deg)" }}
          >
            <p className="text-[12px] font-bold tracking-[0.14em] text-on-card-muted">PLAN LOCKED</p>
            <p className="mt-2 font-display text-[26px] leading-tight font-extrabold tracking-tight">Beach, Sun 26th</p>
            <p className="mt-1 text-[14px] text-on-card-muted">11am · fits everyone&apos;s budget</p>
            <div className="mt-4 flex items-center justify-between">
              <AvatarStack names={CREW} ring="border-card" />
              <span className="text-[14px] font-semibold">7 in</span>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
