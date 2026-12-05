'use client';

import React from 'react';
import { ServiceLandingPage } from '@/components/templates/ServiceLandingPage';

export default function ResellerSslJoinPage() {
  return (
    <ServiceLandingPage
      config={{
        badge: 'Reseller SSL Program',
        title: 'Wholesale SSL Certificates for Agencies & Hosts',
        subtitle:
          'Provision PositiveSSL, Wildcard, and Organization Validation certificates for your clients at volume rates.',
        ctaLabel: 'Explore Reseller Hosting',
        ctaHref: '/hosting/reseller',
        secondaryLabel: 'View SSL Catalog',
        secondaryHref: '/security/ssl-certificates',
        highlights: ['Automated ACME & validation', '256-bit TLS encryption', '99.9% browser trust'],
        cards: [
          {
            title: 'Margin-Friendly Tiers',
            desc: 'Bundle DV and Wildcard SSL into client hosting packages effortlessly.',
          },
          {
            title: 'Fast DNS-01 Issuance',
            desc: 'Validate certificates automatically through Oneallhost Anycast DNS zones.',
          },
          {
            title: 'Unified Onepanel Billing',
            desc: 'Track expirations, auto-renewals, and client invoices in one place.',
          },
        ],
      }}
    />
  );
}

