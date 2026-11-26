import type { Metadata } from "next";
import { BuildNotes } from "@/components/landing/BuildNotes";
import { Cta } from "@/components/landing/Cta";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Nav } from "@/components/landing/Nav";
import { Plans } from "@/components/landing/Plans";
import { OldChat } from "@/components/landing/OldChat";
import { WithAI } from "@/components/landing/WithAI";

const DESCRIPTION =
  "Drop one link. Everyone marks when they're free and what they can spend. You get a plan instead of 200 unread messages.";

export const metadata: Metadata = {
  title: { absolute: "Count Me In: plans that leave the group chat" },
  description: DESCRIPTION,
  openGraph: { title: "Count Me In: plans that leave the group chat", description: DESCRIPTION, type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function LandingPage() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <OldChat />
        <HowItWorks />
        <Plans />
        <WithAI />
        <BuildNotes />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
