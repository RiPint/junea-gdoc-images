import { setRequestLocale } from "next-intl/server";
import { getDatabase, findFaqItemsByLocale } from "@junea/database";
import { LandingNavbar } from "./_components/landing-navbar";
import { LandingHero } from "./_components/landing-hero";
import { LandingFeatures } from "./_components/landing-features";
import { LandingGallery } from "./_components/landing-gallery";
import { LandingSteps } from "./_components/landing-steps";
import { LandingFaq } from "./_components/landing-faq";
import { LandingFooter } from "./_components/landing-footer";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const db = getDatabase();
  const faqItems = await findFaqItemsByLocale(db, locale);

  return (
    <main className="min-h-screen bg-cream-50">
      <LandingNavbar />
      <LandingHero />
      <LandingFeatures />
      <LandingGallery />
      <LandingSteps />
      <LandingFaq items={faqItems.map((item) => ({ question: item.question, answer: item.answer }))} />
      <LandingFooter />
    </main>
  );
}
