'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { useGeoCurrency, formatLocalPrice } from '../../lib/geoCurrency';

type PricingTab = 'websites' | 'domains' | 'vps';

interface PricingCard {
  id: string;
  name: string;
  tagline: string;
  badge?: string;
  featured?: boolean;
  wasUsd: number;
  priceUsd: number;
  unit: string;
  ctaLabel: string;
  href: string;
  highlights: string[];
  whyNote: string;
}

const PRICING_TABS: { id: PricingTab; label: string }[] = [
  { id: 'websites', label: 'Websites & Cloud' },
  { id: 'domains', label: 'Domains & Staging' },
  { id: 'vps', label: 'VPS & Dedicated' },
];

const PLANS_BY_TAB: Record<PricingTab, PricingCard[]> = {
  websites: [
    {
      id: 'starter-cloud',
      name: 'Starter Cloud',
      tagline: 'Everything needed to launch your first website',
      wasUsd: 9.99,
      priceUsd: 4.99,
      unit: '/mo',
      ctaLabel: 'Choose plan',
      href: '/hosting/shared',
      highlights: [
        '10 GB NVMe cloud storage',
        'Automated SSL certificate',
        'Daily cloud backups',
        '1-click WordPress ready',
        '24/7 engineering support',
      ],
      whyNote: 'Great for personal sites, portfolios, and early MVPs.',
    },
    {
      id: 'pro-cloud',
      name: 'Pro Cloud',
      tagline: 'Built for growing businesses, agencies & stores',
      badge: 'Special offer · Most popular',
      featured: true,
      wasUsd: 24.99,
      priceUsd: 12.99,
      unit: '/mo',
      ctaLabel: 'Choose plan',
      href: '/hosting/shared',
      highlights: [
        '50 GB NVMe multi-region storage',
        'Staging environments & clones',
        'Free SSL + Site Shield WAF',
        'Node.js, Python & PHP runtimes',
        'Free zero-downtime migration',
      ],
      whyNote: 'Best balance of speed, staging flexibility, and multi-site capacity.',
    },
    {
      id: 'reseller-nebula',
      name: 'Nebula Reseller',
      tagline: 'Run your own white-label hosting agency with WHM',
      wasUsd: 39.99,
      priceUsd: 19.99,
      unit: '/mo',
      ctaLabel: 'Choose plan',
      href: '/hosting/reseller',
      highlights: [
        '25 isolated cPanel accounts',
        'Full WHM reseller control',
        'Private custom nameservers',
        'Softaculous 1-click installer',
        'Priority infrastructure SLA',
      ],
      whyNote: 'Designed for studios and resellers managing client accounts.',
    },
  ],
  domains: [
    {
      id: 'staging-lease',
      name: 'Subdomain Staging',
      tagline: 'Short-term project staging with 100% purchase rebate',
      wasUsd: 3.99,
      priceUsd: 0.99,
      unit: '/24h',
      ctaLabel: 'Lease staging',
      href: '/domains/rentals',
      highlights: [
        '100% credited to domain buy',
        '24h, 7d, or 30d flexible terms',
        'Instant Anycast CNAME/A routing',
        'Pre-provisioned 256-bit HTTPS',
        'Zero long-term commitment',
      ],
      whyNote: 'Ideal for client demos, hackathons, and pre-launch testing.',
    },
    {
      id: 'icann-domain',
      name: 'Domain Pro (.COM / .CM)',
      tagline: 'Full ICANN ownership across 400+ global & African TLDs',
      badge: 'Best value · Free privacy',
      featured: true,
      wasUsd: 19.99,
      priceUsd: 13.99,
      unit: '/yr',
      ctaLabel: 'Search domain',
      href: '/domains/domain-name-search',
      highlights: [
        'Free lifetime WHOIS privacy',
        'Sub-3-minute Anycast DNS',
        'Registrar transfer lock & EPP',
        'DNSSEC & zone editor in Onepanel',
        'MTN MoMo, Orange, Card & USDT',
      ],
      whyNote: 'Full ownership with transparent renewals and zero privacy upsells.',
    },
    {
      id: 'domain-transfer',
      name: 'Inbound Domain Transfer',
      tagline: 'Consolidate domains in Onepanel with +1 year added',
      wasUsd: 15.99,
      priceUsd: 11.99,
      unit: '/transfer',
      ctaLabel: 'Transfer domain',
      href: '/domains/transfer',
      highlights: [
        '+1 full year added to expiry',
        'Zero-downtime DNS preservation',
        'Bulk multi-domain transfers',
        'Free lifetime WHOIS privacy',
        'Auto-debit wallet protection',
      ],
      whyNote: 'Move domains out of expensive registrars without downtime.',
    },
  ],
  vps: [
    {
      id: 'kvm-1',
      name: 'KVM Edge 1',
      tagline: 'Dedicated KVM compute for APIs and microservices',
      wasUsd: 24.99,
      priceUsd: 14.99,
      unit: '/mo',
      ctaLabel: 'Explore VPS',
      href: '/hosting/vps',
      highlights: [
        '2 vCPU dedicated KVM',
        '4 GB ECC RAM · 60 GB NVMe',
        'Full root SSH access',
        'Automated snapshots',
        'DDoS-shielded Anycast IP',
      ],
      whyNote: 'Clean starting node for Docker, Node.js, or Go backends.',
    },
    {
      id: 'kvm-2',
      name: 'KVM Edge Pro',
      tagline: 'High-throughput compute for production SaaS & DBs',
      badge: 'Recommended · High IOPS',
      featured: true,
      wasUsd: 49.99,
      priceUsd: 29.99,
      unit: '/mo',
      ctaLabel: 'Explore VPS',
      href: '/hosting/vps',
      highlights: [
        '4 vCPU dedicated KVM',
        '8 GB ECC RAM · 160 GB NVMe',
        'Unmetered edge bandwidth',
        'Automated daily off-site backups',
        'Private VPC & firewall rules',
      ],
      whyNote: 'Built for production workloads needing consistent latency.',
    },
    {
      id: 'dedicated',
      name: 'Dedicated Bare-Metal',
      tagline: 'Single-tenant hardware with isolated NVMe RAID',
      wasUsd: 149.0,
      priceUsd: 99.0,
      unit: '/mo',
      ctaLabel: 'View Dedicated',
      href: '/hosting/dedicated-servers',
      highlights: [
        'Dedicated physical CPU cores',
        '32+ GB RAM · NVMe RAID',
        'Dedicated IPv4/IPv6 block',
        'Hardware KVM / IPMI access',
        '99.99% infrastructure SLA',
      ],
      whyNote: 'Maximum control for high-compliance or heavy compute.',
    },
  ],
};

const DEAL_CARDS = [
  {
    tag: 'DOMAINS',
    title: 'Claim .com, .cm & 400+ TLDs with free privacy',
    desc: 'Sub-3-minute Anycast DNS & local Mobile Money checkout.',
    href: '/domains/domain-name-search',
    img: '/images/hostinger/menu-products.png',
  },
  {
    tag: 'STAGING LEASES',
    title: 'Rent staging subdomains with 100% rebate',
    desc: 'Test live from $0.99 and convert rent into domain credit.',
    href: '/domains/rentals',
    img: '/images/hostinger/card-templates.png',
  },
  {
    tag: 'WORDPRESS & APPS',
    title: 'Business Starter Kit & Cameroon RCCM',
    desc: 'Domain, professional email, WordPress & legal registration.',
    href: '/apps/business-starter-kit',
    img: '/images/hostinger/card-wordpress.png',
  },
  {
    tag: 'VPS & CLOUD',
    title: 'Save on NVMe Cloud & KVM VPS plans',
    desc: 'Automated backups, SSL, and zero-downtime migrations.',
    href: '/hosting/vps',
    img: '/images/hostinger/menu-developers.png',
  },
];

export const ProductOffersSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PricingTab>('websites');
  const { geoConfig } = useGeoCurrency();

  const plans = PLANS_BY_TAB[activeTab];
  const activeTabIdx = PRICING_TABS.findIndex((t) => t.id === activeTab);

  return (
    <div>
      {/* Bright Deep Navy Trust & Pricing Band */}
      <div className="bg-[#071736] text-white">
        <div className="border-y border-white/10 py-5 px-4 sm:px-6 bg-[#091F44]/70">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-center sm:justify-between gap-4 sm:gap-8 text-xs font-bold uppercase tracking-wider text-blue-200">
            <span>ICANN Compliant</span>
            <span>400+ TLDs</span>
            <span>&lt;3m Anycast DNS</span>
            <span>100% Staging Rebate</span>
            <span>MTN &amp; Orange Money</span>
            <span>24/7 Support</span>
          </div>
        </div>

        {/* 3-Column Pricing Section */}
        <section id="pricing" className="py-16 sm:py-24 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto space-y-10">
            <div className="text-center space-y-5">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
                Secure your deal before it&apos;s gone
              </h2>

              {/* Smooth Sliding Pill Switcher */}
              <div className="relative inline-grid grid-cols-3 p-1 rounded-full bg-white/10 border border-white/15">
                <div
                  aria-hidden="true"
                  className="absolute top-1 bottom-1 left-1 rounded-full bg-[#1B6FC9] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: 'calc((100% - 8px) / 3)',
                    transform: `translateX(${activeTabIdx * 100}%)`,
                  }}
                />
                {PRICING_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`relative z-10 px-3 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      activeTab === t.id ? 'text-white' : 'text-blue-100 hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-xs text-blue-100">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#9CCC65]" /> Free SSL &amp; Anycast DNS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#9CCC65]" /> 100% staging rebate
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#9CCC65]" /> 24/7 engineering support
                </span>
              </div>
            </div>

            {/* 3 Pricing Cards (High-Contrast Oneallhost Navy & Blue) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-2xl p-6 sm:p-8 flex flex-col justify-between transition-all ${
                    plan.featured
                      ? 'bg-[#0D3B85] border-2 border-[#60A5FA] shadow-2xl shadow-[#1B6FC9]/25'
                      : 'bg-[#0D2146] border border-white/15'
                  }`}
                >
                  <div className="space-y-5">
                    <div className="space-y-2">
                      {plan.badge && (
                        <span className="inline-block px-3 py-1 rounded-full bg-[#7CB342] text-[#071736] text-[11px] font-extrabold">
                          {plan.badge}
                        </span>
                      )}
                      <h3 className="text-xl font-extrabold text-white">{plan.name}</h3>
                      <p className="text-xs text-blue-100/85">{plan.tagline}</p>
                    </div>

                    <div className="pt-2">
                      <div className="text-xs text-blue-200/70 line-through">
                        {formatLocalPrice(plan.wasUsd, geoConfig.currencyCode)}
                      </div>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-3xl sm:text-4xl font-extrabold text-white">
                          {formatLocalPrice(plan.priceUsd, geoConfig.currencyCode)}
                        </span>
                        <span className="text-xs text-blue-200">{plan.unit}</span>
                      </div>
                    </div>

                    <Link
                      href={plan.href}
                      className={`w-full h-11 rounded-full text-xs sm:text-sm font-bold inline-flex items-center justify-center transition-colors ${
                        plan.featured
                          ? 'bg-white text-[#091F44] hover:bg-blue-50'
                          : 'bg-[#1B6FC9] hover:bg-white hover:text-[#091F44] text-white'
                      }`}
                    >
                      {plan.ctaLabel}
                    </Link>

                    <ul className="space-y-2.5 pt-3 border-t border-white/15 text-xs text-blue-50">
                      {plan.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#9CCC65] shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/15 text-[11px] text-blue-100/80">
                    <span className="font-bold text-white">Why this plan?</span> {plan.whyNote}
                  </div>
                </div>
              ))}
            </div>

            {/* Bright Oneallhost Blue Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#0D3B85] to-[#1B6FC9] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/20 shadow-lg">
              <div className="space-y-1">
                <div className="text-base sm:text-lg font-extrabold text-white">
                  Not sure which domain, staging lease, or hosting tier fits?
                </div>
                <p className="text-xs text-blue-100">
                  Browse all 400+ TLD rates, hosting specs, and current bundle savings.
                </p>
              </div>
              <Link
                href="/promos"
                className="px-6 py-2.5 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-xs font-extrabold shrink-0 text-center transition-colors"
              >
                Explore All Offers
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Crisp Light "Explore more deals" Section (Un-cropped aspect-[16/10] Cards) */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-[#FAFAF9] border-b border-[#EBEBE7]">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
              Explore more deals
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6E68]">
              Domains, staging leases, cloud hosting, and starter tools tailored for fast launches.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {DEAL_CARDS.map((card) => (
              <Link
                key={card.tag}
                href={card.href}
                className="group arrow-slide-link rounded-2xl bg-white border border-[#EBEBE7] hover:border-[#1B6FC9] overflow-hidden flex flex-col justify-between transition-all shadow-2xs hover:shadow-md"
              >
                <div>
                  <div className="aspect-[16/10] bg-[#EFF5FC] overflow-hidden relative">
                    <img
                      src={card.img}
                      alt={card.title}
                      className="w-full h-full object-cover object-top tint-oneallhost-blue group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#091F44]/90 text-[10px] font-extrabold uppercase tracking-wider text-[#9CCC65]">
                      {card.tag}
                    </span>
                  </div>
                  <div className="p-5 space-y-2">
                    <h3 className="text-base font-extrabold text-[#111111] leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#6B6E68] leading-relaxed">{card.desc}</p>
                  </div>
                </div>

                <div className="px-5 pb-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0D3B85]">
                  <span>Explore</span>
                  <span className="w-6 overflow-hidden inline-flex items-center">
                    <span className="arrow-slide-track inline-flex items-center gap-6 -ml-9">
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
