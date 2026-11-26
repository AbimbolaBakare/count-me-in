import Link from "next/link";
import { Logo } from "@/components/register/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { button } from "@/components/kit";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#plans", label: "Plans" },
  { href: "#ai", label: "With AI" },
  { href: "#notes", label: "Build notes" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper/95 backdrop-blur-sm">
      <nav aria-label="Main" className="page flex h-[68px] items-center justify-between gap-4">
        <Link href="/" aria-label="Count Me In home">
          <Logo />
        </Link>
        <div className="flex items-center gap-6">
          <ul className="hidden items-center gap-6 text-[14px] lg:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="hover:text-pen hover:underline hover:underline-offset-4">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/new" className={button("primary", "sm")}>
              Start a plan
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
