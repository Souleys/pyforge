import type { Metadata, Viewport } from "next";
import { AboutHeader } from "@/components/about/about-header";
import { AboutHero } from "@/components/about/about-hero";
import { AboutDetails } from "@/components/about/about-details";
import { AboutCta } from "@/components/about/about-cta";
import { AboutFooter } from "@/components/about/about-footer";
import { PYFORGE_URL } from "@/components/about/project";

export const metadata: Metadata = {
  title: "About Pyforge — A lightly gamified Python course by Souleys",
  description:
    "Pyforge is a lightly gamified Python learning course designed to take you from beginner to career ready. Made by Souleys.",
  openGraph: {
    title: "About Pyforge",
    description:
      "A lightly gamified Python learning course designed to take you from beginner to career ready.",
    url: PYFORGE_URL,
  },
};

export const viewport: Viewport = {
  themeColor: "#60c0c0",
};

export default function AboutPage() {
  return (
    <div className="about-theme min-h-screen bg-about-bg font-sans text-about-fg">
      <AboutHeader />
      <main>
        <AboutHero />
        <AboutDetails />
        <AboutCta />
      </main>
      <AboutFooter />
    </div>
  );
}
