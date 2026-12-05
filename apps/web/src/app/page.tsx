import React from 'react';
import { Header } from '../components/Header';
import { HeroSection } from '../components/home/HeroSection';
import { ProductOffersSection } from '../components/home/ProductOffersSection';
import { EveryStepFeatureSection } from '../components/home/EveryStepFeatureSection';
import { AiBentoSection } from '../components/home/AiBentoSection';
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
        {/* 1. Dark Black + Oneallhost Blue Hero & Search */}
        <HeroSection />

        {/* 2. Press Bar, 3-Col Dark Pricing & 4-Col Offer Cards */}
        <ProductOffersSection />

        {/* 3. White/Ice-Blue Tools Showcase & Namecheap Steps */}
        <EveryStepFeatureSection />

        {/* 4. Dark Infrastructure Co-Pilot Bento & Power Cards */}
        <AiBentoSection />

        {/* 5. Light Testimonials, Payments, Newsletter & FAQs */}
        <ReviewsSection />
        <SupportedPaymentMethodsSection />
        <NewsletterSection />
        <FaqSection />

        {/* 6. Dark Pre-Footer CTA with Oneallhost Blue Glow */}
        <PreFooterCtaSection />
      </main>

      <Footer />
    </div>
  );
}
