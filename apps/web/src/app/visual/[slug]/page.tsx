'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { ServiceLandingPage, ServiceLandingConfig } from '@/components/templates/ServiceLandingPage';

const VISUAL_MAP: Record<string, ServiceLandingConfig> = {
  'site-maker': {
    badge: 'Visual · Site Maker',
    title: 'Launch a Responsive Website in Minutes',
    subtitle: 'Create fast, mobile-ready landing pages and connect them directly to your Oneallhost domain.',
    ctaLabel: 'Explore Visual Suite',
    ctaHref: '/visual',
    secondaryLabel: 'Pick a Domain',
    secondaryHref: '/domains/domain-name-search',
    highlights: ['Mobile-first layouts', 'Instant SSL included', 'Zero code required'],
    cards: [
      { title: 'Clean Templates', desc: 'Start with modern layouts built for conversion and speed.' },
      { title: 'One-Click Domain Connect', desc: 'Publish directly to your apex domain or staging subdomain.' },
      { title: 'SEO Metadata Built-In', desc: 'Configure titles, descriptions, and social previews effortlessly.' },
    ],
  },
  'font-generator': {
    badge: 'Visual · Font Maker',
    title: 'Brand Typography & Font Pairing Studio',
    subtitle: 'Discover crisp web font pairings for headings, UI interfaces, and marketing materials.',
    ctaLabel: 'Explore Visual Suite',
    ctaHref: '/visual',
    highlights: ['Web-safe & variable fonts', 'Contrast checked', 'CSS-ready pairings'],
    cards: [
      { title: 'Display + Body Pairings', desc: 'Test headline and body hierarchy before writing CSS.' },
      { title: 'Multilingual Support', desc: 'Verify Latin, French, and international character coverage.' },
      { title: 'Brand Cohesion', desc: 'Match typography directly to your logo and color tokens.' },
    ],
  },
  'business-name-generator': {
    badge: 'Visual · Business Name Generator',
    title: 'AI Business Name & Domain Idea Generator',
    subtitle: 'Generate memorable startup names and check live .com, .cm, and .africa domain availability.',
    ctaLabel: 'Search Domains Live',
    ctaHref: '/domains/domain-name-search',
    highlights: ['Instant availability check', 'Short & memorable names', 'TLD suggestions'],
    cards: [
      { title: 'Industry-Tailored Ideas', desc: 'Explore brandable names across tech, commerce, and services.' },
      { title: 'Live Registry Verification', desc: 'Avoid unavailable names by checking domain status in real time.' },
      { title: 'Staging Lease Ready', desc: 'Reserve a staging subdomain while finalizing your full brand.' },
    ],
  },
  'card-maker': {
    badge: 'Visual · Business Card Maker',
    title: 'Digital & Print Business Card Maker',
    subtitle: 'Design crisp business cards featuring your Oneallhost domain, business email, and QR code.',
    ctaLabel: 'Explore Visual Suite',
    ctaHref: '/visual',
    highlights: ['Print-ready PDF', 'QR code to your domain', 'Consistent brand colors'],
    cards: [
      { title: 'Custom Brand Layouts', desc: 'Match your card colors and logo to your online identity.' },
      { title: 'Instant QR Routing', desc: 'Link cards straight to your website or digital profile.' },
      { title: 'Team Consistency', desc: 'Generate matching cards for every team member.' },
    ],
  },
};

export default function VisualSlugPage() {
  const params = useParams();
  const slug = String(params?.slug || 'site-maker').toLowerCase();
  const config = VISUAL_MAP[slug] || VISUAL_MAP['site-maker'];
  return <ServiceLandingPage config={config} />;
}

