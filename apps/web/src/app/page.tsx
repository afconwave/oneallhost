import React from 'react';
import { Header } from '../components/Header';
import { HeroSection } from '../components/home/HeroSection';
import { TopDealsSection } from '../components/home/TopDealsSection';
import { DomainAndStagingSpotlight } from '../components/home/DomainAndStagingSpotlight';
import { EveryStepFeatureSection } from '../components/home/EveryStepFeatureSection';
import { ReliabilityNumbersSection } from '../components/home/ReliabilityNumbersSection';
import { ConfidenceComparisonSection } from '../components/home/ConfidenceComparisonSection';
import { PricingMatrixSection } from '../components/home/PricingMatrixSection';
import { ReviewsSection } from '../components/home/ReviewsSection';
import { SupportedPaymentMethodsSection } from '../components/home/SupportedPaymentMethodsSection';
import { NewsletterSection } from '../components/home/NewsletterSection';
import { FaqSection } from '../components/home/FaqSection';
import { PreFooterCtaSection } from '../components/home/PreFooterCtaSection';
import { Footer } from '../components/Footer';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        {/* 1. Fitted Hero Section */}
        <HeroSection />

        {/* 2. Top Deals & Promotional Matrix */}
        <TopDealsSection />

        {/* 3. Permanent Domains & Subdomain Staging Spotlight */}
        <DomainAndStagingSpotlight />

        {/* 4. Every Step to Online Success Feature Blocks */}
        <EveryStepFeatureSection />

        {/* 5. Infrastructure Reliability Numbers */}
        <ReliabilityNumbersSection />

        {/* 6. Feature Comparison Matrix */}
        <ConfidenceComparisonSection />

        {/* 7. Plans & Pricing Matrix (Restored Original Slot) */}
        <PricingMatrixSection />

        {/* 8. Flowing Partner Logos & Customer Reviews */}
        <ReviewsSection />

        {/* 9. Flowing Supported Mobile Money & Card Payment Methods */}
        <SupportedPaymentMethodsSection />

        {/* 10. Newsletter */}
        <NewsletterSection />

        {/* 11. Frequently Asked Questions Accordion */}
        <FaqSection />

        {/* 12. Bottom Call to Action */}
        <PreFooterCtaSection />
      </main>

      {/* 13. Multi-Column Mega-Footer */}
      <Footer />
    </div>
  );
}
