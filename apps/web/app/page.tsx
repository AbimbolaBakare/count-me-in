import Link from "next/link";

export default function Home() {
  return (
    <section className="pt-10">
      <h1 className="text-4xl font-extrabold tracking-tight">
        Plans die in the group chat.
      </h1>
      <p className="mt-4 text-lg text-muted">
        Share one link. Friends tap it, say when they&apos;re free, what they can spend and what&apos;s a
        no-go. You see the date that works.
      </p>
      <Link
        href="/new"
        className="mt-8 flex h-14 items-center justify-center rounded-2xl bg-brand text-lg font-semibold text-brand-ink"
      >
        Start a plan
      </Link>
      <ul className="mt-10 space-y-3 text-base text-muted">
        <li>Hangouts, birthdays and trips</li>
        <li>No app or account for your friends</li>
        <li>Budgets in your currency, kept to yourself</li>
      </ul>
    </section>
  );
}
