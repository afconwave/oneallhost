'use client';

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { BrandLogo } from '@oneallhost/ui';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Search,
  Bot,
  Tag,
  Sun,
  Moon,
  Monitor,
  User,
  Wallet,
  ShieldCheck,
  CreditCard,
  X,
  ArrowRight,
  Gift,
} from 'lucide-react';
import {
  ONEPANEL_PRIMARY_ITEMS,
  ONEPANEL_EXTRA_SECTIONS,
  BILLING_SECONDARY_ITEMS,
  ONEPANEL_QUICK_COMMANDS,
  OnepanelNavGroup,
} from './onepanelNav';
import { clientAuthHeaders } from '@/lib/session';

interface UserSummary {
  name: string;
  email: string;
  balanceUsd?: number;
  isStaff?: boolean;
}

interface NotificationItem {
  id: string;
  title?: string;
  message: string;
}

const BillingSecondarySidebar: React.FC<{ pathname: string | null }> = ({ pathname }) => {
  const searchParams = useSearchParams();
  const activeTab = searchParams?.get('tab') || 'overview';

  return (
    <aside className="w-56 bg-[linear-gradient(180deg,#090C12_0%,#040508_55%,#070A10_100%)] border-r border-white/10 py-4 space-y-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="px-4 pb-2 text-xs font-bold uppercase tracking-wider text-white/45 border-b border-white/10">
        Billing
      </div>
      <nav className="space-y-0.5">
        {BILLING_SECONDARY_ITEMS.map((sub) => {
          const Icon = sub.icon;
          const isBillingRoot = pathname === '/dashboard/billing';
          const active =
            sub.id === 'expiring'
              ? pathname === '/dashboard/expiring-soon'
              : isBillingRoot && activeTab === sub.id;

          return (
            <Link
              key={sub.id}
              href={sub.href}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-none border-l-[3px] text-xs transition-colors ${
                active
                  ? 'border-l-[#39FF14] bg-white/[0.05] text-white font-semibold shadow-[-2px_0_12px_rgba(57,255,20,0.42)]'
                  : 'border-l-transparent text-white/65 hover:bg-white/[0.03] hover:text-white font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-white/50'}`} />
              <span>{sub.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
};

export const OnepanelShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();

  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [currentUser, setCurrentUser] = useState<UserSummary | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [announcement, setAnnouncement] = useState<{
    id: string;
    title: string;
    message: string;
  } | null>(null);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [accountOpen, setAccountOpen] = useState(false);
  const [themePref, setThemePref] = useState<'light' | 'dark' | 'system'>('light');

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  const [cmdQuery, setCmdQuery] = useState('');
  const [cmdOpen, setCmdOpen] = useState(false);

  const isBillingRoute = pathname?.startsWith('/dashboard/billing');

  useEffect(() => {
    try {
      const savedPins = localStorage.getItem('onepanel_pinned_ids');
      if (savedPins) setPinnedIds(JSON.parse(savedPins));
      const savedTheme = localStorage.getItem('onepanel_theme');
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
        setThemePref(savedTheme);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (pathname?.startsWith('/dashboard/hosting')) {
      setOpenGroups((prev) => ({ ...prev, websites: true }));
    }
    if (pathname?.startsWith('/dashboard/domain') || pathname === '/dashboard/expiring-soon') {
      setOpenGroups((prev) => ({ ...prev, domains: true }));
    }
  }, [pathname]);

  useEffect(() => {
    async function loadSession() {
      try {
        const raw =
          typeof window !== 'undefined' ? localStorage.getItem('oneallhost_user_session') : null;
        if (!raw) {
          router.replace(`/auth/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
          return;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.loggedIn) {
          router.replace(`/auth/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
          return;
        }

        setCurrentUser({
          name: parsed.name || parsed.username?.split('@')[0] || 'User',
          email: parsed.email || parsed.username || '',
        });

        const [meRes, notifRes] = await Promise.all([
          fetch('/api/users/me', { headers: clientAuthHeaders() }),
          fetch('/api/users/notifications', { headers: clientAuthHeaders() }),
        ]);

        if (meRes.ok) {
          const data = await meRes.json();
          if (data?.user) {
            setCurrentUser({
              name: data.user.name,
              email: data.user.email,
              balanceUsd: Number(data.user.balanceUsd || 0),
              isStaff: Boolean(data.user.isStaff),
            });
          }
        }
        if (notifRes.ok) {
          const nData = await notifRes.json();
          if (Array.isArray(nData?.notifications)) {
            setNotifications(nData.notifications);
          }
        }
        setIsCheckingAuth(false);
      } catch {
        router.replace(`/auth/login?redirect=${encodeURIComponent(pathname || '/dashboard')}`);
      }
    }

    loadSession();

    fetch('/api/v1/tools/announcements/active')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data.announcement) {
          setAnnouncement(data.announcement);
        }
      })
      .catch(() => {});
  }, [pathname, router]);

  const handleSignOut = () => {
    try {
      localStorage.removeItem('oneallhost_user_session');
      window.dispatchEvent(new Event('auth-changed'));
    } catch {}
    setCurrentUser(null);
    router.push('/');
  };

  const togglePin = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('onepanel_pinned_ids', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleThemeChange = (pref: 'light' | 'dark' | 'system') => {
    setThemePref(pref);
    try {
      localStorage.setItem('onepanel_theme', pref);
    } catch {}
  };

  const filteredCommands = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return ONEPANEL_QUICK_COMMANDS.slice(0, 6);
    return ONEPANEL_QUICK_COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  const displayName = currentUser?.name || 'User';
  const displayEmail = currentUser?.email || '';
  const initials =
    displayName
      .split(' ')
      .map((n) => n[0])
      .filter(Boolean)
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U';

  const isItemActive = (item: OnepanelNavGroup) => {
    if (item.href === '/dashboard') return pathname === '/dashboard';
    if (item.id === 'domains') {
      return (
        pathname === '/dashboard/domain-list' ||
        pathname === '/dashboard/domains' ||
        pathname === '/dashboard/expiring-soon'
      );
    }
    if (item.id === 'websites') {
      return pathname === '/dashboard/hosting-list' || pathname === '/dashboard/hosting';
    }
    return pathname === item.href || pathname?.startsWith(`${item.href}/`);
  };

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#1B6FC9] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-blue-100">Loading onepanel...</span>
        </div>
      </div>
    );
  }

  const renderPrimarySidebarContent = (onNavigate?: () => void, compact = false) => (
    <div className="flex flex-col h-full justify-between py-3">
      <div className="space-y-3">
        {/* Pinned Favorites */}
        {!compact && pinnedIds.length > 0 && (
          <div className="space-y-0.5 pb-2 border-b border-white/10">
            <div className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-white/40">
              Pinned
            </div>
            {ONEPANEL_EXTRA_SECTIONS.flatMap((s) => s.items)
              .filter((it) => pinnedIds.includes(it.id))
              .map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={`pin-${item.id}`}
                    href={item.href}
                    onClick={onNavigate}
                    className="group flex items-center gap-2.5 px-4 py-2 rounded-none border-l-[3px] border-l-transparent text-xs font-medium text-white/75 hover:bg-white/[0.04] hover:text-white transition-colors"
                  >
                    <Icon className="w-4 h-4 text-white/60 group-hover:text-white shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    <button
                      type="button"
                      onClick={(e) => togglePin(item.id, e)}
                      title="Unpin"
                      className="text-white/60 hover:text-white"
                    >
                      <Pin className="w-3 h-3 fill-current" />
                    </button>
                  </Link>
                );
              })}
          </div>
        )}

        {/* Primary Group (Flat tabs on night shiny black with green neon edge) */}
        <nav className="space-y-0.5" aria-label="Onepanel navigation">
          {ONEPANEL_PRIMARY_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            const hasChildren = !compact && Boolean(item.children?.length);
            const isOpen = Boolean(openGroups[item.id]);

            return (
              <div key={item.id}>
                <div
                  className={`flex items-center rounded-none border-l-[3px] transition-colors ${
                    active
                      ? 'border-l-[#39FF14] bg-white/[0.05] text-white font-semibold shadow-[-2px_0_12px_rgba(57,255,20,0.42)]'
                      : 'border-l-transparent text-white/70 hover:bg-white/[0.03] hover:text-white font-medium'
                  }`}
                >
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={compact ? item.label : undefined}
                    className={`flex-1 flex items-center ${
                      compact ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3.5 py-2.5'
                    } text-xs min-w-0`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-white/55'}`} />
                    {!compact && <span className="truncate">{item.label}</span>}
                    {!compact && item.badge && (
                      <span className="ml-auto px-1.5 py-0.5 bg-white/10 text-white/80 text-[9px] font-bold uppercase tracking-wide">
                        {item.badge}
                      </span>
                    )}
                  </Link>

                  {hasChildren && (
                    <button
                      type="button"
                      aria-label={`Toggle ${item.label}`}
                      onClick={() =>
                        setOpenGroups((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="p-2 text-white/45 hover:text-white cursor-pointer"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                  )}
                </div>

                {hasChildren && isOpen && (
                  <div className="bg-black/40 border-b border-white/5">
                    {item.children!.map((sub) => {
                      const subActive = pathname === sub.href;
                      return (
                        <Link
                          key={sub.id}
                          href={sub.href}
                          onClick={onNavigate}
                          className={`flex items-center justify-between pl-10 pr-3.5 py-2 rounded-none border-l-[3px] text-xs transition-colors ${
                            subActive
                              ? 'border-l-[#39FF14] bg-white/[0.04] font-semibold text-white shadow-[-2px_0_10px_rgba(57,255,20,0.35)]'
                              : 'border-l-transparent font-normal text-white/60 hover:text-white hover:bg-white/[0.02]'
                          }`}
                        >
                          <span className="truncate">{sub.label}</span>
                          {sub.badge && (
                            <span className="px-1.5 py-0.5 bg-white/10 text-white/75 text-[9px] font-semibold">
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
          {currentUser?.isStaff && (
            <div className="pt-2 mt-2 border-t border-white/10">
              <Link
                href="/dashboard/admin/promos"
                onClick={onNavigate}
                title={compact ? 'Admin Promos' : undefined}
                className={`flex items-center ${
                  compact ? 'justify-center px-2 py-2.5' : 'gap-2.5 px-3.5 py-2.5'
                } rounded-none border-l-[3px] text-xs transition-colors ${
                  pathname?.startsWith('/dashboard/admin/promos')
                    ? 'border-l-[#39FF14] bg-white/[0.05] text-white font-semibold shadow-[-2px_0_12px_rgba(57,255,20,0.42)]'
                    : 'border-l-transparent text-white/70 hover:bg-white/[0.03] hover:text-white font-medium'
                }`}
              >
                <Tag className={`w-4 h-4 shrink-0 ${pathname?.startsWith('/dashboard/admin/promos') ? 'text-white' : 'text-white/55'}`} />
                {!compact && <span className="truncate">Admin Promos</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* Collapsible Extra Sections */}
        {!compact &&
          ONEPANEL_EXTRA_SECTIONS.map((sec) => {
            const isCollapsed = Boolean(collapsedSections[sec.id]);
            return (
              <div key={sec.id} className="pt-2 border-t border-white/10 space-y-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setCollapsedSections((prev) => ({ ...prev, [sec.id]: !prev[sec.id] }))
                  }
                  className="w-full flex items-center justify-between px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/40 hover:text-white/75 cursor-pointer"
                >
                  <span>{sec.title}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      isCollapsed ? '-rotate-90' : ''
                    }`}
                  />
                </button>

                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {sec.items.map((item) => {
                      const Icon = item.icon;
                      const isPinned = pinnedIds.includes(item.id);
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={onNavigate}
                          className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-none border-l-[3px] text-xs transition-colors ${
                            active
                              ? 'border-l-[#39FF14] bg-white/[0.05] text-white font-semibold shadow-[-2px_0_12px_rgba(57,255,20,0.4)]'
                              : 'border-l-transparent font-medium text-white/65 hover:bg-white/[0.03] hover:text-white'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-white/55 group-hover:text-white shrink-0" />
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span className="px-1.5 py-0.5 bg-white/10 text-white/75 text-[9px] font-semibold">
                              {item.badge}
                            </span>
                          )}
                          {item.pinnable && (
                            <button
                              type="button"
                              onClick={(e) => togglePin(item.id, e)}
                              title={isPinned ? 'Unpin' : 'Add to favorites'}
                              className={`p-0.5 transition-opacity cursor-pointer ${
                                isPinned
                                  ? 'opacity-100 text-white'
                                  : 'opacity-0 group-hover:opacity-70 text-white/50 hover:text-white'
                              }`}
                            >
                              <Pin className={`w-3 h-3 ${isPinned ? 'fill-current' : ''}`} />
                            </button>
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

      {/* Footer Item + Sidebar Collapse Toggle */}
      <div className="pt-3 mt-4 border-t border-white/10 px-2 flex items-center justify-between gap-1">
        {!compact && (
          <Link
            href="/dashboard/support"
            onClick={onNavigate}
            className="flex-1 flex items-center gap-2.5 px-2 py-2 rounded-none text-xs font-medium text-white/65 hover:text-white transition-colors"
          >
            <MessageSquarePlus className="w-4 h-4 text-white/50" />
            <span>Give feedback</span>
          </Link>
        )}
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex p-2 text-white/55 hover:text-white cursor-pointer mx-auto"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030406] text-[#111111] font-sans flex flex-col">
      {/* 1. Night Shiny Black Top Chrome Bar */}
      <header className="h-14 bg-[linear-gradient(90deg,#05070B_0%,#0B1018_50%,#05070B_100%)] border-b border-white/10 shadow-[inset_0_-1px_0_rgba(255,255,255,0.06)] text-white px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 z-40">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
            <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center p-1">
              <BrandLogo variant="mark-only" height={20} />
            </span>
            <span className="hidden sm:inline font-extrabold tracking-tight text-sm text-white">
              one<span className="text-[#60A5FA]">panel</span>
            </span>
          </Link>

          <Link
            href="/dashboard/rentals"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-semibold text-white transition-colors shrink-0"
          >
            <Gift className="w-3.5 h-3.5 text-[#7CB342]" />
            <span className="hidden md:inline">100% Staging Rebate</span>
          </Link>
        </div>

        <Link
          href="/dashboard/my-offers"
          className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs transition-colors truncate max-w-md"
        >
          <span className="px-1.5 py-0.5 rounded bg-[#1B6FC9] text-white text-[10px] font-black uppercase tracking-wide shrink-0">
            {announcement ? announcement.title : 'DEALS'}
          </span>
          <span className="text-blue-100 truncate font-medium">
            {announcement
              ? announcement.message
              : 'Explore .cm/.com discounts & 100% staging credits'}
          </span>
          <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
        </Link>

        <div className="flex items-center gap-2 shrink-0 relative">
          {/* Notifications / Your to-dos */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen(!notifOpen);
                setAccountOpen(false);
              }}
              aria-label="Your to-dos and notifications"
              className="relative w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 text-white" />
              {notifications.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#DC2626] text-white text-[9px] font-black flex items-center justify-center">
                  {notifications.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <div className="absolute right-0 mt-2 w-72 bg-white text-[#111111] rounded-2xl shadow-2xl border border-[#EBEBE7] p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between border-b border-[#EBEBE7] pb-2">
                    <span className="text-xs font-extrabold">Your to-dos &amp; alerts</span>
                    <span className="text-[11px] text-[#6B6E68]">{notifications.length}</span>
                  </div>
                  {notifications.length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {notifications.slice(0, 6).map((n) => (
                        <div key={n.id} className="p-2.5 rounded-xl bg-[#FAFAF9] text-xs space-y-0.5">
                          {n.title && <div className="font-bold text-[#111111]">{n.title}</div>}
                          <div className="text-[#4B5563] leading-snug">{n.message}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#6B6E68] py-3 text-center">
                      You&apos;re all caught up. No unread alerts.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Account Menu Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAccountOpen(!accountOpen);
                setNotifOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              className="w-9 h-9 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white font-extrabold text-xs flex items-center justify-center transition-colors cursor-pointer"
            >
              {initials}
            </button>

            {accountOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setAccountOpen(false)} />
                <div className="absolute right-0 mt-2 w-72 bg-white text-[#111111] rounded-2xl shadow-2xl border border-[#EBEBE7] p-3 z-50 space-y-2">
                  <div className="px-2.5 py-2 border-b border-[#EBEBE7]">
                    <div className="text-sm font-bold text-[#111111] truncate">{displayName}</div>
                    <div className="text-xs text-[#6B6E68] truncate">{displayEmail}</div>
                  </div>

                  <div className="space-y-0.5 text-xs">
                    <Link
                      href="/dashboard/billing"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#F7F8FC] font-medium"
                    >
                      <span className="flex items-center gap-2">
                        <Wallet className="w-3.5 h-3.5 text-[#1B6FC9]" />
                        <span>Onepanel Credits</span>
                      </span>
                      <span className="font-bold text-[#4E7525] font-mono">
                        ${(currentUser?.balanceUsd || 0).toFixed(2)}
                      </span>
                    </Link>

                    <Link
                      href="/dashboard/billing"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#F7F8FC] font-medium"
                    >
                      <span className="flex items-center gap-2">
                        <CreditCard className="w-3.5 h-3.5 text-[#6B6E68]" />
                        <span>Billing &amp; Subscriptions</span>
                      </span>
                      {notifications.length > 0 && (
                        <span className="w-4 h-4 rounded-full bg-[#DC2626] text-white text-[9px] font-black flex items-center justify-center">
                          {notifications.length}
                        </span>
                      )}
                    </Link>

                    <Link
                      href="/dashboard/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F7F8FC] font-medium"
                    >
                      <User className="w-3.5 h-3.5 text-[#6B6E68]" />
                      <span>Account information</span>
                    </Link>

                    <Link
                      href="/dashboard/profile"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-[#F7F8FC] font-medium"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#6B6E68]" />
                      <span>Security &amp; 2FA</span>
                    </Link>
                  </div>

                  {/* Theme Switcher */}
                  <div className="px-2.5 py-2 border-t border-[#EBEBE7] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#6B6E68]">Theme</span>
                    <div className="inline-flex items-center p-0.5 rounded-lg bg-[#F2F4F8] border border-[#E3E6EE]">
                      {[
                        { id: 'light' as const, icon: Sun, label: 'Light' },
                        { id: 'dark' as const, icon: Moon, label: 'Dark' },
                        { id: 'system' as const, icon: Monitor, label: 'System' },
                      ].map((t) => {
                        const TIcon = t.icon;
                        return (
                          <button
                            key={t.id}
                            type="button"
                            title={t.label}
                            onClick={() => handleThemeChange(t.id)}
                            className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                              themePref === t.id
                                ? 'bg-white text-[#1B6FC9] shadow-2xs'
                                : 'text-[#6B6E68] hover:text-[#111111]'
                            }`}
                          >
                            <TIcon className="w-3.5 h-3.5" />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-1 border-t border-[#EBEBE7] space-y-0.5 text-xs">
                    <Link
                      href="/"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center justify-between px-2.5 py-2 rounded-lg hover:bg-[#F7F8FC] font-medium text-[#4B5563]"
                    >
                      <span>Main Storefront</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-red-50 text-red-600 font-bold cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Night Shiny Black Sidebar + Light Workspace */}
      <div className="flex-1 flex bg-[#F7F8FC] overflow-hidden relative">
        {isBillingRoute ? (
          <div className="hidden lg:flex shrink-0">
            <aside className="w-14 bg-[linear-gradient(180deg,#05070B_0%,#020305_100%)] border-r border-white/10 py-3 flex flex-col items-center gap-1">
              {ONEPANEL_PRIMARY_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    title={item.label}
                    className={`w-full h-10 rounded-none border-l-[3px] flex items-center justify-center transition-colors ${
                      active
                        ? 'border-l-[#39FF14] bg-white/[0.05] text-white shadow-[-2px_0_12px_rgba(57,255,20,0.42)]'
                        : 'border-l-transparent text-white/55 hover:bg-white/[0.03] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </Link>
                );
              })}
            </aside>

            <Suspense fallback={<div className="w-56 bg-[#06080D] border-r border-white/10" />}>
              <BillingSecondarySidebar pathname={pathname} />
            </Suspense>
          </div>
        ) : (
          <aside
            className={`hidden lg:block shrink-0 bg-[linear-gradient(180deg,#090C12_0%,#030407_52%,#080B10_100%)] border-r border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.07)] overflow-y-auto transition-all ${
              sidebarCollapsed ? 'w-16' : 'w-60'
            }`}
          >
            {renderPrimarySidebarContent(undefined, sidebarCollapsed)}
          </aside>
        )}

        <main className="flex-1 min-w-0 overflow-y-auto pb-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
        </main>
      </div>

      {/* 3. Mobile Drawer (Night Shiny Black) */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full bg-[linear-gradient(180deg,#090C12_0%,#030407_60%,#080B10_100%)] border-r border-white/10 shadow-2xl z-10 overflow-y-auto">
            <div className="p-3 border-b border-white/10 flex items-center justify-between bg-[#05070B]">
              <span className="font-extrabold text-sm text-white">
                one<span className="text-[#60A5FA]">panel</span> Menu
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-white/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderPrimarySidebarContent(() => setMobileNavOpen(false))}
          </div>
        </div>
      )}

      {/* 4. Persistent Floating Bottom Command Bar */}
      <div className="fixed bottom-4 left-0 right-0 z-40 px-3 sm:px-6 pointer-events-none">
        <div className="max-w-xl mx-auto flex items-center gap-2 pointer-events-auto relative">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open onepanel menu"
            className="lg:hidden w-11 h-11 rounded-full bg-black text-white shadow-lg flex items-center justify-center shrink-0 hover:bg-[#0D3B85] cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1 relative">
            {cmdOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setCmdOpen(false)} />
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-2xl shadow-2xl border border-[#EBEBE7] p-2 z-40 space-y-1 max-h-72 overflow-y-auto">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#6B6E68]">
                    Quick Jump
                  </div>
                  {cmdQuery.trim().length > 2 && (
                    <button
                      type="button"
                      onClick={async () => {
                        const q = cmdQuery.trim();
                        setCmdOpen(false);
                        setCmdQuery('');
                        try {
                          await fetch('/api/agent/tasks', {
                            method: 'POST',
                            headers: clientAuthHeaders(),
                            body: JSON.stringify({ prompt: q }),
                          });
                        } catch {}
                        router.push('/dashboard/assistant');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[#EFF5FC] hover:bg-[#DCE9FA] text-xs transition-colors text-left cursor-pointer"
                    >
                      <div>
                        <div className="font-bold text-[#0D3B85]">Run &ldquo;{cmdQuery.trim()}&rdquo; with Background AI Agent</div>
                        <div className="text-[11px] text-[#6B6E68]">Executes asynchronously on your account</div>
                      </div>
                      <Bot className="w-4 h-4 text-[#0D3B85] shrink-0" />
                    </button>
                  )}
                  {filteredCommands.map((cmd) => (
                    <Link
                      key={cmd.href}
                      href={cmd.href}
                      onClick={() => {
                        setCmdOpen(false);
                        setCmdQuery('');
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#F7F8FC] text-xs transition-colors"
                    >
                      <div>
                        <div className="font-bold text-[#111111]">{cmd.label}</div>
                        <div className="text-[11px] text-[#6B6E68]">{cmd.desc}</div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[#6B6E68]" />
                    </Link>
                  ))}
                </div>
              </>
            )}

            <div className="h-11 px-3.5 rounded-full bg-white border border-[#DCDDD8] shadow-xl flex items-center gap-2.5 focus-within:border-[#1B6FC9]">
              <Link
                href="/dashboard/assistant"
                title="Background AI Assistant"
                className="w-6 h-6 rounded-full bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center shrink-0 hover:bg-[#0D3B85] hover:text-white transition-colors"
              >
                <Bot className="w-3.5 h-3.5" />
              </Link>
              <input
                type="text"
                value={cmdQuery}
                onFocus={() => setCmdOpen(true)}
                onChange={(e) => {
                  setCmdQuery(e.target.value);
                  setCmdOpen(true);
                }}
                placeholder="Ask AI Agent or jump anywhere in onepanel..."
                className="flex-1 bg-transparent text-xs text-[#111111] placeholder:text-[#6B6E68] outline-none"
              />
              <Search className="w-4 h-4 text-[#6B6E68] shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
