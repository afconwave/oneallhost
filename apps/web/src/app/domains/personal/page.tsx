'use client';

import React from 'react';
import { StorefrontSlugPage } from '@/components/templates/StorefrontSlugPage';

export default function PersonalDomainsPage() {
  return (
    <StorefrontSlugPage
      config={{
        badge: 'Personal Identity',
        title: 'Claim Your Personal Name Domain',
        subtitle:
          'Own yourname.com, .me, or .cm for your portfolio, resume, and custom @yourname.com email.',
        ctaLabel: 'Search Your Name',
        ctaHref: '/domains/domain-name-search',
        secondaryLabel: 'Try Staging Lease First',
        secondaryHref: '/domains/rentals',
        highlights: ['Free lifetime WHOIS privacy', 'Custom email ready', 'Instant DNS forwarding'],
        cards: [
          {
            title: 'Portfolio & Resume Ready',
            desc: 'Point your personal domain to GitHub Pages, Vercel, or Oneallhost cloud in seconds.',
          },
          {
            title: 'Custom Personal Email',
            desc: 'Pair your domain with Private Business Email so every outreach comes from your own brand.',
          },
          {
            title: 'Privacy Masked by Default',
            desc: 'Keep your home address and phone number private with zero extra annual fees.',
          },
        ],
      }}
    />
  );
}

