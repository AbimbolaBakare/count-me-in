import Link from "next/link";
import { button } from "@/components/kit";

export function PrimaryLink({ href, children, size = "lg" }: { href: string; children: React.ReactNode; size?: "sm" | "lg" }) {
  return (
    <Link href={href} className={button("primary", size)}>
      {children}
    </Link>
  );
}

export function SecondaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={button("secondary")}>
      {children}
    </a>
  );
}
