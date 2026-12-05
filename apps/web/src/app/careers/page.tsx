'use client';

import React from 'react';
import { StorefrontSlugPage } from '@/components/templates/StorefrontSlugPage';

export default function CareersPage() {
  return (
    <StorefrontSlugPage
      config={{
        badge: 'Careers at Oneallhost',
        title: 'Build Cloud & Registry Infrastructure for Africa and Beyond',
        subtitle:
          'We are a remote-first engineering and operations team powering ICANN domains, Anycast DNS, and local payment rails.',
        ctaLabel: 'Contact Our Team',
        ctaHref: '/help-center/live-chat',
        secondaryLabel: 'About Oneallhost',
        secondaryHref: '/about',
        highlights: ['Remote-first culture', 'High-scale DNS & cloud', 'Developer-centric tooling'],
        cards: [
          {
            title: 'Infrastructure & SRE',
            desc: 'Architect resilient Anycast DNS nodes, WHM clusters, and edge telemetry.',
          },
          {
            title: 'Full-Stack Engineering',
            desc: 'Build Next.js interfaces, Onepanel workflows, and instant payment integrations.',
          },
          {
            title: 'Customer Engineering',
            desc: 'Help founders, agencies, and enterprises migrate and scale safely online.',
          },
        ],
      }}
    />
  );
}

