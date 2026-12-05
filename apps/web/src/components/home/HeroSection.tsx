'use client';

import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { DomainSearchBar } from '../domains/DomainSearchBar';
import { useGeoCurrency, formatLocalPrice } from '../../lib/geoCurrency';

export const HeroSection: React.FC = () => {
  const [mode, setMode] = useState<'register' | 'transfer'>('register');
  const { geoConfig } = useGeoCurrency();

  return (
    <section
      id="domains"
      className="hero-cta-group relative w-full overflow-hidden bg-gradient-to-br from-[#071736] via-[#091F44] to-[#0D3B85] text-white pt-8 pb-20 sm:pt-12 sm:pb-28"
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
            'radial-gradient(55% 60% at 20% 80%, rgba(27, 111, 201, 0.45) 0%, transparent 70%), radial-gradient(55% 60% at 80% 75%, rgba(27, 111, 201, 0.45) 0%, transparent 70%), linear-gradient(to bottom, rgba(7,23,54,0.55) 0%, rgba(9,31,68,0.2) 55%, rgba(7,23,54,0.75) 100%)',
        }}
      />

      {/* Left Floating 3D Metallic % Prop (Un-clipped placement) */}
      <img
        src="/images/hero/percent-3d.png"
        alt=""
        aria-hidden="true"
        style={{ left: '11%', top: '56%', width: '16%', maxWidth: '210px', aspectRatio: '0.707' }}
        className="hidden lg:block pointer-events-none select-none absolute z-[1] object-contain opacity-90 tint-oneallhost-blue hero-prop-left"
      />

      {/* Right Floating 3D Metallic % Prop (Un-clipped placement) */}
      <img
        src="/images/hero/percent-3d.png"
        alt=""
        aria-hidden="true"
        style={{ left: '89%', top: '58%', width: '15%', maxWidth: '195px', aspectRatio: '0.709' }}
        className="hidden lg:block pointer-events-none select-none absolute z-[1] object-contain opacity-90 tint-oneallhost-blue hero-prop-right"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* Top Domain Search Bar + Register / Transfer Toggle */}
        <div className="space-y-3 text-center">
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

        {/* Centered Headline + Offer Stack (No Countdown Timer) */}
        <div className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-extrabold text-blue-100">
            <span className="px-2 py-0.5 rounded-full bg-[#7CB342] text-[#071736] text-[10px] font-black uppercase">
              UP TO 66% OFF
            </span>
            <span>Domains, Staging Leases &amp; Cloud Hosting</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
            Make more online, <span className="text-[#9CCC65]">for less</span>
          </h1>

          <p className="text-sm sm:text-base text-blue-100 max-w-xl mx-auto">
            Launch domains, staging subdomains, and cloud hosting with instant Mobile Money, Card &amp; USDT checkout.
          </p>

          <div className="text-sm sm:text-base font-bold text-blue-200">
            from {formatLocalPrice(0.99, geoConfig.currencyCode)} staging &middot;{' '}
            {formatLocalPrice(4.99, geoConfig.currencyCode)}/mo cloud +{' '}
            <span className="text-[#9CCC65]">100% lease rebate</span>
          </div>

          <div className="pt-2 flex flex-col items-center gap-3">
            <a
              href="#pricing"
              className="hero-claim-cta w-full sm:w-auto px-8 py-3.5 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-sm font-extrabold transition-all shadow-lg inline-flex items-center justify-center"
            >
              Claim deal
            </a>
            <div className="inline-flex items-center gap-1.5 text-xs text-blue-100">
              <ShieldCheck className="w-4 h-4 text-[#9CCC65]" />
              <span>Free WHOIS privacy &middot; Sub-3-min Anycast DNS &middot; 100% Staging Rebate</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
