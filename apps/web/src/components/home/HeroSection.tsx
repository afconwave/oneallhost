'use client';

import React, { useState } from 'react';
import { DomainSearchBar } from '../domains/DomainSearchBar';
import { useGeoCurrency, formatLocalPrice } from '../../lib/geoCurrency';

export const HeroSection: React.FC = () => {
  const [mode, setMode] = useState<'register' | 'transfer'>('register');
  const { geoConfig } = useGeoCurrency();

  return (
    <section
      id="domains"
      className="hero-cta-group relative w-full overflow-hidden bg-gradient-to-br from-[#071736] via-[#091F44] to-[#0D3B85] text-white min-h-[calc(100svh-152px)] flex items-center py-6 sm:py-8"
    >
      {/* Extracted Hero Backdrop (Tinted to Oneallhost Blue) */}
      <img
        src="/images/hero/hero-backdrop.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-50 tint-oneallhost-blue"
      />

      {/* Luminous Oneallhost Blue Radial Overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(55% 60% at 20% 80%, rgba(27, 111, 201, 0.45) 0%, transparent 70%), radial-gradient(55% 60% at 80% 75%, rgba(27, 111, 201, 0.45) 0%, transparent 70%), linear-gradient(to bottom, rgba(7,23,54,0.5) 0%, rgba(9,31,68,0.2) 55%, rgba(7,23,54,0.7) 100%)',
        }}
      />

      {/* Left Floating 3D Metallic % Prop */}
      <img
        src="/images/hero/percent-3d.png"
        alt=""
        aria-hidden="true"
        style={{ left: '10%', top: '52%', width: '14%', maxWidth: '180px', aspectRatio: '0.707' }}
        className="hidden lg:block pointer-events-none select-none absolute z-[1] object-contain opacity-90 tint-oneallhost-blue hero-prop-left"
      />

      {/* Right Floating 3D Metallic % Prop */}
      <img
        src="/images/hero/percent-3d.png"
        alt=""
        aria-hidden="true"
        style={{ left: '90%', top: '52%', width: '13%', maxWidth: '170px', aspectRatio: '0.709' }}
        className="hidden lg:block pointer-events-none select-none absolute z-[1] object-contain opacity-90 tint-oneallhost-blue hero-prop-right"
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Domain Search Bar + Register / Transfer Toggle */}
        <div className="space-y-2.5 text-center">
          <div className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/20">
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`px-4 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#1B6FC9] text-white shadow-xs'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMode('transfer')}
              className={`px-4 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                mode === 'transfer'
                  ? 'bg-[#1B6FC9] text-white shadow-xs'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              Transfer
            </button>
          </div>

          <DomainSearchBar mode={mode} variant="dark-glass" />
        </div>

        {/* Clean Minimal Headline + Price Line + CTA */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.1]">
            Make more online, <span className="italic text-[#9CCC65]">for less</span>
          </h1>

          <p className="text-sm sm:text-base font-semibold text-blue-100">
            from {formatLocalPrice(0.99, geoConfig.currencyCode)} staging &middot;{' '}
            {formatLocalPrice(4.99, geoConfig.currencyCode)}/mo cloud
          </p>

          <div className="pt-1">
            <a
              href="#pricing"
              className="hero-claim-cta w-full sm:w-auto px-8 py-3 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-sm font-extrabold transition-all shadow-lg inline-flex items-center justify-center"
            >
              Claim deal
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
