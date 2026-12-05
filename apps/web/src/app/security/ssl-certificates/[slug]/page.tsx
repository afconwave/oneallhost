'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { ServiceLandingPage, ServiceLandingConfig } from '@/components/templates/ServiceLandingPage';

const SSL_TITLES: Record<string, { title: string; badge: string; desc: string }> = {
  'ssl-com': {
    title: 'SSL.com Enterprise Certificates',
    badge: 'SSL.com Partner',
    desc: 'High-assurance SSL/TLS certificates built for commercial storefronts, APIs, and enterprise portals.',
  },
  'domain-validation': {
    title: 'Domain Validation (DV) SSL Certificates',
    badge: 'Fastest Issuance',
    desc: 'Automated domain-validated HTTPS issued in minutes to encrypt traffic and boost search trust.',
  },
  'organization-validation': {
    title: 'Organization Validation (OV) SSL Certificates',
    badge: 'Business Verified',
    desc: 'Display verified legal organization identity inside your certificate details for higher buyer confidence.',
  },
  'extended-validation': {
    title: 'Extended Validation (EV) SSL Certificates',
    badge: 'Maximum Assurance',
    desc: 'Strict identity vetting designed for banking, fintech, and high-volume ecommerce platforms.',
  },
  'single-domain': {
    title: 'Single Domain SSL Certificates',
    badge: '1 Hostname + www',
    desc: 'Cost-effective 256-bit encryption protecting your primary domain name and www subdomain.',
  },
  wildcard: {
    title: 'Wildcard SSL Certificates (*.yourdomain.com)',
    badge: 'Unlimited Subdomains',
    desc: 'Secure your apex domain and every subdomain under one unified TLS certificate.',
  },
  'multi-domain': {
    title: 'Multi-Domain (SAN) SSL Certificates',
    badge: 'Up to 100 Domains',
    desc: 'Protect multiple domains and hostnames from a single certificate lifecycle in Onepanel.',
  },
};

export default function SslSlugPage() {
  const params = useParams();
  const slug = String(params?.slug || 'domain-validation').toLowerCase();
  const entry = SSL_TITLES[slug] || SSL_TITLES['domain-validation'];

  const config: ServiceLandingConfig = {
    badge: entry.badge,
    title: entry.title,
    subtitle: entry.desc,
    ctaLabel: 'Compare All SSL Certificates',
    ctaHref: '/security/ssl-certificates',
    secondaryLabel: 'Manage SSL in Onepanel',
    secondaryHref: '/dashboard/ssl-certificates',
    highlights: ['256-bit TLS encryption', '99.9% browser compatibility', 'Automated renewal alerts'],
    cards: [
      {
        title: 'Anycast DNS Validation',
        desc: 'Complete DCV records in seconds using Oneallhost Anycast DNS management.',
      },
      {
        title: 'Stronger SEO & Checkout Trust',
        desc: 'Eliminate browser warnings and protect login, API, and Mobile Money checkout flows.',
      },
      {
        title: 'Centralized Lifecycle',
        desc: 'Track issuance and renewal status directly inside Onepanel.',
      },
    ],
  };

  return <ServiceLandingPage config={config} />;
}

