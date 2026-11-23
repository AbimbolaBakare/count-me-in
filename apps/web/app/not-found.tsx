import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center px-4">
      <Link href="/" aria-label="Count Me In home">
        <Logo />
      </Link>
      <h1 className="mt-10 font-display text-4xl font-extrabold tracking-tight">That link doesn&apos;t work</h1>
      <p className="mt-3 text-lg text-muted">Ask whoever sent it for a fresh one.</p>
      <Link href="/" className="lift mt-8 inline-flex h-12 w-fit items-center rounded-full bg-accent px-6 font-semibold text-on-accent">
        Go home
      </Link>
    </main>
  );
}
