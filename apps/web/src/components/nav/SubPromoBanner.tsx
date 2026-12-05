'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CountdownTimer } from '../promos/CountdownTimer';

interface ActiveBannerPromo {
  id: string;
  badgeText: string;
  bannerText: string;
  code: string;
  ctaLabel: string;
  ctaHref: string;
  endsAt: string;
  showBanner: boolean;
  showCountdown: boolean;
}

export const SubPromoBanner: React.FC = () => {
  const [bannerPromo, setBannerPromo] = useState<ActiveBannerPromo | null>(null);
  const [serverNow, setServerNow] = useState<string | undefined>(undefined);
  const [expired, setExpired] = useState(false);

  const loadActivePromo = useCallback(() => {
    fetch('/api/promos/active')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.success && data.bannerPromo) {
          setBannerPromo(data.bannerPromo);
          setServerNow(data.serverNow);
          setExpired(false);
        } else {
          setBannerPromo(null);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadActivePromo();
    const handleRefresh = () => loadActivePromo();
    window.addEventListener('promos-updated', handleRefresh);
    return () => window.removeEventListener('promos-updated', handleRefresh);
  }, [loadActivePromo]);

  if (!bannerPromo || expired) {
    return null;
  }

  return (
    <div className="w-full bg-gradient-to-r from-[#0D3B85] via-[#1B6FC9] to-[#0D3B85] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-6 font-medium">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5 flex-wrap text-center">
        {bannerPromo.badgeText && (
          <span className="px-1.5 py-0.5 rounded bg-[#7CB342] text-white text-[10px] font-bold uppercase tracking-wider shrink-0">
            {bannerPromo.badgeText}
          </span>
        )}
        <span className="font-semibold">{bannerPromo.bannerText}</span>
        {bannerPromo.code && (
          <span className="px-2 py-0.5 rounded bg-white/15 text-white text-[11px] font-bold tracking-wide">
            Code: {bannerPromo.code}
          </span>
        )}
        {bannerPromo.showCountdown && bannerPromo.endsAt && (
          <CountdownTimer
            endsAt={bannerPromo.endsAt}
            serverNow={serverNow}
            compact
            onExpire={() => setExpired(true)}
          />
        )}
        <Link
          href={bannerPromo.ctaHref || '/promos'}
          className="inline-flex items-center gap-1 font-bold underline-offset-2 hover:underline text-[#C5E1A5] shrink-0"
        >
          <span>{bannerPromo.ctaLabel || 'Claim Offer'}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
};
