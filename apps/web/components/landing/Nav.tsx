import Link from "next/link";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PrimaryLink } from "./Buttons";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#plans", label: "Plans" },
  { href: "#ai", label: "With AI" },
  { href: "#notes", label: "Build notes" },
];

export function Nav() {
  return (
    <header className="fade-up sticky top-0 z-30 border-b border-line/60 bg-bg/75 backdrop-blur-md">
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" aria-label="Count Me In home">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-7 text-[15px] font-medium text-muted lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="transition-colors hover:text-text">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <PrimaryLink href="/new" size="sm">
            Start a plan
          </PrimaryLink>
        </div>
      </nav>
    </header>
  );
}
