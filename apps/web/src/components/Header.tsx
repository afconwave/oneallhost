'use client';

import React from 'react';
import { TopAuxiliaryBar } from './nav/TopAuxiliaryBar';
import { MainNav } from './nav/MainNav';
import { SubPromoBanner } from './nav/SubPromoBanner';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-white z-50 relative border-0 shadow-none">
      {/* Tier 1: Namecheap-Style Light Utility Bar (GeoCurrency, Sign in, Cart, Search) */}
      <TopAuxiliaryBar />

      {/* Tier 2: Clean White Main Nav with Full Logo, Floating Badges & Mega-Menu */}
      <MainNav />

      {/* Tier 3: Sub Promo Announcement Strip */}
      <SubPromoBanner />
    </header>
  );
};
