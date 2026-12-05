'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { BrandLogo } from '@oneallhost/ui';
import { NAV_ITEMS } from './navData';

interface MegaCategoryMeta {
  overline: string;
  promoEyebrow: string;
  promoTitle: string;
  promoCta: string;
  promoHref: string;
  promoImg: string;
}

const MEGA_META: Record<string, MegaCategoryMeta> = {
  Domains: {
    overline: 'DOMAINS & STAGING',
    promoEyebrow: '100% REBATE',
    promoTitle: 'Lease a staging subdomain & apply 100% toward your domain',
    promoCta: 'Explore Staging Leases',
    promoHref: '/domains/rentals',
    promoImg: '/images/hostinger/menu-products.png',
  },
  Hosting: {
    overline: 'NVME CLOUD & SERVERS',
    promoEyebrow: 'CLOUD HOSTING',
    promoTitle: 'High-speed NVMe Cloud Hosting & WHM Reseller clusters',
    promoCta: 'Compare Cloud Plans',
    promoHref: '/hosting/shared',
    promoImg: '/images/hostinger/menu-developers.png',
  },
  WordPress: {
    overline: 'MANAGED WORDPRESS',
    promoEyebrow: 'FAST & MANAGED',
    promoTitle: 'Launch 1-click WordPress with zero-downtime migration',
    promoCta: 'Launch WordPress',
    promoHref: '/wordpress',
    promoImg: '/images/hostinger/card-wordpress.png',
  },
  Email: {
    overline: 'BUSINESS EMAIL',
    promoEyebrow: 'PRO MAIL',
    promoTitle: 'Look credible with @yourdomain.com & DKIM/SPF routing',
    promoCta: 'Get Business Email',
    promoHref: '/hosting/email',
    promoImg: '/images/hostinger/menu-products.png',
  },
  'Marketing Tools': {
    overline: 'CREATE & GROW',
    promoEyebrow: 'STARTER KIT',
    promoTitle: 'Launch your business, RCCM registration & AI brand kit',
    promoCta: 'Open Starter Kit',
    promoHref: '/apps/business-starter-kit',
    promoImg: '/images/hostinger/card-templates.png',
  },
  Security: {
    overline: 'SSL, DNS & PROTECTION',
    promoEyebrow: 'ZERO-TRUST DNS',
    promoTitle: 'Protect domains with free WHOIS privacy, SSL & Anycast DNS',
    promoCta: 'Explore Security',
    promoHref: '/security',
    promoImg: '/images/hostinger/menu-developers.png',
  },
  'Transfer to Us': {
    overline: 'SEAMLESS MIGRATIONS',
    promoEyebrow: '+1 YEAR FREE',
    promoTitle: 'Transfer domains cleanly and move cPanel hosting for free',
    promoCta: 'Transfer Domain',
    promoHref: '/domains/transfer',
    promoImg: '/images/hostinger/menu-resources.png',
  },
  'Help Center': {
    overline: 'GUIDES & SUPPORT',
    promoEyebrow: '24/7 HELP',
    promoTitle: 'Talk directly with engineers or search 500+ technical guides',
    promoCta: 'Open Live Support',
    promoHref: '/help-center/live-chat',
    promoImg: '/images/hostinger/menu-resources.png',
  },
  Onepanel: {
    overline: 'CLIENT CONTROL PANEL',
    promoEyebrow: 'ONEPANEL',
    promoTitle: 'Manage domains, DNS zones, hosting, and billing in one place',
    promoCta: 'Open Onepanel',
    promoHref: '/dashboard',
    promoImg: '/images/hostinger/agent-panel.png',
  },
};

export const MainNav: React.FC = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [activeMegaCat, setActiveMegaCat] = useState<string>('Domains');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMobileSub, setOpenMobileSub] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      try {
        const session =
          typeof window !== 'undefined' ? localStorage.getItem('oneallhost_user_session') : null;
        if (session) {
          const parsed = JSON.parse(session);
          setIsLoggedIn(Boolean(parsed && parsed.loggedIn));
        } else {
          setIsLoggedIn(false);
        }
      } catch {
        setIsLoggedIn(false);
      }
    };

    syncAuth();
    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth-changed', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth-changed', syncAuth);
    };
  }, []);

  const openDropdown = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveDropdown(label);
    setActiveMegaCat(label);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveDropdown(null), 150);
  };

  const handleMobileSignOut = () => {
    try {
      localStorage.removeItem('oneallhost_user_session');
      window.dispatchEvent(new Event('auth-changed'));
    } catch {}
    setIsLoggedIn(false);
    setIsMobileOpen(false);
  };

  const activeGroup = NAV_ITEMS.find((g) => g.label === activeMegaCat) || NAV_ITEMS[0];
  const activeMeta = MEGA_META[activeGroup.label] || MEGA_META.Domains;

  return (
    <div className="w-full bg-white text-[#111111] border-b border-[#EBEBE7]" ref={navRef}>
      <div className="max-w-7xl mx-auto px-3 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-6 relative">
        {/* Left: Full Crisp Brand Logo (No Squished Box) */}
        <Link href="/" className="flex items-center shrink-0 py-1">
          <BrandLogo variant="horizontal" height={46} className="h-9 sm:h-12 w-auto origin-left" />
        </Link>

        {/* Desktop Navigation Cluster with Namecheap Floating Badges */}
        <nav
          className="hidden lg:flex items-center gap-4 xl:gap-5 h-full"
          aria-label="Primary"
          onMouseLeave={scheduleClose}
        >
          {NAV_ITEMS.map((item) => {
            const isOpen = activeDropdown === item.label;
            return (
              <div
                key={item.label}
                className="relative h-full flex flex-col justify-center items-start cursor-pointer"
                onMouseEnter={() => openDropdown(item.label)}
              >
                <div className="h-3.5 flex items-center mb-0.5">
                  {item.badge ? (
                    <span
                      className={`px-1.5 py-0.2 text-[8px] font-black uppercase text-white rounded tracking-wide ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  ) : (
                    <span className="h-3" />
                  )}
                </div>

                <Link
                  href={item.href}
                  onClick={() => setActiveDropdown(null)}
                  className={`text-xs xl:text-[13px] font-extrabold text-[#111111] hover:text-[#1B6FC9] transition-colors py-0.5 whitespace-nowrap ${
                    isOpen ? 'text-[#1B6FC9]' : ''
                  }`}
                >
                  {item.label}
                </Link>
              </div>
            );
          })}

          {/* Crisp 3-Zone Hierarchical Mega-Dropdown */}
          {activeDropdown && (
            <div
              onMouseEnter={() => {
                if (closeTimer.current) clearTimeout(closeTimer.current);
              }}
              onMouseLeave={scheduleClose}
              className="absolute top-full left-0 right-0 pt-1.5 z-50"
            >
              <div className="mega-menu-swap bg-white border border-[#DCDDD8] rounded-2xl shadow-2xl p-4 grid grid-cols-12 gap-5 text-[#111111]">
                {/* Left Zone: Category Switcher */}
                <div className="col-span-3 border-r border-[#EBEBE7] pr-3 space-y-0.5">
                  {NAV_ITEMS.map((cat) => {
                    const selected = activeMegaCat === cat.label;
                    return (
                      <button
                        key={cat.label}
                        type="button"
                        onMouseEnter={() => setActiveMegaCat(cat.label)}
                        onClick={() => setActiveMegaCat(cat.label)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#EFF5FC] text-[#0D3B85]'
                            : 'text-[#4B5563] hover:bg-[#FAFAF9] hover:text-[#111111]'
                        }`}
                      >
                        <span>{cat.label}</span>
                        <ChevronRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            selected ? 'text-[#1B6FC9] translate-x-0.5' : 'opacity-40'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Center Zone: 2-Column Structured Grid */}
                <div className="col-span-6 py-1 space-y-3">
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#1B6FC9] px-2">
                    {activeMeta.overline}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(activeGroup.items || []).slice(0, 8).map((sub) => (
                      <Link
                        key={sub.label}
                        href={sub.href}
                        onClick={() => setActiveDropdown(null)}
                        className="group flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-[#EFF5FC] transition-colors"
                      >
                        <i
                          className={`${sub.icon} text-xs text-[#1B6FC9] shrink-0 mt-1 transition-transform group-hover:translate-x-0.5`}
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-xs text-[#111111] group-hover:text-[#0D3B85] flex items-center gap-1.5 flex-wrap">
                            <span>{sub.label}</span>
                            {sub.badge && (
                              <span className="px-1.5 py-0.2 rounded-full bg-[#EEF6E6] text-[#4E7525] text-[8px] font-extrabold uppercase">
                                {sub.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#6B6E68] leading-snug mt-0.5 line-clamp-1">
                            {sub.desc}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Right Zone: Featured Promo Card */}
                <div className="col-span-3">
                  <Link
                    href={activeMeta.promoHref}
                    onClick={() => setActiveDropdown(null)}
                    className="group h-full rounded-xl bg-gradient-to-br from-[#091F44] to-[#0D3B85] p-4 flex flex-col justify-between gap-3 hover:shadow-lg transition-all text-white"
                  >
                    <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[#9CCC65]">
                      <span>{activeMeta.promoEyebrow}</span>
                      <ArrowUpRight className="w-4 h-4 text-white transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>

                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#071736] border border-white/10">
                      <img
                        src={activeMeta.promoImg}
                        alt={activeMeta.promoTitle}
                        className="w-full h-full object-cover object-top tint-oneallhost-blue"
                      />
                    </div>

                    <div className="space-y-2.5">
                      <div className="text-xs font-bold text-white leading-snug">
                        {activeMeta.promoTitle}
                      </div>
                      <span className="inline-flex items-center justify-center w-full py-2 rounded-full bg-white text-[#091F44] text-[11px] font-extrabold">
                        {activeMeta.promoCta}
                      </span>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </nav>

        {/* Right: Onepanel CTA Pill + Mobile Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-xs font-bold text-white transition-colors shadow-xs"
          >
            <i className="fa-solid fa-sparkles text-[11px] text-[#9CCC65]" />
            <span>Onepanel</span>
          </Link>

          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setIsMobileOpen(!isMobileOpen)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#111111] hover:bg-gray-100 transition-colors"
          >
            <i className={`fa-solid ${isMobileOpen ? 'fa-xmark' : 'fa-bars'} text-lg`} />
          </button>
        </div>

        {/* Mobile Drawer */}
        {isMobileOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden top-[104px]"
              onClick={() => setIsMobileOpen(false)}
            />
            <div className="fixed top-[104px] left-0 right-0 max-h-[calc(100vh-112px)] overflow-y-auto lg:hidden bg-white text-[#111111] border-b border-gray-200 p-4 space-y-3 shadow-2xl z-50">
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const hasSub = item.items && item.items.length > 0;
                  const isSubOpen = openMobileSub === item.label;

                  return (
                    <div key={item.label} className="border-b border-gray-100/60 pb-1">
                      <div className="flex items-center justify-between">
                        <Link
                          href={item.href}
                          onClick={() => setIsMobileOpen(false)}
                          className="flex-1 flex items-center gap-2 px-3 py-2 text-sm font-bold text-[#111111] hover:bg-gray-50 rounded-lg"
                        >
                          <span>{item.label}</span>
                          {item.badge && (
                            <span
                              className={`px-1.5 py-0.5 text-[8px] font-extrabold uppercase text-white rounded ${
                                item.badgeColor || 'bg-[#1B6FC9]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </Link>

                        {hasSub && (
                          <button
                            type="button"
                            onClick={() => setOpenMobileSub(isSubOpen ? null : item.label)}
                            className="p-2 text-gray-500 hover:text-[#0D3B85]"
                          >
                            <i
                              className={`fa-solid fa-chevron-down text-xs transition-transform ${
                                isSubOpen ? 'rotate-180 text-[#0D3B85]' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSub && isSubOpen && (
                        <div className="pl-4 pr-2 py-1 space-y-1 bg-gray-50/70 rounded-xl mt-1">
                          {item.items!.map((sub) => (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              onClick={() => setIsMobileOpen(false)}
                              className="flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-700 hover:text-[#0D3B85] hover:bg-white rounded-lg transition-colors"
                            >
                              <span className="flex items-center gap-2">
                                <i className={`${sub.icon} text-[11px] text-gray-400`} />
                                <span>{sub.label}</span>
                              </span>
                              {sub.badge && (
                                <span className="px-1 py-0.2 bg-[#7CB342] text-white text-[8px] font-black rounded uppercase">
                                  {sub.badge}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
                {isLoggedIn ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setIsMobileOpen(false)}
                      className="w-full min-h-[40px] px-4 bg-[#0D3B85] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                    >
                      <i className="fa-solid fa-gauge-high text-xs" />
                      <span>Go to Onepanel</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleMobileSignOut}
                      className="w-full min-h-[36px] px-4 bg-gray-100 hover:bg-gray-200 text-red-600 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <span>Sign Out</span>
                    </button>
                  </>
                ) : (
                  <Link
                    href="/auth/login"
                    onClick={() => setIsMobileOpen(false)}
                    className="w-full min-h-[40px] px-4 bg-[#0D3B85] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <i className="fa-solid fa-user text-xs" />
                    <span>Sign In to Onepanel</span>
                  </Link>
                )}
                <Link
                  href="/checkout"
                  onClick={() => setIsMobileOpen(false)}
                  className="w-full min-h-[40px] px-4 bg-[#F8FAF6] text-[#4E7525] border border-[#D6E8C2] font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                >
                  <i className="fa-solid fa-cart-shopping text-xs" />
                  <span>View Cart &amp; Checkout</span>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
