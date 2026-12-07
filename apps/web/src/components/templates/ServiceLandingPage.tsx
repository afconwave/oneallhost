'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { Header } from '@/components/layout';
import { Footer } from '@/components/layout';

export interface ServiceLandingConfig {
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  highlights: string[];
  cards: { title: string; desc: string }[];
}

export const ServiceLandingPage: React.FC<{ config: ServiceLandingConfig }> = ({ config }) => {
  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans">
      <Header />

      {/* Clean Brand Hero */}
      <section className="bg-gradient-to-br from-[#091F44] via-[#0D3B85] to-[#1B6FC9] text-white py-14 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#7CB342]/20 border border-[#7CB342]/40 text-[#C5E1A5] text-xs font-extrabold uppercase tracking-wider">
            {config.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            {config.title}
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
            {config.subtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href={config.ctaHref}
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-white text-[#091F44] hover:bg-[#FAFAF9] font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{config.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            {config.secondaryLabel && config.secondaryHref && (
              <Link
                href={config.secondaryHref}
                className="w-full sm:w-auto h-11 px-6 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center transition-colors"
              >
                {config.secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Highlights & Feature Grid */}
      <main className="flex-1 py-14 sm:py-20 px-4 sm:px-6 bg-[#FAFAF9]">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="bg-white rounded-2xl border border-[#EBEBE7] p-6 sm:p-8 flex flex-wrap items-center justify-center gap-4 sm:gap-8">
            {config.highlights.map((item) => (
              <div key={item} className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#111111]">
                <CheckCircle2 className="w-4 h-4 text-[#7CB342] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {config.cards.map((card) => (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-[#EBEBE7] p-6 space-y-3 shadow-2xs"
              >
                <div className="w-10 h-10 rounded-xl bg-[#EBF3FE] text-[#0D3B85] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="text-base font-extrabold text-[#111111]">{card.title}</h2>
                <p className="text-xs sm:text-sm text-[#6B6E68] leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

