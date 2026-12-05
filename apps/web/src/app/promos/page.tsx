'use client';

import React from 'react';
import { StorefrontSlugPage, SlugPageConfig } from '@/components/templates/StorefrontSlugPage';

const CONFIG: SlugPageConfig = {
  badge: 'Promotions & Deals',
  title: 'Current Domain, Hosting & Staging Savings',
  subtitle:
    'Save on .com, .cm, .store registrations, 100% staging lease rebates, and zero-downtime domain transfers.',
  ctaLabel: 'Search Promo Domains',
  ctaHref: '/domains/domain-name-search',
  secondaryLabel: 'Open Onepanel Offers',
  secondaryHref: '/dashboard/my-offers',
  highlights: ['Up to 66% off select TLDs', '100% Staging Rental Rebates', '+1 Year Free on Domain Transfers'],
  cards: [
    {
      title: 'Subdomain Staging Rebates',
      desc: 'Every franc or dollar paid on staging leases converts into checkout credit when you register your full domain.',
    },
    {
      title: 'Transfer & Extend +1 Year',
      desc: 'Bring existing domains to Oneallhost and receive a full 12-month renewal extension with free Anycast DNS.',
    },
    {
      title: 'Business Starter Bundle',
      desc: 'Combine a custom domain, business email trial, and starter toolkit with instant Mobile Money checkout.',
    },
  ],
};

export default function PromosPage() {
  return <StorefrontSlugPage config={CONFIG} />;
}

