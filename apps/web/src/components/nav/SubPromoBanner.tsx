'use client';

import React from 'react';
import Link from 'next/link';

export const SubPromoBanner: React.FC = () => {
  return (
    <div className="w-full bg-gradient-to-r from-[#091F44] via-[#0D3B85] to-[#1B6FC9] text-white text-[11px] sm:text-xs py-2 px-3 sm:px-4 text-center font-semibold leading-snug border-b border-white/10">
      <Link
        href="/promos"
        className="hover:underline inline-flex items-center justify-center gap-2 flex-wrap"
      >
        <span className="px-2 py-0.5 rounded-full bg-[#7CB342] text-[#071736] text-[10px] font-black uppercase tracking-wider">
          SALE
        </span>
        <span>
          Claim .cm &amp; .com domains + 100% Subdomain Staging Rebates &amp; Free Business Starter Kit
        </span>
        <span className="text-[#9CCC65] font-bold inline-flex items-center gap-1">
          <span>View deals</span>
          <i className="fa-solid fa-arrow-right text-[10px]" />
        </span>
      </Link>
    </div>
  );
};
