import { PrimaryLink, SecondaryLink } from "./Buttons";
import { HeroChat } from "./HeroChat";

export function Hero() {
  return (
    <section className="mx-auto grid max-w-[1180px] items-center gap-14 px-4 pt-12 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:pb-32">
      <div>
        <p className="fade-up inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[13px] font-semibold text-soft" style={{ animationDelay: "0.1s" }}>
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden />
          Beta
        </p>
        <h1
          className="fade-up mt-6 font-display text-[clamp(48px,9vw,92px)] leading-[0.95] font-extrabold tracking-[-0.045em] text-balance"
          style={{ animationDelay: "0.2s" }}
        >
          Plans that actually leave the <span className="hl">group chat.</span>
        </h1>
        <p className="fade-up mt-6 max-w-[34ch] text-[19px] leading-[1.5] text-muted md:text-[21px]" style={{ animationDelay: "0.6s" }}>
          Drop one link. Everyone says when they&apos;re free and what they can spend. You get a plan instead of 200 unread messages.
        </p>
        <div className="fade-up mt-9 flex flex-wrap gap-3" style={{ animationDelay: "0.7s" }}>
          <PrimaryLink href="/new">Start a plan</PrimaryLink>
          <SecondaryLink href="#how">How it works</SecondaryLink>
        </div>
        <p className="fade-up mt-5 text-[14px] text-faint" style={{ animationDelay: "0.8s" }}>
          Free while in beta. Your friends don&apos;t need an account.
        </p>
      </div>
      <div className="fade-up" style={{ animationDelay: "0.8s" }}>
        <HeroChat />
      </div>
    </section>
  );
}
