'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Copy, Check, Tag } from 'lucide-react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CountdownTimer } from '@/components/promos/CountdownTimer';

interface LivePromoCampaign {
  id: string;
  title: string;
  badgeText: string;
  bannerText: string;
  code: string;
  discountType: 'percent' | 'fixed_usd';
  discountValue: number;
  minOrderUsd: number;
  ctaLabel: string;
  ctaHref: string;
  endsAt: string;
  showCountdown: boolean;
}

export default function PromosPage() {
  const [promos, setPromos] = useState<LivePromoCampaign[]>([]);
  const [serverNow, setServerNow] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/promos/active')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && Array.isArray(data.promos)) {
          setPromos(data.promos);
          setServerNow(data.serverNow);
        } else {
          setPromos([]);
        }
      })
      .catch(() => setPromos([]))
      .finally(() => setIsLoading(false));
  }, []);

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-white text-[#111111] flex flex-col font-sans">
      <Header />

      <section className="bg-gradient-to-br from-[#091F44] via-[#0D3B85] to-[#1B6FC9] text-white py-14 sm:py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#C5E1A5] text-xs font-bold uppercase tracking-wider">
            <Tag className="w-3.5 h-3.5" />
            <span>Live Promotions</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Active Domain &amp; Cloud Promotions
          </h1>
          <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto">
            Apply verified promo codes at checkout for automatic USD and local-currency savings before the timer runs out.
          </p>
        </div>
      </section>

      <main className="flex-1 py-12 px-4 sm:px-6 bg-[#F9FAFB]">
        <div className="max-w-5xl mx-auto">
          {isLoading ? (
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-12 text-center text-sm text-[#6B6E68]">
              Loading active promotions...
            </div>
          ) : promos.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-lg p-10 text-center space-y-4">
              <Tag className="w-8 h-8 text-[#0D3B85] mx-auto" />
              <h2 className="text-xl font-extrabold text-[#091F44]">No Timed Campaigns Running Right Now</h2>
              <p className="text-xs sm:text-sm text-[#6B6E68] max-w-md mx-auto">
                Standard low wholesale rates on .com, .cm, .africa, cloud hosting, and 100% staging rebates remain active every day.
              </p>
              <div className="pt-1 flex justify-center gap-3">
                <Link
                  href="/domains/domain-name-search"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0D3B85] text-white text-xs font-bold hover:bg-[#1B6FC9]"
                >
                  <span>Search Domains</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {promos.map((promo) => (
                <div
                  key={promo.id}
                  className="bg-white border border-[#E5E7EB] rounded-lg p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#EFF5FC] text-[#0D3B85] text-[11px] font-bold uppercase tracking-wider">
                        {promo.badgeText || 'PROMO'}
                      </span>
                      <span className="text-sm font-extrabold text-[#4E7525]">
                        {promo.discountType === 'percent'
                          ? `${promo.discountValue}% OFF`
                          : `$${promo.discountValue.toFixed(2)} OFF`}
                      </span>
                    </div>

                    <h2 className="text-xl font-extrabold text-[#091F44]">{promo.title}</h2>
                    <p className="text-xs sm:text-sm text-[#6B6E68] leading-relaxed">{promo.bannerText}</p>

                    {promo.showCountdown && (
                      <div className="pt-1 flex items-center gap-3 flex-wrap">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B6E68]">
                          Ends in:
                        </span>
                        <CountdownTimer endsAt={promo.endsAt} serverNow={serverNow} />
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#F1F3F5] flex items-center justify-between gap-3 flex-wrap">
                    <button
                      type="button"
                      onClick={() => handleCopy(promo.id, promo.code)}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-[#F9FAFB] border border-[#D1D5DB] text-xs font-bold text-[#111111] hover:border-[#0D3B85] cursor-pointer"
                    >
                      <span>{promo.code}</span>
                      {copiedId === promo.id ? (
                        <Check className="w-3.5 h-3.5 text-[#4E7525]" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-[#6B6E68]" />
                      )}
                    </button>

                    <Link
                      href={`/checkout?promo=${encodeURIComponent(promo.code)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold transition-colors"
                    >
                      <span>{promo.ctaLabel || 'Apply at Checkout'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
