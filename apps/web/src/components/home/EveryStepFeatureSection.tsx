'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, ShieldCheck, Rocket, Headphones } from 'lucide-react';

type ToolTab = 'build' | 'grow' | 'manage';

const TOOL_TABS: { id: ToolTab; label: string }[] = [
  { id: 'build', label: 'Build' },
  { id: 'grow', label: 'Grow' },
  { id: 'manage', label: 'Manage' },
];

const TOOL_SHOWCASE: Record<
  ToolTab,
  {
    headline: string;
    desc: string;
    ctaLabel: string;
    href: string;
    image: string;
    highlights: string[];
  }
> = {
  build: {
    headline: 'You direct. Launch your site & domain fast.',
    desc: 'Register your domain or lease a staging subdomain, spin up WordPress or NVMe Cloud, and publish with automated SSL.',
    ctaLabel: 'Start with Business Starter Kit',
    href: '/apps/business-starter-kit',
    image: '/images/platform/buy-a-domain.svg',
    highlights: ['Instant Anycast DNS', '100% Staging Lease Rebate', 'Free Lifetime WHOIS Privacy'],
  },
  grow: {
    headline: 'Convert visitors and look credible everywhere.',
    desc: 'Add @yourdomain.com business email, optimize local SEO with Relate tools, and register your brand legally.',
    ctaLabel: 'Explore Growth Tools',
    href: '/relate',
    image: '/images/platform/boost-performance.svg',
    highlights: ['Business Email (@domain)', 'SEO & Brand Monitoring', 'Cameroon RCCM Registration'],
  },
  manage: {
    headline: 'Control domains, DNS, billing & SSL in Onepanel.',
    desc: 'Edit zone records, lock transfers, fund your wallet with Mobile Money, and download PDF tax receipts in seconds.',
    ctaLabel: 'Open Onepanel',
    href: '/dashboard',
    image: '/images/platform/find-a-hosting.svg',
    highlights: ['Live DNS Zone Editor', 'Auto-Debit Renewals', 'MTN MoMo & Orange Money'],
  },
};

const STEPS = [
  {
    title: 'Buy a domain',
    desc: 'Register a domain name and create your online identity. Secure .com, .cm, .africa, and 400+ extensions—or transfer an existing domain with +1 year added.',
    linkText: 'Discover all domain extensions',
    href: '/domains/domain-name-search',
    image: '/images/platform/buy-a-domain.svg',
  },
  {
    title: 'Find the right hosting for your domain',
    desc: 'Choose from Shared Cloud, Managed WordPress, VPS, or Subdomain Staging leases with a 100% conversion rebate toward your permanent domain.',
    linkText: 'Choose a hosting plan',
    href: '/hosting/shared',
    image: '/images/platform/find-a-hosting.svg',
  },
  {
    title: 'Add professional email',
    desc: 'Look credible and send from @yourwebsite.com with built-in webmail, calendar sync, and automated DKIM/SPF/DMARC enforcement.',
    linkText: 'Get business email',
    href: '/hosting/email',
    image: '/images/platform/add-email.svg',
  },
  {
    title: 'Security for you and your customers',
    desc: 'Protect every route with automated SSL certificates, lifetime WHOIS privacy, DDoS-resilient Anycast DNS, and proactive malware defense.',
    linkText: 'Explore security tools',
    href: '/security',
    image: '/images/platform/security.svg',
  },
  {
    title: 'Boost performance with our apps',
    desc: 'Accelerate growth with our Business Starter Kit, AI design tools, SEO utilities, and Cameroon RCCM business registration workflows.',
    linkText: 'Explore Business Apps',
    href: '/apps',
    image: '/images/platform/boost-performance.svg',
  },
];

const WHY_US = [
  {
    title: 'Privacy and security',
    desc: 'Free lifetime WHOIS privacy masking, registrar transfer lock, and 2FA protect every domain from day one.',
    icon: ShieldCheck,
    linkText: 'Website security',
    href: '/security',
  },
  {
    title: 'Your business online',
    desc: 'Transparent pricing in USD, XAF, XOF, NGN, and local Mobile Money settlement—built so teams scale without friction.',
    icon: Rocket,
    linkText: 'Explore services',
    href: '/hosting',
  },
  {
    title: 'Customer service',
    desc: 'Real engineers available 24/7 for DNS propagation, hosting migrations, and SSL configuration.',
    icon: Headphones,
    linkText: 'Support Team',
    href: '/help-center/live-chat',
  },
];

const RESOURCE_CARDS = [
  {
    title: '24/7 Live Support',
    desc: 'Chat with knowledgeable specialists anytime for DNS, SSL, or hosting help.',
    cta: 'Go to Support',
    href: '/help-center/live-chat',
    banner: '/images/platform/card-support.svg',
  },
  {
    title: 'Discover our blog & guides',
    desc: 'Explore tutorials, TLD launch updates, and step-by-step architecture playbooks.',
    cta: 'Read Blog',
    href: '/blog',
    banner: '/images/platform/card-discover.svg',
  },
  {
    title: 'Transfer to Oneallhost',
    desc: 'Move your existing domains and cPanel hosting with zero downtime and +1 year free.',
    cta: 'Start Transfer',
    href: '/domains/transfer',
    banner: '/images/platform/card-transfer.svg',
  },
];

export const EveryStepFeatureSection: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolTab>('build');
  const tool = TOOL_SHOWCASE[activeTool];
  const activeIdx = TOOL_TABS.findIndex((t) => t.id === activeTool);

  return (
    <div className="bg-white text-[#111111] font-sans">
      {/* 1. Hostinger-Style "Tools for every online project" with Sliding Pill Tabs */}
      <section className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center space-y-5">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111111]">
            Tools for every online project
          </h2>

          <div className="relative inline-grid grid-cols-3 p-1 rounded-full bg-[#F3F4F1] border border-[#EBEBE7]">
            <div
              aria-hidden="true"
              className="absolute top-1 bottom-1 left-1 rounded-full bg-black transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                width: 'calc((100% - 8px) / 3)',
                transform: `translateX(${activeIdx * 100}%)`,
              }}
            />
            {TOOL_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTool(t.id)}
                className={`relative z-10 px-6 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  activeTool === t.id ? 'text-white' : 'text-[#4B5563] hover:text-[#111111]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Split Showcase */}
        <div className="rounded-3xl bg-[#EFF5FC] border border-[#DCE8F8] p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-[#111111] leading-tight">
              {tool.headline}
            </h3>
            <p className="text-sm text-[#4B5563] leading-relaxed">{tool.desc}</p>
            <ul className="space-y-1.5 text-xs font-semibold text-[#0D3B85]">
              {tool.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1B6FC9]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                href={tool.href}
                className="arrow-slide-link inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold transition-colors"
              >
                <span>{tool.ctaLabel}</span>
                <span className="w-5 overflow-hidden inline-flex items-center">
                  <span className="arrow-slide-track inline-flex items-center gap-6 -ml-9">
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </span>
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <img
              src={tool.image}
              alt={tool.headline}
              className="w-full max-w-xs sm:max-w-sm h-auto"
              loading="lazy"
            />
          </div>
        </div>

        {/* 2-Column Soft Ice-Blue Control Cards with Extracted Visuals */}
        <div className="space-y-4">
          <h3 className="text-xl sm:text-2xl font-extrabold text-[#111111] text-center">
            Want more hands-on control?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Link
              href="/wordpress"
              className="group rounded-2xl bg-[#EFF5FC] hover:bg-[#E4EFFC] border border-[#DCE8F8] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#1B6FC9]">
                    WordPress Cloud
                  </div>
                  <h4 className="text-lg font-extrabold text-[#111111]">Hosting for WordPress</h4>
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    1-click optimized WordPress stacks with edge caching and free migration.
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#0D3B85] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#DCE8F8] bg-white">
                <img
                  src="/images/hostinger/card-wordpress.png"
                  alt="Hosting for WordPress"
                  className="w-full h-full object-cover object-top tint-oneallhost-blue"
                  loading="lazy"
                />
              </div>
            </Link>

            <Link
              href="/domains/rentals"
              className="group rounded-2xl bg-[#EFF5FC] hover:bg-[#E4EFFC] border border-[#DCE8F8] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-colors overflow-hidden"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#4E7525]">
                    100% Rebate
                  </div>
                  <h4 className="text-lg font-extrabold text-[#111111]">Subdomain Staging Leases</h4>
                  <p className="text-xs sm:text-sm text-[#4B5563]">
                    Deploy staging apps in seconds and credit 100% of rent toward your full domain.
                  </p>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#0D3B85] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#DCE8F8] bg-white">
                <img
                  src="/images/hostinger/card-templates.png"
                  alt="Subdomain Staging Leases"
                  className="w-full h-full object-cover object-top tint-oneallhost-blue"
                  loading="lazy"
                />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Namecheap-Style "Every Step to Online Success" */}
      <section className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 border-t border-[#EBEBE7]">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-2">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#111111]">
            Every step to online success
          </h2>
          <p className="text-xs sm:text-sm text-[#6B6E68]">
            Domain name registration is only the beginning
          </p>
        </div>

        <div className="space-y-16 sm:space-y-20">
          {STEPS.map((item, idx) => {
            const isEven = idx % 2 === 1;
            return (
              <div
                key={item.title}
                className={`flex flex-col md:flex-row items-center gap-8 sm:gap-12 ${
                  isEven ? 'md:flex-row-reverse' : ''
                }`}
              >
                <div className="w-full md:w-1/2 flex justify-center shrink-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full max-w-xs sm:max-w-sm h-auto"
                    loading="lazy"
                  />
                </div>

                <div className="w-full md:w-1/2 space-y-3.5 text-center md:text-left">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#555555] leading-relaxed">{item.desc}</p>
                  <div className="pt-1">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D3B85] hover:text-[#1B6FC9] hover:underline"
                    >
                      <span>{item.linkText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Why Oneallhost + Unleash Your Full Potential */}
      <section className="py-16 bg-[#FAFAF9] border-t border-[#EBEBE7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-16">
          <div>
            <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
                Why Oneallhost
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6E68]">
                Simple — it&apos;s all about you
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {WHY_US.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.title}
                    className="bg-white p-7 rounded-2xl border border-[#EBEBE7] flex flex-col justify-between space-y-5 shadow-2xs"
                  >
                    <div className="space-y-3">
                      <div className="w-11 h-11 rounded-xl bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-[#111111]">{card.title}</h3>
                      <p className="text-xs sm:text-sm text-[#6B6E68] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>

                    <Link
                      href={card.href}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D3B85] hover:text-[#1B6FC9] hover:underline"
                    >
                      <span>{card.linkText}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
                Unleash your full potential
              </h2>
              <p className="text-xs sm:text-sm text-[#6B6E68]">
                Extra support and knowledge is waiting for you
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {RESOURCE_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="bg-white rounded-2xl border border-[#EBEBE7] overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="h-36 bg-[#F3F4F1] overflow-hidden">
                      <img
                        src={card.banner}
                        alt={card.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <h3 className="text-lg font-extrabold text-[#111111]">{card.title}</h3>
                      <p className="text-xs sm:text-sm text-[#6B6E68] leading-relaxed">
                        {card.desc}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    <Link
                      href={card.href}
                      className="w-full h-10 px-4 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center transition-colors"
                    >
                      {card.cta}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
