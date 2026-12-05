'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  Clock,
  Cpu,
  CreditCard,
  FileCheck,
  Gauge,
  Globe,
  GraduationCap,
  HardDrive,
  IdCard,
  KeyRound,
  Layers,
  LayoutTemplate,
  LifeBuoy,
  ListChecks,
  Lock,
  Mail,
  MailCheck,
  MailOpen,
  Menu,
  Network,
  Newspaper,
  Palette,
  Radio,
  RefreshCw,
  Rocket,
  Search,
  Server,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Store,
  TableProperties,
  Tag,
  TrendingUp,
  Truck,
  User,
  UserCheck,
  UserCog,
  Users,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { BrandLogo } from '@oneallhost/ui';
import { NAV_ITEMS } from './navData';

const NAV_ICON_MAP: Record<string, LucideIcon> = {
  'fa-solid fa-magnifying-glass': Search,
  'fa-solid fa-arrows-rotate': RefreshCw,
  'fa-solid fa-arrow-right-arrow-left': ArrowLeftRight,
  'fa-solid fa-list-check': ListChecks,
  'fa-solid fa-table-list': TableProperties,
  'fa-solid fa-store': Store,
  'fa-solid fa-id-card': IdCard,
  'fa-solid fa-shield-halved': ShieldCheck,
  'fa-solid fa-network-wired': Network,
  'fa-solid fa-server': Server,
  'fa-brands fa-wordpress': LayoutTemplate,
  'fa-solid fa-users-gear': Users,
  'fa-solid fa-microchip': Cpu,
  'fa-solid fa-hard-drive': HardDrive,
  'fa-solid fa-truck-ramp-box': Truck,
  'fa-solid fa-arrow-right-to-bracket': ArrowLeftRight,
  'fa-solid fa-envelope-open-text': MailOpen,
  'fa-solid fa-rocket': Rocket,
  'fa-solid fa-briefcase': Briefcase,
  'fa-solid fa-file-contract': FileCheck,
  'fa-solid fa-chart-line': TrendingUp,
  'fa-solid fa-palette': Palette,
  'fa-solid fa-lock': Lock,
  'fa-solid fa-user-shield': UserCheck,
  'fa-solid fa-shield-virus': ShieldAlert,
  'fa-solid fa-kit-medical': LifeBuoy,
  'fa-solid fa-tower-cell': Radio,
  'fa-solid fa-bolt': Zap,
  'fa-solid fa-shield-cat': Shield,
  'fa-solid fa-building-shield': Building2,
  'fa-solid fa-key': KeyRound,
  'fa-solid fa-filter-circle-xmark': MailCheck,
  'fa-solid fa-truck-arrow-right': Truck,
  'fa-solid fa-book': BookOpen,
  'fa-solid fa-graduation-cap': GraduationCap,
  'fa-solid fa-newspaper': Newspaper,
  'fa-solid fa-cubes-stacked': Layers,
  'fa-solid fa-signal': Activity,
  'fa-solid fa-gauge': Gauge,
  'fa-solid fa-clock-rotate-left': Clock,
  'fa-solid fa-globe': Globe,
  'fa-solid fa-envelope': Mail,
  'fa-solid fa-credit-card': CreditCard,
  'fa-solid fa-tag': Tag,
  'fa-solid fa-user-gear': UserCog,
};

function getNavIcon(iconClass: string): LucideIcon {
  return NAV_ICON_MAP[iconClass] || Globe;
}

export const MainNav: React.FC = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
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

  const openDropdown = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setActiveDropdown(label);
  };

  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setActiveDropdown(null), 140);
  };

  const [openMobileSub, setOpenMobileSub] = useState<string | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const syncAuth = () => {
      try {
        const session = typeof window !== 'undefined' ? localStorage.getItem('oneallhost_user_session') : null;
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

  const handleMobileSignOut = () => {
    try {
      localStorage.removeItem('oneallhost_user_session');
      window.dispatchEvent(new Event('auth-changed'));
    } catch {}
    setIsLoggedIn(false);
    setIsMobileOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-8 h-14 sm:h-[68px] flex items-center justify-between gap-4 sm:gap-6 relative" ref={navRef}>
      {/* Left: Brand Logo */}
      <Link href="/" className="flex items-center shrink-0 py-1">
        <BrandLogo variant="horizontal" height={44} className="h-8 sm:h-11 w-auto origin-left" />
      </Link>

      {/* Desktop Navigation Link Cluster */}
      <nav className="hidden lg:flex items-center gap-4 xl:gap-5 h-full" aria-label="Primary">
        {NAV_ITEMS.map((item, idx) => {
          const isOpen = activeDropdown === item.label;
          const isRightAligned = idx >= NAV_ITEMS.length - 3;
          return (
            <div
              key={item.label}
              className="relative h-full flex flex-col justify-center items-start"
              onMouseEnter={() => openDropdown(item.label)}
              onMouseLeave={scheduleClose}
            >
              {/* Subtle Floating Badge */}
              <div className="h-3.5 flex items-center">
                {item.badge ? (
                  <span
                    className={`px-1 py-0 text-[7.5px] font-semibold uppercase text-white rounded-sm tracking-wider ${item.badgeColor}`}
                  >
                    {item.badge}
                  </span>
                ) : (
                  <span className="h-3" />
                )}
              </div>

              <Link
                href={item.href}
                className={`inline-flex items-center gap-1 text-[13px] font-medium tracking-tight text-[#111111] hover:text-[#0D3B85] transition-colors pb-1 ${
                  isOpen ? 'text-[#0D3B85]' : ''
                }`}
              >
                <span>{item.label}</span>
                {item.items && item.items.length > 0 && (
                  <ChevronDown className={`w-3 h-3 stroke-[1.75] text-[#8E928C] transition-transform duration-150 ${isOpen ? 'rotate-180 text-[#0D3B85]' : ''}`} />
                )}
              </Link>

              {/* Clean Minimalist Dropdown Menu */}
              {isOpen && item.items && (
                <div className={`absolute top-full ${isRightAligned ? 'right-0' : 'left-0'} pt-0.5 z-50`}>
                  <div className="w-72 bg-white rounded-md shadow-[0_12px_32px_-8px_rgba(9,31,68,0.16)] ring-1 ring-black/5 py-1.5 px-1.5 space-y-0.5">
                    {item.items.map((sub) => {
                      const Icon = getNavIcon(sub.icon);
                      return (
                        <Link
                          key={sub.label}
                          href={sub.href}
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-start gap-2.5 px-2.5 py-2 rounded hover:bg-[#F5F8FC] transition-colors group"
                        >
                          <Icon className="w-4 h-4 stroke-[1.5] text-[#6B6E68] group-hover:text-[#0D3B85] shrink-0 mt-0.5 transition-colors" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#111111] group-hover:text-[#0D3B85] flex items-center gap-1.5 transition-colors">
                              <span className="truncate">{sub.label}</span>
                              {sub.badge && (
                                <span className="px-1.5 py-0.5 bg-[#EFF5FC] text-[#0D3B85] rounded text-[9px] font-semibold uppercase tracking-wide shrink-0">
                                  {sub.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#6B6E68] leading-snug mt-0.5 font-normal truncate">
                              {sub.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Mobile Hamburger Button */}
      <button
        type="button"
        aria-label="Toggle menu"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 text-[#111111] hover:bg-gray-50 transition-colors"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Mobile Panel with Scrollable Drawer & Sub-Items */}
      {isMobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-40 lg:hidden top-[108px]" onClick={() => setIsMobileOpen(false)} />
          <div className="fixed top-[108px] left-0 right-0 max-h-[calc(100vh-112px)] overflow-y-auto lg:hidden bg-white border-b border-gray-200 p-4 space-y-3 shadow-2xl z-50">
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
                          <span className={`px-1.5 py-0.5 text-[8px] font-extrabold uppercase text-white rounded ${item.badgeColor || 'bg-[#FF5A27]'}`}>
                            {item.badge}
                          </span>
                        )}
                      </Link>

                      {hasSub && (
                        <button
                          type="button"
                          onClick={() => setOpenMobileSub(isSubOpen ? null : item.label)}
                          className="p-2 text-gray-500 hover:text-[#0D3B85]"
                          aria-label={`Toggle ${item.label} submenu`}
                        >
                          <ChevronDown className={`w-4 h-4 transition-transform ${isSubOpen ? 'rotate-180 text-[#0D3B85]' : ''}`} />
                        </button>
                      )}
                    </div>

                    {/* Sub-items accordion */}
                    {hasSub && isSubOpen && (
                      <div className="pl-3 pr-2 py-1.5 space-y-1 bg-gray-50/70 rounded-xl mt-1">
                        {item.items!.map((sub) => {
                          const Icon = getNavIcon(sub.icon);
                          return (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              onClick={() => setIsMobileOpen(false)}
                              className="flex items-center justify-between px-2.5 py-2 text-xs font-semibold text-gray-700 hover:text-[#0D3B85] hover:bg-white rounded-lg transition-colors"
                            >
                              <span className="flex items-center gap-2.5">
                                <Icon className="w-3.5 h-3.5 stroke-[1.75] text-[#6B6E68] shrink-0" />
                                <span>{sub.label}</span>
                              </span>
                              {sub.badge && (
                                <span className="px-1.5 py-0.5 bg-[#7CB342] text-white text-[8px] font-black rounded uppercase">
                                  {sub.badge}
                                </span>
                              )}
                            </Link>
                          );
                        })}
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
                    <Gauge className="w-4 h-4" />
                    <span>Go to Dashboard Console</span>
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
                  <User className="w-4 h-4" />
                  <span>Sign In to Dashboard</span>
                </Link>
              )}
              <Link
                href="/checkout"
                onClick={() => setIsMobileOpen(false)}
                className="w-full min-h-[40px] px-4 bg-[#F8FAF6] text-[#4E7525] border border-[#D6E8C2] font-bold text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>View Cart &amp; Checkout</span>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
