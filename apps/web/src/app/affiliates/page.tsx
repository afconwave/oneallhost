'use client';

import React from 'react';
import { ServiceLandingPage } from '@/components/templates/ServiceLandingPage';

export default function AffiliatesPage() {
  return (
    <ServiceLandingPage
      config={{
        badge: 'Partner & Affiliate Program',
        title: 'Earn Recurring Rewards Referring Oneallhost',
        subtitle:
          'Share domains, cloud hosting, and subdomain staging leases with your audience and earn automated account credits.',
        ctaLabel: 'Open Onepanel Account',
        ctaHref: '/dashboard',
        secondaryLabel: 'Explore Top Deals',
        secondaryHref: '/promos',
        highlights: ['Transparent attribution', 'Fast wallet payouts', 'High-converting local payments'],
        cards: [
          {
            title: 'Built for Creators & Agencies',
            desc: 'Recommend reliable .cm, .com, and cloud plans with local Mobile Money checkout.',
          },
          {
            title: 'Track Referrals in Onepanel',
            desc: 'Monitor signups, active renewals, and credit balances directly inside your account.',
          },
          {
            title: 'Co-Branded Launch Kits',
            desc: 'Use our documentation, pricing tables, and starter kits to onboard clients fast.',
          },
        ],
      }}
    />
  );
}

