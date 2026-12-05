'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  ArrowRightLeft,
  ShieldCheck,
  Layers,
  Settings2,
  ArrowUpRight,
  Globe,
  Server,
  Cpu,
  Mail,
  Terminal,
} from 'lucide-react';

const BENTO_TILES = [
  {
    id: 'speed',
    label: 'Speed it up',
    icon: Zap,
    img: '/images/hostinger/bento-speed.png',
    headline: 'Sub-3-minute Anycast DNS & Edge Caching',
    desc: 'Propagate A, AAAA, CNAME, and MX records worldwide in minutes while Supersonic CDN accelerates static and dynamic routes.',
    ctaLabel: 'Explore Supersonic CDN',
    href: '/supersonic-cdn',
  },
  {
    id: 'migrate',
    label: 'Migrate',
    icon: ArrowRightLeft,
    img: '/images/hostinger/bento-migrate.png',
    headline: 'Zero-Downtime Domain & cPanel Migrations',
    desc: 'Transfer domains with +1 year added automatically, or let our engineers move your cPanel files, databases, and mailboxes free.',
    ctaLabel: 'Start Migration',
    href: '/hosting/migrate',
  },
  {
    id: 'security',
    label: 'DNS & SSL',
    icon: ShieldCheck,
    img: '/images/hostinger/bento-fix.png',
    headline: 'Automated HTTPS, WHOIS Privacy & Transfer Lock',
    desc: 'Protect every domain with lifetime WHOIS masking, registrar lock, DNSSEC, and automated SSL certificate provisioning.',
    ctaLabel: 'View Security Suite',
    href: '/security',
  },
  {
    id: 'staging',
    label: 'Staging',
    icon: Layers,
    img: '/images/hostinger/bento-edit.png',
    headline: 'Rent Staging Subdomains with 100% Rebate',
    desc: 'Ship client previews on staging subdomains from $0.99 and convert 100% of rental fees into permanent domain credit.',
    ctaLabel: 'Browse Staging Leases',
    href: '/domains/rentals',
  },
  {
    id: 'manage',
    label: 'Manage',
    icon: Settings2,
    img: '/images/hostinger/bento-manage.png',
    headline: 'Unified Control Inside Onepanel',
    desc: 'Manage domains, DNS zones, hosting plans, wallet auto-debit, and PDF tax receipts from a single unified control panel.',
    ctaLabel: 'Open Onepanel',
    href: '/dashboard',
  },
];

const POWER_CARDS = [
  { label: 'Shared Cloud', desc: 'NVMe hosting & cPanel', href: '/hosting/shared', icon: Server },
  { label: 'VPS Hosting', desc: 'Dedicated KVM root nodes', href: '/hosting/vps', icon: Cpu },
  { label: 'Reseller WHM', desc: 'White-label client accounts', href: '/hosting/reseller', icon: Globe },
  { label: 'Business Email', desc: '@yourdomain.com mailboxes', href: '/hosting/email', icon: Mail },
  { label: 'Dedicated Servers', desc: 'Single-tenant bare metal', href: '/hosting/dedicated-servers', icon: Terminal },
];

export const AiBentoSection: React.FC = () => {
  const [activeId, setActiveId] = useState('manage');
  const activeTile = BENTO_TILES.find((t) => t.id === activeId) || BENTO_TILES[0];

  return (
    <section className="bg-[#071736] text-white py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* 1. Interactive Expanding Bento Showcase */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Your infrastructure co-pilot
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/85">
              Everything you need to migrate, secure, stage, and scale—wired directly into Onepanel.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* 5 Interactive Tiles */}
            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
              {BENTO_TILES.map((tile) => {
                const Icon = tile.icon;
                const isActive = tile.id === activeId;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => setActiveId(tile.id)}
                    className={`p-4 rounded-2xl text-left flex flex-col justify-between gap-4 border transition-all duration-300 ease-in-out cursor-pointer overflow-hidden relative ${
                      isActive
                        ? 'bg-[#1B6FC9] border-[#60A5FA] text-white shadow-lg shadow-[#1B6FC9]/30'
                        : 'bg-[#0D2146] border-white/15 text-blue-100 hover:border-[#60A5FA]/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Icon className={`w-5 h-5 ${isActive ? 'text-white' : 'text-[#60A5FA]'}`} />
                      <span className="w-9 h-9 rounded-lg bg-white/10 p-1 flex items-center justify-center">
                        <img
                          src={tile.img}
                          alt=""
                          aria-hidden="true"
                          className="w-full h-full object-contain tint-oneallhost-blue"
                          loading="lazy"
                        />
                      </span>
                    </div>
                    <span className="text-sm font-bold text-white">{tile.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Expanding Feature Panel with Extracted Backdrop */}
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#60A5FA]/40 p-7 sm:p-10 flex flex-col justify-between gap-6 transition-all duration-300 ease-in-out bg-[#0D3B85]">
              <img
                src="/images/hostinger/bento-active-bg.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-45 tint-oneallhost-blue"
                loading="lazy"
              />
              <div className="relative z-10 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-[#071736]/75 border border-white/20 text-[#9CCC65] text-[11px] font-bold uppercase tracking-wider">
                  {activeTile.label}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  {activeTile.headline}
                </h3>
                <p className="text-sm text-blue-100 leading-relaxed max-w-xl">
                  {activeTile.desc}
                </p>
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <Link
                  href={activeTile.href}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-xs sm:text-sm font-extrabold transition-colors self-start"
                >
                  <span>{activeTile.ctaLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>

                <img
                  src="/images/hostinger/agent-panel.png"
                  alt="Onepanel activity view"
                  className="w-48 sm:w-56 rounded-xl border border-white/20 shadow-2xl object-contain tint-oneallhost-blue hidden sm:block"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. "More power when you need it" 5-Card Row */}
        <div className="space-y-6 pt-6 border-t border-white/15">
          <h3 className="text-xl sm:text-2xl font-extrabold text-white text-center">
            More power when you need it
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {POWER_CARDS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className="group p-5 rounded-2xl bg-[#0D2146] border border-white/15 hover:border-[#60A5FA] flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-[#60A5FA]" />
                    <ArrowUpRight className="w-4 h-4 text-blue-200 group-hover:text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{item.label}</div>
                    <div className="text-xs text-blue-100/80 mt-0.5">{item.desc}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
