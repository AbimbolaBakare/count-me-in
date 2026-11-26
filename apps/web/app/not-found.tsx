import Link from "next/link";
import { button } from "@/components/kit";
import { MarginNote } from "@/components/register/Marks";
import { Logo } from "@/components/register/Logo";

export default function NotFound() {
  return (
    <main className="app-page flex min-h-dvh flex-col justify-center">
      <Link href="/" aria-label="Count Me In home">
        <Logo />
      </Link>
      <h1 className="mt-10 font-head text-[40px] leading-[1.02] font-extrabold tracking-[-0.03em]">That link doesn&apos;t work</h1>
      <p className="mt-3 text-[15px] text-muted">Ask whoever sent it for a fresh one.</p>
      <MarginNote className="mt-4">Wrong page in the register.</MarginNote>
      <Link href="/" className={`${button("primary", "md")} mt-8 w-fit`}>
        Go home
      </Link>
    </main>
  );
}
