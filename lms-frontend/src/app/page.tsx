// src/app/page.tsx
import Header from "@/components/landing/Header";
import Hero from "@/components/landing/Hero";
import LogosSection from "@/components/landing/LogosSection";
import FeatureSection from "@/components/landing/FeatureSection";
import PricingSection from "@/components/landing/PricingSection";
import CtaSection from "@/components/landing/CtaSection";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      <Header />
      <Hero />
      <LogosSection />
      <FeatureSection />
      <PricingSection />
      <CtaSection />
      <Footer />
    </div>
  );
}
