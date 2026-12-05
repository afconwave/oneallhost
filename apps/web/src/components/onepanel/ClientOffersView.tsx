'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Tag, ArrowRight, Copy, Check } from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';
import { CountdownTimer } from '@/components/promos/CountdownTimer';

interface PromoOffer {
  id: string;
  code: string;
  title: string;
  bannerText: string;
  badgeText: string;
  discountType: 'percent' | 'fixed_usd';
  discountValue: number;
  endsAt: string;
  showCountdown: boolean;
  ctaHref: string;
}

export const ClientOffersView: React.FC = () => {
  const [offers, setOffers] = useState<PromoOffer[]>([]);
  const [serverNow, setServerNow] = useState<string | undefined>(undefined);
  const [totalRebateUsd, setTotalRebateUsd] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const headers = clientAuthHeaders();
    Promise.all([
      fetch('/api/promos/active').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/users/rentals', { headers }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([promoData, rentalData]) => {
        if (promoData?.success && Array.isArray(promoData.promos)) {
          setOffers(promoData.promos);
          setServerNow(promoData.serverNow);
        }
        if (Array.isArray(rentalData?.rentals)) {
          const sum = rentalData.rentals.reduce(
            (acc: number, r: any) => acc + Number(r.rebateCreditUsd || r.priceUsd || 0),
            0
          );
          setTotalRebateUsd(sum);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleCopy = (id: string, code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-2xl font-extrabold text-[#111111] tracking-tight">
          My Offers &amp; Staging Rebates
        </h1>
        <p className="text-xs text-[#6B6E68] mt-1">
          Live active promotional campaigns and accrued staging rental credits on your account.
        </p>
      </div>

      <div className="bg-gradient-to-r from-[#0D3B85] to-[#1E56B0] text-white p-6 rounded-md flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-[#9CCC65]" />
            <h2 className="text-base font-bold text-white">Staging Rebate Credit Balance</h2>
          </div>
          <p className="text-xs text-blue-100">
            Rent paid on developer staging subdomains accrues here toward permanent domain registrations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-2xl font-black text-white">${totalRebateUsd.toFixed(2)} USD</div>
            <div className="text-[10px] text-blue-200">Verified Credits</div>
          </div>
          <Link href="/dashboard/rentals">
            <button
              type="button"
              className="h-9 px-4 bg-white text-[#0D3B85] hover:bg-gray-100 font-bold text-xs rounded-md transition-colors cursor-pointer"
            >
              View Staging Leases
            </button>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-md border border-[#EBEBE7] p-8 text-center text-xs text-[#6B6E68]">
          Loading active promotions...
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white rounded-md border border-[#EBEBE7] p-8 text-center space-y-2">
          <div className="text-sm font-bold text-[#111111]">No active promotional codes at the moment</div>
          <p className="text-xs text-[#6B6E68]">
            When an administrator activates a promo campaign, it appears here automatically with live countdowns.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-md border border-[#EBEBE7] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 bg-[#EFF5FC] text-[#0D3B85] text-[10px] font-bold uppercase tracking-wider">
                    {offer.badgeText}
                  </span>
                  <span className="text-xs font-extrabold text-[#4E7525]">
                    {offer.discountType === 'percent'
                      ? `${offer.discountValue}% OFF`
                      : `$${offer.discountValue.toFixed(2)} OFF`}
                  </span>
                </div>
                <h2 className="text-base font-extrabold text-[#111111]">{offer.title}</h2>
                <p className="text-xs text-[#6B6E68] leading-relaxed">{offer.bannerText}</p>
                {offer.showCountdown && (
                  <div className="pt-1">
                    <CountdownTimer endsAt={offer.endsAt} serverNow={serverNow} />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#F3F4F1] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => handleCopy(offer.id, offer.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#F9FAFB] border border-[#E5E7EB] text-xs font-bold text-[#111111] cursor-pointer"
                >
                  <span>{offer.code}</span>
                  {copiedId === offer.id ? (
                    <Check className="w-3.5 h-3.5 text-[#4E7525]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#6B6E68]" />
                  )}
                </button>
                <Link
                  href={`/checkout?promo=${encodeURIComponent(offer.code)}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0D3B85] hover:underline"
                >
                  <span>Use Code</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

