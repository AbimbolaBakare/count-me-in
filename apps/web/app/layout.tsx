import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Count Me In", template: "%s · Count Me In" },
  description: "Turn \"who's in?\" into a locked plan. Nothing for friends to install.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fbf8f3",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh font-sans antialiased">
        <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-4">
          <header className="flex items-center justify-between py-4">
            <Link href="/" className="text-base font-bold tracking-tight">
              Count Me In<span className="text-brand">.</span>
            </Link>
          </header>
          <main className="flex-1 pb-12">{children}</main>
        </div>
      </body>
    </html>
  );
}
