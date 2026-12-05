'use client';

import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

const TESTIMONIALS = [
  {
    company: 'Figma',
    logo: '/images/platform/figma-logo.svg',
    quote:
      'Sub-3-minute Anycast DNS propagation and clean API-driven domain management save our engineering team hours every week.',
    author: 'Serge Nkembe',
    role: 'CTO, Kanza Tech',
    domain: 'kanzatech.cm',
  },
  {
    company: 'Imgur',
    logo: '/images/platform/imgur-logo.svg',
    quote:
      'Native Mobile Money checkout and instant invoice receipts made registering and renewing 30+ client domains effortless.',
    author: 'Aisha Bello',
    role: 'Lead Engineer, PayAfrica',
    domain: 'payafrica.africa',
  },
  {
    company: 'Privacy',
    logo: '/images/platform/privacy-logo.svg',
    quote:
      'Subdomain staging rentals with a 100% conversion rebate let us ship client previews fast without wasting budget.',
    author: 'Michel Eboa',
    role: 'Agency Founder, Douala Devs',
    domain: 'doualadevs.com',
  },
  {
    company: 'Buffer',
    logo: '/images/platform/buffer-logo.svg',
    quote:
      'Free lifetime WHOIS privacy and registrar lock out of the box—no hidden upsells or surprise renewal fees.',
    author: 'Kofi Mensah',
    role: 'DevOps Lead, Ghana Cloud',
    domain: 'ghanacloud.org',
  },
];

export const ReviewsSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const prev = () => setActiveIndex((i) => (i === 0 ? TESTIMONIALS.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === TESTIMONIALS.length - 1 ? 0 : i + 1));
  const active = TESTIMONIALS[activeIndex];

  return (
    <section className="py-14 sm:py-20 bg-[#FAFAF9] border-t border-b border-[#EBEBE7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        {/* 1. Customer Rating Social Proof */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1 text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
            ))}
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111]">
            Rated 4.7 out of 5 by developers &amp; teams
          </h2>
          <p className="text-xs sm:text-sm text-[#6B6E68]">
            Verified infrastructure reliability across ICANN domains, staging leases, and cloud hosting.
          </p>
        </div>

        {/* 2. Trusted the World Over */}
        <div className="space-y-6">
          <h3 className="text-center text-lg sm:text-xl font-extrabold text-[#111111]">
            Trusted the world over
          </h3>

          {/* Partner Logos Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 items-center justify-items-center max-w-2xl mx-auto">
            {TESTIMONIALS.map((item, idx) => (
              <button
                key={item.company}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`p-2 rounded-lg transition-opacity cursor-pointer ${
                  idx === activeIndex ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                }`}
                aria-label={`View ${item.company} testimonial`}
              >
                <img
                  src={item.logo}
                  alt={item.company}
                  className="h-5 sm:h-6 w-auto max-w-[100px] object-contain grayscale"
                  loading="lazy"
                />
              </button>
            ))}
          </div>

          {/* Quote Carousel Card */}
          <div className="relative max-w-3xl mx-auto flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous testimonial"
              className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#DCDDD8] text-[#111111] hover:border-[#0D3B85] hover:text-[#0D3B85] items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex-1 bg-white rounded-2xl border border-[#EBEBE7] p-6 sm:p-10 text-center space-y-5 shadow-2xs">
              <img
                src={active.logo}
                alt={active.company}
                className="h-5 w-auto max-w-[100px] mx-auto opacity-70 grayscale object-contain"
              />
              <blockquote className="text-sm sm:text-base text-[#111111] font-medium leading-relaxed max-w-xl mx-auto">
                &ldquo;{active.quote}&rdquo;
              </blockquote>
              <div className="text-xs text-[#6B6E68]">
                <span className="font-bold text-[#111111]">{active.author}</span>
                <span className="mx-1.5">&middot;</span>
                <span>{active.role}</span>
                <span className="mx-1.5">&middot;</span>
                <span className="font-mono text-[#0D3B85]">{active.domain}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={next}
              aria-label="Next testimonial"
              className="hidden sm:flex w-10 h-10 rounded-full bg-white border border-[#DCDDD8] text-[#111111] hover:border-[#0D3B85] hover:text-[#0D3B85] items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2">
            {TESTIMONIALS.map((item, idx) => (
              <button
                key={item.company}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Select testimonial ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-[#0D3B85]' : 'w-2 bg-[#DCDDD8]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
