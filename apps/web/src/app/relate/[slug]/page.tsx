'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { ServiceLandingPage, ServiceLandingConfig } from '@/components/templates/ServiceLandingPage';

const RELATE_MAP: Record<string, ServiceLandingConfig> = {
  seo: {
    badge: 'Growth Tools · SEO',
    title: 'SEO Optimization & Search Visibility',
    subtitle: 'Audit technical health, optimize keywords, and track search rankings for your Oneallhost domains.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    secondaryLabel: 'Check Domain Availability',
    secondaryHref: '/domains/domain-name-search',
    highlights: ['Technical site audits', 'Keyword tracking', 'Local search optimization'],
    cards: [
      { title: 'On-Page Diagnostics', desc: 'Catch missing metadata, slow pages, and crawl issues automatically.' },
      { title: 'Keyword Discovery', desc: 'Find high-intent local and regional search terms your customers use.' },
      { title: 'Competitor Benchmarks', desc: 'Compare domain visibility and backlink momentum over time.' },
    ],
  },
  social: {
    badge: 'Growth Tools · Social',
    title: 'Social Publishing & Campaign Scheduling',
    subtitle: 'Plan, schedule, and measure social campaigns across every channel from one workspace.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    highlights: ['Multi-channel calendar', 'AI post drafts', 'Engagement analytics'],
    cards: [
      { title: 'Unified Content Calendar', desc: 'Schedule launches alongside new domain and product announcements.' },
      { title: 'Brand-Consistent Copy', desc: 'Draft clear campaign updates tailored to each social network.' },
      { title: 'Performance Insights', desc: 'See which posts drive real traffic back to your site.' },
    ],
  },
  reviews: {
    badge: 'Growth Tools · Reviews',
    title: 'Customer Reviews & Reputation Management',
    subtitle: 'Collect verified customer feedback and respond quickly to build trust online.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    highlights: ['Review monitoring', 'Automated alerts', 'Trust widgets'],
    cards: [
      { title: 'Centralized Inbox', desc: 'Track customer ratings across directories in one view.' },
      { title: 'Fast Response Workflows', desc: 'Reply promptly to strengthen buyer confidence.' },
      { title: 'Social Proof Embeds', desc: 'Showcase verified reviews directly on your landing pages.' },
    ],
  },
  ads: {
    badge: 'Growth Tools · Ads',
    title: 'Digital Ad Campaigns Made Simple',
    subtitle: 'Launch targeted search and social campaigns without complex agency overhead.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    highlights: ['Guided campaign setup', 'Budget controls', 'Conversion tracking'],
    cards: [
      { title: 'Smart Targeting', desc: 'Reach buyers searching in your target cities and regions.' },
      { title: 'Clear Spend Caps', desc: 'Stay in full control of daily and monthly ad budgets.' },
      { title: 'ROI Reporting', desc: 'Track clicks, leads, and domain visits cleanly.' },
    ],
  },
  local: {
    badge: 'Growth Tools · Local',
    title: 'Local Directory & Maps Sync',
    subtitle: 'Keep your business name, hours, and phone number accurate across search maps and directories.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    highlights: ['Directory sync', 'Consistent NAP data', 'Local map visibility'],
    cards: [
      { title: 'Single Source of Truth', desc: 'Update hours or contact info once and sync everywhere.' },
      { title: 'Duplicate Suppression', desc: 'Prevent conflicting listings from hurting local search rank.' },
      { title: 'Regional Reach', desc: 'Help nearby customers find your storefront and website fast.' },
    ],
  },
  radar: {
    badge: 'Growth Tools · Brand Monitoring',
    title: 'Brand & Domain Radar Monitoring',
    subtitle: 'Monitor brand mentions, lookalike domain registrations, and trademark signals automatically.',
    ctaLabel: 'Explore Growth Suite',
    ctaHref: '/relate',
    secondaryLabel: 'Protect Your Domain',
    secondaryHref: '/domains/domain-name-search',
    highlights: ['Lookalike domain alerts', 'Brand mention tracking', 'Security insights'],
    cards: [
      { title: 'Impersonation Alerts', desc: 'Spot suspicious domain variants before phishing campaigns start.' },
      { title: 'TLD Coverage Audits', desc: 'See defensive .com, .cm, and .africa registrations to secure.' },
      { title: 'Continuous Watch', desc: 'Stay informed about brand visibility across the web.' },
    ],
  },
};

export default function RelateSlugPage() {
  const params = useParams();
  const slug = String(params?.slug || 'seo').toLowerCase();
  const config = RELATE_MAP[slug] || RELATE_MAP.seo;
  return <ServiceLandingPage config={config} />;
}

