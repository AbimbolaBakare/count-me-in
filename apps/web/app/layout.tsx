import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Kalam, Schibsted_Grotesk } from "next/font/google";
import { appUrl } from "@/lib/format";
import { PALETTE, THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const schibsted = Schibsted_Grotesk({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-schibsted", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });
const kalam = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-kalam", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(appUrl("/")),
  title: { default: "Count Me In", template: "%s · Count Me In" },
  description: "Drop one link. Everyone marks when they're free and what they can spend.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: PALETTE.light.paper,
};


export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${schibsted.variable} ${plexMono.variable} ${kalam.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh font-mono text-ink antialiased">{children}</body>
    </html>
  );
}
