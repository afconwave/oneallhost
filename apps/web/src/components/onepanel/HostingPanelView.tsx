'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Button, toast } from '@oneallhost/ui';
import {
  Server,
  LayoutGrid,
  List,
  Search,
  Plus,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  Star,
  Globe,
  ExternalLink,
  HardDrive,
  Lock,
} from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';

interface CatalogPlan {
  id: string;
  family: string;
  name: string;
  tagline: string;
  priceUsd: number;
  interval: string;
  highlights: string[];
}

export const HostingPanelView: React.FC = () => {
  const [plans, setPlans] = useState<CatalogPlan[]>([]);
  const [hostingAccounts, setHostingAccounts] = useState<any[]>([]);
  const [domains, setDomains] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [whmReady, setWhmReady] = useState(false);

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [planOpen, setPlanOpen] = useState(true);
  const [managingSite, setManagingSite] = useState<any | null>(null);

  const [email, setEmail] = useState('');
  const [selectedTier, setSelectedTier] = useState('shared-starter');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('oneallhost_user_session');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.email) setEmail(parsed.email);
      }
      const favRaw = localStorage.getItem('onepanel_site_favs');
      if (favRaw) setFavoriteIds(JSON.parse(favRaw));
    } catch {}

    const headers = clientAuthHeaders();
    Promise.all([
      fetch('/api/hosting/catalog', { headers }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/hosting/my-plans', { headers }).then((r) => (r.ok ? r.json() : { plans: [] })),
      fetch('/api/users/domains', { headers }).then((r) => (r.ok ? r.json() : { domains: [] })),
      fetch('/api/users/rentals', { headers }).then((r) => (r.ok ? r.json() : { rentals: [] })),
    ])
      .then(([catData, hostData, domData, renData]) => {
        if (catData?.all && Array.isArray(catData.all)) setPlans(catData.all);
        setWhmReady(Boolean(catData?.whmReady));
        setHostingAccounts(Array.isArray(hostData?.plans) ? hostData.plans : []);
        setDomains(Array.isArray(domData?.domains) ? domData.domains : []);
        setRentals(Array.isArray(renData?.rentals) ? renData.rentals : []);
      })
      .catch(() => {});
  }, []);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('onepanel_site_favs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const sites = useMemo(() => {
    const hostingSites = hostingAccounts.map((h) => ({
      id: `hst-${h.id}`,
      rawId: h.id,
      domain: h.domain,
      stack: `${h.planName || h.planId} · cPanel`,
      status: h.status === 'pending_whm' ? 'Awaiting WHM' : h.status || 'Active',
      expiresAt: 'Monthly',
      kind: 'Hosting',
      href: '/dashboard/hosting',
    }));
    const domSites = domains.map((d) => ({
      id: `dom-${d.id}`,
      domain: d.name,
      stack: 'Anycast DNS · SSL',
      status: d.status || 'Active',
      expiresAt: d.expiresAt || 'Active',
      kind: 'Domain',
      href: '/dashboard/domain-list',
    }));
    const renSites = rentals.map((r) => ({
      id: `rnt-${r.id}`,
      domain: r.subdomain,
      stack: 'Staging Lease',
      status: r.status || 'Active',
      expiresAt: r.expiresAt || 'Active',
      kind: 'Staging',
      href: '/dashboard/rentals',
    }));
    const all = [...hostingSites, ...domSites, ...renSites];
    const q = query.trim().toLowerCase();
    return all.filter((s) => {
      const matchesQ = !q || s.domain.toLowerCase().includes(q) || s.stack.toLowerCase().includes(q);
      const matchesFav = !favoritesOnly || favoriteIds.includes(s.id);
      return matchesQ && matchesFav;
    });
  }, [hostingAccounts, domains, rentals, query, favoritesOnly, favoriteIds]);

  const handleJoinWaitlist = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/hosting/waitlist', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ email: email.trim(), tier: selectedTier }),
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setStatusMsg({
          ok: true,
          text: `${data.message || 'Reserved'} (Queue #${data.queueNumber || 1})`,
        });
      } else {
        setStatusMsg({ ok: false, text: data?.error || 'Could not enroll right now.' });
      }
    } catch {
      setStatusMsg({ ok: false, text: 'Network error submitting reservation.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Contextual Per-Site Dashboard (hPanel Website Management View)
  if (managingSite) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => setManagingSite(null)}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1B6FC9] hover:underline cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Back to Websites</span>
            </button>
            <h1 className="text-2xl font-bold text-[#1D1E20]">{managingSite.domain}</h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={managingSite.href}
              className="h-9 px-4 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Manage DNS &amp; Settings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Main Column (~70%) */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-[#6B6E68]">Site Overview</div>
                  <div className="text-base font-bold text-[#111111]">{managingSite.domain}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#EEF6E6] text-[#4E7525] text-xs font-bold">
                  {managingSite.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#EBEBE7]">
                <div className="p-3.5 rounded-xl bg-[#F7F8FC]">
                  <div className="text-[11px] text-[#6B6E68]">Stack</div>
                  <div className="text-sm font-bold text-[#111111] mt-0.5">{managingSite.stack}</div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F8FC]">
                  <div className="text-[11px] text-[#6B6E68]">SSL / HTTPS</div>
                  <div className="text-sm font-bold text-[#4E7525] mt-0.5 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Automated
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#F7F8FC]">
                  <div className="text-[11px] text-[#6B6E68]">WHM Hosting Node</div>
                  <div className="text-sm font-bold text-[#111111] mt-0.5">
                    {whmReady ? 'Online' : 'Waitlist Ready'}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-3">
              <div className="text-sm font-bold text-[#111111] flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#1B6FC9]" />
                <span>Next Steps</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {managingSite.kind === 'Hosting' && managingSite.rawId && (
                  <>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`/api/hosting/${managingSite.rawId}/sso`, {
                          method: 'POST',
                          headers: clientAuthHeaders(),
                          body: JSON.stringify({ service: 'cpaneld' }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok && data?.url) {
                          window.open(data.url, '_blank', 'noopener,noreferrer');
                        } else {
                          toast.error(data?.error || 'cPanel SSO is awaiting WHM server credentials.');
                        }
                      }}
                      className="px-4 py-2 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Open cPanel SSO</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await fetch(`/api/hosting/${managingSite.rawId}/sso`, {
                          method: 'POST',
                          headers: clientAuthHeaders(),
                          body: JSON.stringify({ service: 'webmaild' }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (res.ok && data?.url) {
                          window.open(data.url, '_blank', 'noopener,noreferrer');
                        } else {
                          toast.error(data?.error || 'Webmail SSO is awaiting WHM server credentials.');
                        }
                      }}
                      className="px-4 py-2 rounded-full border border-[#DCDDD8] text-xs font-semibold hover:bg-[#F7F8FC] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Launch Webmail</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <Link
                  href="/dashboard/domain-list"
                  className="px-4 py-2 rounded-full border border-[#DCDDD8] text-xs font-semibold hover:bg-[#F7F8FC]"
                >
                  Edit DNS Zone
                </Link>
                <Link
                  href="/dashboard/private-email"
                  className="px-4 py-2 rounded-full border border-[#DCDDD8] text-xs font-semibold hover:bg-[#F7F8FC]"
                >
                  Set Up Business Email
                </Link>
                <Link
                  href="/hosting/migrate"
                  className="px-4 py-2 rounded-full border border-[#DCDDD8] text-xs font-semibold hover:bg-[#F7F8FC]"
                >
                  Migrate Existing Site
                </Link>
              </div>
            </div>
          </div>

          {/* Right Sticky Details Card (~30%) */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-[#E5E7EB] p-5 space-y-4">
            <div className="text-sm font-bold text-[#111111]">Website details</div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#F0F0EE]">
                <span className="text-[#6B6E68]">Domain</span>
                <span className="font-bold text-[#111111]">{managingSite.domain}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F0F0EE]">
                <span className="text-[#6B6E68]">Type</span>
                <span className="font-semibold text-[#111111]">{managingSite.kind}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#F0F0EE]">
                <span className="text-[#6B6E68]">Expiration</span>
                <span className="font-mono text-[#111111]">{managingSite.expiresAt}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[#6B6E68]">Email</span>
                <Link href="/dashboard/private-email" className="font-bold text-[#1B6FC9] hover:underline">
                  Manage
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header (hPanel Websites style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D1E20] tracking-tight">Websites</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            {whmReady
              ? 'WHM cluster online — manage your sites, domains, and cloud hosting.'
              : 'Manage your connected domains, staging sites, and NVMe cloud hosting plans.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/hosting/shared"
            className="h-9 px-4 rounded-full border border-[#DCDDD8] bg-white hover:bg-[#FAFAF9] text-xs font-bold text-[#111111] inline-flex items-center gap-1.5"
          >
            <span>+ Get websites plan</span>
          </Link>
        </div>
      </div>

      {/* Toolbar Card */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#6B6E68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search websites..."
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-[#F7F8FC] text-xs text-[#111111] outline-none focus:ring-1 focus:ring-[#1B6FC9]"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            title="Filter favorites"
            className={`h-9 px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              favoritesOnly
                ? 'bg-[#EFF5FC] border-[#1B6FC9] text-[#1B6FC9]'
                : 'bg-[#F7F8FC] border-[#E5E7EB] text-[#6B6E68]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            <span>Favorites</span>
          </button>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F7F8FC] border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'list' ? 'bg-white text-[#1B6FC9] shadow-2xs' : 'text-[#6B6E68]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-1.5 rounded-lg cursor-pointer ${
                viewMode === 'grid' ? 'bg-white text-[#1B6FC9] shadow-2xs' : 'text-[#6B6E68]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Plan Grouping Accordion */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#EBEBE7] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setPlanOpen(!planOpen)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 text-[#6B6E68] transition-transform ${planOpen ? '' : '-rotate-90'}`}
            />
            <div>
              <div className="text-sm font-bold text-[#111111]">
                Oneallhost Cloud &amp; Connected Sites ({sites.length})
              </div>
              <div className="text-[11px] text-[#6B6E68]">
                {whmReady ? 'WHM Hosting Ready' : 'Cloud Cluster Rollout Active'}
              </div>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {/* Resource Usage Meter */}
            <div className="flex items-center gap-2 text-xs text-[#6B6E68]">
              <div className="w-24 h-2 rounded-full bg-[#E5E7EB] overflow-hidden">
                <div
                  className="h-full bg-[#1B6FC9] rounded-full"
                  style={{ width: sites.length > 0 ? '15%' : '0%' }}
                />
              </div>
              <span className="font-mono text-[11px]">{sites.length > 0 ? '15%' : '0%'} usage</span>
            </div>

            <Link
              href="/hosting/migrate"
              className="h-8 px-3.5 rounded-full border border-[#DCDDD8] text-xs font-bold text-[#111111] inline-flex items-center hover:bg-[#F7F8FC]"
            >
              Import site
            </Link>
            <Link
              href="/domains/domain-name-search"
              className="h-8 px-3.5 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create site</span>
            </Link>
          </div>
        </div>

        {planOpen && (
          <div className="p-4 sm:p-5">
            {sites.length > 0 ? (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'
                    : 'space-y-3'
                }
              >
                {sites.map((site) => {
                  const isFav = favoriteIds.includes(site.id);
                  return (
                    <div
                      key={site.id}
                      className="rounded-xl border border-[#E5E7EB] bg-[#FAFAF9] hover:border-[#1B6FC9]/60 p-4 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="w-8 h-8 rounded-lg bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center">
                            <Globe className="w-4 h-4" />
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(site.id)}
                            className="text-[#6B6E68] hover:text-amber-500 cursor-pointer"
                            aria-label="Favorite site"
                          >
                            <Star
                              className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`}
                            />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-bold text-sm text-[#111111] truncate">
                            {site.domain}
                          </span>
                          <a
                            href={`https://${site.domain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#6B6E68] hover:text-[#1B6FC9]"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                        <div className="text-[11px] text-[#6B6E68]">
                          {site.stack} &middot; {site.expiresAt}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setManagingSite(site)}
                        className="w-full h-8 rounded-full bg-white border border-[#DCDDD8] hover:border-[#1B6FC9] hover:text-[#1B6FC9] text-xs font-bold cursor-pointer transition-colors"
                      >
                        Dashboard
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-8 text-center text-xs text-[#6B6E68]">
                No connected domains or staging sites yet. Add a domain or reserve a cloud hosting tier below.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Priority Rollout / Provisioning Card */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center shrink-0">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#111111]">Reserve Edge Hosting Priority</h2>
              <p className="text-xs text-[#6B6E68]">
                Enroll in the live queue for Yaoundé, Douala, and Frankfurt edge clusters.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleJoinWaitlist} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your account email"
            className="h-10 px-3.5 rounded-xl border border-[#DCDDD8] text-xs bg-white outline-none focus:border-[#1B6FC9]"
          />
          <select
            value={selectedTier}
            onChange={(e) => setSelectedTier(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#DCDDD8] text-xs bg-white outline-none focus:border-[#1B6FC9]"
          >
            <option value="shared-starter">Starter Cloud ($4.99/mo)</option>
            <option value="shared-pro">Pro Cloud ($12.99/mo)</option>
            <option value="reseller-nebula">Nebula Reseller ($19.99/mo)</option>
          </select>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            className="h-10 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-xs font-bold"
          >
            Reserve Hosting Slot
          </Button>
        </form>

        {statusMsg && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
              statusMsg.ok
                ? 'bg-[#EEF6E6] text-[#4E7525] border border-[#C5E1A5]'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
        )}
      </div>

      {/* Live Hosting Catalog */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white rounded-2xl border border-[#E5E7EB] p-5 flex flex-col justify-between gap-4 hover:border-[#1B6FC9]/50 transition-colors"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded-full bg-[#EFF5FC] text-[#1B6FC9] text-[10px] font-bold uppercase">
                  {plan.family}
                </span>
                <span className="text-sm font-extrabold text-[#111111] font-mono">
                  ${plan.priceUsd}/{plan.interval === 'year' ? 'yr' : 'mo'}
                </span>
              </div>
              <h3 className="text-base font-bold text-[#111111]">{plan.name}</h3>
              <p className="text-xs text-[#6B6E68]">{plan.tagline}</p>

              <ul className="space-y-1.5 pt-1">
                {plan.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2 text-xs text-[#374151]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7CB342] shrink-0" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={`/checkout?plan=${encodeURIComponent(plan.id)}&amount=${plan.priceUsd}`}
              className="w-full h-9 px-4 rounded-full bg-black hover:bg-[#1B6FC9] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <span>Select Plan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
