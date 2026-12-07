'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Globe,
  Layers,
  Server,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Plus,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Clock,
  X,
  ArrowRightLeft,
} from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';

interface PromoSlide {
  badge: string;
  title: string;
  sub: string;
  oldPrice: string;
  newPrice: string;
  highlight: string;
  cta: string;
  href: string;
}

const PROMO_SLIDES: PromoSlide[] = [
  {
    badge: 'LIMITED OFFER',
    title: 'Claim your .COM or .CM domain with free WHOIS privacy',
    sub: 'Sub-3-minute Anycast DNS propagation and instant Mobile Money settlement.',
    oldPrice: '$19.99',
    newPrice: '$13.99/yr',
    highlight: '30% off',
    cta: 'Search Domains',
    href: '/domains/domain-name-search',
  },
  {
    badge: '100% REBATE',
    title: 'Launch on Staging Subdomains, apply 100% toward your domain',
    sub: 'Rent staging subdomains for 24h, 7d, or 30d with zero wasted spend.',
    oldPrice: '$3.99',
    newPrice: '$0.99/24h',
    highlight: '100% back',
    cta: 'Lease Staging',
    href: '/domains/rentals',
  },
  {
    badge: 'EARLY ACCESS',
    title: 'High-speed NVMe Cloud Hosting built for Africa & Global edges',
    sub: 'Automated daily backups, SSL certificates, and WHM/cPanel management.',
    oldPrice: '$12.99',
    newPrice: '$4.99/mo',
    highlight: '61% off',
    cta: 'Explore Hosting',
    href: '/dashboard/hosting-list',
  },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export const OnepanelHomeView: React.FC = () => {
  const [userName, setUserName] = useState<string>('');
  const [userProfile, setUserProfile] = useState<any>(null);
  const [domains, setDomains] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [slideIdx, setSlideIdx] = useState(0);
  const [promoDismissed, setPromoDismissed] = useState(false);
  const [migrateBannerDismissed, setMigrateBannerDismissed] = useState(false);

  const [portfolioSearchOpen, setPortfolioSearchOpen] = useState(false);
  const [portfolioQuery, setPortfolioQuery] = useState('');
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [showAllPortfolio, setShowAllPortfolio] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('oneallhost_user_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        setUserName(parsed?.name || parsed?.username?.split('@')[0] || '');
      }
    } catch {}

    Promise.all([
      fetch('/api/users/me', { headers: clientAuthHeaders() }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/users/domains', { headers: clientAuthHeaders() }).then((r) => (r.ok ? r.json() : { domains: [] })),
      fetch('/api/users/rentals', { headers: clientAuthHeaders() }).then((r) => (r.ok ? r.json() : { rentals: [] })),
      fetch('/api/users/invoices', { headers: clientAuthHeaders() }).then((r) => (r.ok ? r.json() : { invoices: [] })),
    ])
      .then(([meData, domData, renData, invData]) => {
        if (meData?.user) {
          setUserProfile(meData.user);
          if (meData.user.name) setUserName(meData.user.name);
        }
        setDomains(Array.isArray(domData?.domains) ? domData.domains : []);
        setRentals(Array.isArray(renData?.rentals) ? renData.rentals : []);
        setInvoices(Array.isArray(invData?.invoices) ? invData.invoices : []);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const expiringDomains = useMemo(
    () => domains.filter((d) => d.status === 'Expiring' || (typeof d.daysLeft === 'number' && d.daysLeft < 60)),
    [domains]
  );

  const actionItems = useMemo(() => {
    const items: {
      id: string;
      severity: 'critical' | 'warning' | 'info';
      title: string;
      desc: string;
      statusLabel: string;
      ctaLabel: string;
      href: string;
    }[] = [];

    if (expiringDomains.length > 0) {
      items.push({
        id: 'expiring',
        severity: 'critical',
        title: `${expiringDomains.length} domain${expiringDomains.length > 1 ? 's' : ''} expiring within 60 days`,
        desc: 'Renew or enable wallet auto-debit to avoid service interruption and registry redemption fees.',
        statusLabel: 'Action needed',
        ctaLabel: 'Review Expiring',
        href: '/dashboard/expiring-soon',
      });
    }

    if (userProfile && !userProfile.twoFactorEnabled) {
      items.push({
        id: '2fa',
        severity: 'warning',
        title: 'Protect your account with Two-Factor Authentication (2FA)',
        desc: 'Prevent unauthorized domain transfers and DNS changes by enabling TOTP verification.',
        statusLabel: 'Recommended',
        ctaLabel: 'Enable 2FA',
        href: '/dashboard/profile',
      });
    }

    if (userProfile && !userProfile.autoDebitEnabled) {
      items.push({
        id: 'autodebit',
        severity: 'info',
        title: 'Enable Auto-Debit wallet protection for seamless renewals',
        desc: 'Automatically settle upcoming renewals from your Onepanel wallet balance.',
        statusLabel: 'Optional',
        ctaLabel: 'Configure Billing',
        href: '/dashboard/billing',
      });
    }

    if (!isLoading && domains.length === 0 && rentals.length === 0) {
      items.push({
        id: 'first-domain',
        severity: 'info',
        title: 'Register your first domain or lease a staging subdomain',
        desc: 'Get started with .com, .cm, or a $0.99 staging lease with 100% conversion rebate.',
        statusLabel: 'Get started',
        ctaLabel: 'Search Domains',
        href: '/domains/domain-name-search',
      });
    }

    return items;
  }, [expiringDomains, userProfile, isLoading, domains.length, rentals.length]);

  useEffect(() => {
    if (actionItems.length > 0 && expandedTaskId === null) {
      setExpandedTaskId(actionItems[0].id);
    }
  }, [actionItems, expandedTaskId]);

  const unifiedPortfolio = useMemo(() => {
    const q = portfolioQuery.trim().toLowerCase();
    const domCards = domains.map((d) => {
      const parts = String(d.name || '').split('.');
      const tld = parts.length > 1 ? `.${parts[parts.length - 1]}` : '.dom';
      return {
        key: `dom-${d.id}`,
        kind: 'domain' as const,
        title: d.name,
        badge: tld,
        subtitle: `Domain · Expires ${d.expiresAt || 'Active'}`,
        primaryAction: { label: 'Manage', href: '/dashboard/domain-list' },
        secondaryAction: { label: 'Add email', href: '/dashboard/private-email' },
      };
    });

    const rentalCards = rentals.map((r) => ({
      key: `rnt-${r.id}`,
      kind: 'rental' as const,
      title: r.subdomain,
      badge: 'STG',
      subtitle: `Staging Lease · Rebate $${Number(r.rebateCreditUsd || r.priceUsd || 0).toFixed(2)}`,
      primaryAction: {
        label: 'Convert',
        href: `/domains/domain-name-search?rebate=${r.rebateCreditUsd || r.priceUsd || 0}&from=${encodeURIComponent(r.subdomain)}`,
      },
      secondaryAction: { label: 'View Leases', href: '/dashboard/rentals' },
    }));

    const combined = [...domCards, ...rentalCards];
    if (!q) return combined;
    return combined.filter(
      (c) => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q)
    );
  }, [domains, rentals, portfolioQuery]);

  const visiblePortfolio = showAllPortfolio ? unifiedPortfolio : unifiedPortfolio.slice(0, 5);
  const slide = PROMO_SLIDES[slideIdx];

  return (
    <div className="space-y-7 max-w-5xl mx-auto">
      {/* 1. Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl font-medium text-[#1D1E20] tracking-tight">
          {getGreeting()}
          {userName ? `, ${userName}!` : '!'}
        </h1>
        <div className="flex items-center gap-3 text-xs text-[#6B6E68]">
          <span>
            <strong className="text-[#111111]">{domains.length}</strong> domains
          </span>
          <span>&middot;</span>
          <span>
            <strong className="text-[#111111]">{rentals.length}</strong> leases
          </span>
          <span>&middot;</span>
          <span>
            <strong className="text-[#111111]">{invoices.length}</strong> invoices
          </span>
        </div>
      </div>

      {/* 2. Hero Promo Carousel (hPanel style in Oneallhost navy gradient) */}
      {!promoDismissed && (
        <section
          role="region"
          aria-label="Promotions"
          className="relative rounded-2xl bg-gradient-to-r from-[#091F44] via-[#0D3B85] to-[#1B6FC9] text-white p-6 sm:p-7 shadow-sm overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setPromoDismissed(true)}
            aria-label="Dismiss promotion"
            className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pr-6">
            <div className="space-y-3 max-w-xl">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#7CB342] text-[#071736] text-[10px] font-black uppercase tracking-wider">
                {slide.badge}
              </span>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-snug">
                {slide.title}
              </h2>
              <p className="text-xs text-blue-100 leading-relaxed">{slide.sub}</p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href={slide.href}
                  className="w-full sm:w-auto px-5 py-2 rounded-full bg-white text-[#091F44] hover:bg-[#FAFAF9] text-xs font-extrabold text-center transition-colors"
                >
                  {slide.cta}
                </Link>
                <div className="flex items-baseline gap-2 text-xs">
                  <span className="line-through text-blue-200/70">{slide.oldPrice}</span>
                  <span className="text-base font-extrabold text-white">{slide.newPrice}</span>
                </div>
              </div>
            </div>

            <div className="hidden md:flex flex-col items-end justify-center shrink-0 text-right">
              <span className="text-[11px] uppercase tracking-wider text-[#9CCC65] font-bold">
                Onepanel Special
              </span>
              <span className="text-3xl lg:text-4xl font-black text-white">{slide.highlight}</span>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="mt-5 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/25 text-xs font-semibold">
              <button
                type="button"
                aria-label="Previous slide"
                onClick={() =>
                  setSlideIdx((i) => (i === 0 ? PROMO_SLIDES.length - 1 : i - 1))
                }
                className="p-0.5 hover:text-[#9CCC65] cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[11px]">
                {slideIdx + 1}/{PROMO_SLIDES.length}
              </span>
              <button
                type="button"
                aria-label="Next slide"
                onClick={() =>
                  setSlideIdx((i) => (i === PROMO_SLIDES.length - 1 ? 0 : i + 1))
                }
                className="p-0.5 hover:text-[#9CCC65] cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. Action Checklist Card ("Get your infrastructure up and running") */}
      {actionItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-[#1D1E20]">
            Get your infrastructure up and running
          </h2>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] divide-y divide-[#EBEBE7] overflow-hidden shadow-2xs">
            {actionItems.map((item) => {
              const isExpanded = expandedTaskId === item.id;
              const isCritical = item.severity === 'critical';
              return (
                <div
                  key={item.id}
                  className={isCritical && isExpanded ? 'bg-red-50/70' : 'bg-white'}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedTaskId(isExpanded ? null : item.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#FAFAF9]/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {isCritical ? (
                        <ShieldAlert className="w-4 h-4 text-red-600 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#0D3B85] shrink-0" />
                      )}
                      <span className="text-xs sm:text-sm font-bold text-[#111111] truncate">
                        {item.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isCritical
                            ? 'bg-red-100 text-red-700'
                            : item.severity === 'warning'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-[#EBF3FE] text-[#0D3B85]'
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#6B6E68] transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-4 pl-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-xs text-[#4B5563] max-w-xl">{item.desc}</p>
                      <Link
                        href={item.href}
                        className={`inline-flex items-center justify-center px-4 py-2 rounded-full text-xs font-bold shrink-0 transition-colors ${
                          isCritical
                            ? 'bg-red-600 hover:bg-red-700 text-white'
                            : 'bg-[#091F44] hover:bg-[#0D3B85] text-white'
                        }`}
                      >
                        {item.ctaLabel}
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Unified Portfolio Card List ("Your business") */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-[#1D1E20]">Your business</h2>

          <div className="flex items-center gap-2 relative">
            {portfolioSearchOpen && (
              <input
                type="text"
                autoFocus
                value={portfolioQuery}
                onChange={(e) => setPortfolioQuery(e.target.value)}
                placeholder="Filter domains or leases..."
                className="h-9 px-3 rounded-full border border-[#DCDDD8] bg-white text-xs text-[#111111] outline-none focus:border-[#0D3B85] w-44 sm:w-56"
              />
            )}

            <button
              type="button"
              onClick={() => setPortfolioSearchOpen(!portfolioSearchOpen)}
              aria-label="Search your portfolio"
              className="w-9 h-9 rounded-full bg-white border border-[#E5E7EB] text-[#111111] hover:border-[#0D3B85] flex items-center justify-center cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setAddMenuOpen(!addMenuOpen)}
                className="h-9 px-4 rounded-full bg-[#091F44] hover:bg-[#0D3B85] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add services</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {addMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setAddMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-[#EBEBE7] p-1.5 z-40 space-y-0.5 text-xs">
                    <Link
                      href="/domains/domain-name-search"
                      onClick={() => setAddMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F8FC] font-semibold text-[#111111]"
                    >
                      <Globe className="w-3.5 h-3.5 text-[#0D3B85]" />
                      <span>Register a Domain</span>
                    </Link>
                    <Link
                      href="/domains/rentals"
                      onClick={() => setAddMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F8FC] font-semibold text-[#111111]"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#7CB342]" />
                      <span>Lease Staging Subdomain</span>
                    </Link>
                    <Link
                      href="/dashboard/hosting-list"
                      onClick={() => setAddMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F8FC] font-semibold text-[#111111]"
                    >
                      <Server className="w-3.5 h-3.5 text-[#0D3B85]" />
                      <span>Order Cloud Hosting</span>
                    </Link>
                    <Link
                      href="/domains/transfer"
                      onClick={() => setAddMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[#F7F8FC] font-semibold text-[#111111]"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-[#1B6FC9]" />
                      <span>Transfer Existing Domain</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Portfolio Cards */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center text-xs text-[#6B6E68]">
              Loading your portfolio from Onepanel...
            </div>
          ) : visiblePortfolio.length > 0 ? (
            visiblePortfolio.map((item) => (
              <div
                key={item.key}
                className="bg-white rounded-2xl border border-[#E5E7EB] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#1B6FC9]/40 transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-xs shrink-0 ${
                      item.kind === 'rental'
                        ? 'bg-[#EEF6E6] text-[#4E7525]'
                        : 'bg-[#EBF3FE] text-[#0D3B85]'
                    }`}
                  >
                    {item.badge}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-[#111111] truncate">{item.title}</span>
                      <a
                        href={`https://${item.title}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#6B6E68] hover:text-[#0D3B85]"
                        aria-label={`Visit ${item.title}`}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                    <div className="text-xs text-[#6B6E68] truncate">{item.subtitle}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={item.secondaryAction.href}
                    className="px-3.5 py-1.5 rounded-full border border-[#DCDDD8] text-xs font-semibold text-[#111111] hover:bg-[#F7F8FC] transition-colors"
                  >
                    {item.secondaryAction.label}
                  </Link>
                  <Link
                    href={item.primaryAction.href}
                    className="px-4 py-1.5 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold transition-colors"
                  >
                    {item.primaryAction.label}
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-8 text-center space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#EBF3FE] text-[#0D3B85] flex items-center justify-center mx-auto">
                <Globe className="w-5 h-5" />
              </div>
              <div className="text-sm font-bold text-[#111111]">
                {portfolioQuery ? 'No matching domains or leases' : 'No active domains or leases yet'}
              </div>
              <p className="text-xs text-[#6B6E68] max-w-md mx-auto">
                Register an ICANN domain or lease a staging subdomain to manage DNS, SSL, and renewals here.
              </p>
              <Link
                href="/domains/domain-name-search"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Your First Domain</span>
              </Link>
            </div>
          )}

          {/* Dismissible Migration Banner */}
          {!migrateBannerDismissed && (
            <div className="rounded-2xl bg-gradient-to-r from-[#EBF3FE] to-[#EEF6E6] border border-[#DCE1EC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0D3B85] shrink-0" />
                <p className="text-xs sm:text-sm font-semibold text-[#111111]">
                  Migrate your website or domain to Oneallhost and manage all your services in oneplace.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/hosting/migrate"
                  className="px-4 py-2 rounded-full bg-[#091F44] hover:bg-[#0D3B85] text-white text-xs font-bold transition-colors"
                >
                  Migrate website
                </Link>
                <button
                  type="button"
                  onClick={() => setMigrateBannerDismissed(true)}
                  aria-label="Dismiss migration banner"
                  className="p-1.5 rounded-full text-[#6B6E68] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {unifiedPortfolio.length > 5 && (
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllPortfolio(!showAllPortfolio)}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#0D3B85] hover:underline cursor-pointer"
              >
                <span>{showAllPortfolio ? 'Show less' : `Show more (${unifiedPortfolio.length})`}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${showAllPortfolio ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

