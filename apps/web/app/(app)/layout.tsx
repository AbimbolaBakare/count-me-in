import Link from "next/link";
import { Logo } from "@/components/register/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-paper flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
        <div className="app-page flex h-16 items-center justify-between">
          <Link href="/" aria-label="Count Me In home">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="app-page w-full flex-1 pt-4 pb-6">{children}</main>
    </div>
  );
}
