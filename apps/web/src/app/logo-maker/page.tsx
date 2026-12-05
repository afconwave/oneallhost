'use client';

import React from 'react';
import { ServiceLandingPage } from '@/components/templates/ServiceLandingPage';

export default function LogoMakerPage() {
  return (
    <ServiceLandingPage
      config={{
        badge: 'Visual Brand Tools',
        title: 'AI Logo & Brand Identity Maker',
        subtitle:
          'Generate clean brand marks, color palettes, and launch assets alongside your Oneallhost domain.',
        ctaLabel: 'Open Visual Design Suite',
        ctaHref: '/visual',
        secondaryLabel: 'Business Starter Kit',
        secondaryHref: '/apps/business-starter-kit',
        highlights: ['Vector-ready brand marks', 'Color & font pairings', 'Paired with domain search'],
        cards: [
          {
            title: 'Instant Concept Generation',
            desc: 'Preview typography, icons, and brand palettes tailored to your company name.',
          },
          {
            title: 'Web & Social Ready',
            desc: 'Export clean assets sized for headers, favicons, invoices, and social profiles.',
          },
          {
            title: 'All-in-One Launch',
            desc: 'Connect your new brand identity directly to your domain and business email.',
          },
        ],
      }}
    />
  );
}

