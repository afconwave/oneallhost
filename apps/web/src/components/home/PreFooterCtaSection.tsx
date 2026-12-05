'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export const PreFooterCtaSection: React.FC = () => {
  return (
    <section className="relative bg-gradient-to-br from-[#071736] via-[#091F44] to-[#0D3B85] text-white py-16 sm:py-24 px-4 sm:px-6 overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 75% at 85% 85%, rgba(27, 111, 201, 0.5) 0%, transparent 75%)',
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider text-[#9CCC65]">
            Limited-time offer
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
            Your idea, online. Now&apos;s the time.
          </h2>
          <p className="text-sm text-blue-100 max-w-lg mx-auto md:mx-0">
            Claim your domain, staging lease, or cloud hosting with instant Mobile Money and international card checkout.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center md:justify-start gap-3">
            <Link
              href="/domains/domain-name-search"
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-xs sm:text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Get started now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center transition-colors"
            >
              Open Onepanel
            </Link>
          </div>
        </div>

        <div className="md:col-span-5 flex justify-center">
          <img
            src="/images/hostinger/prefooter-cta.png"
            alt="Launch your website on Oneallhost"
            className="w-full max-w-md max-h-72 object-contain rounded-2xl tint-oneallhost-blue drop-shadow-2xl"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};
