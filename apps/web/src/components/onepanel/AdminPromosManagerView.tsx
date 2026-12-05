'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Tag, Plus, Trash2, Power, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button, toast } from '@oneallhost/ui';
import { clientAuthHeaders } from '@/lib/session';
import { CountdownTimer } from '@/components/promos/CountdownTimer';

interface PromoCampaign {
  id: string;
  title: string;
  badgeText: string;
  bannerText: string;
  code: string;
  discountType: 'percent' | 'fixed_usd';
  discountValue: number;
  minOrderUsd: number;
  ctaLabel: string;
  ctaHref: string;
  startsAt: string;
  endsAt: string;
  showBanner: boolean;
  showCountdown: boolean;
  isActive: boolean;
  redemptions: number;
}

function defaultEndInput(hoursFromNow = 72): string {
  const d = new Date(Date.now() + hoursFromNow * 3600 * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const AdminPromosManagerView: React.FC = () => {
  const [promos, setPromos] = useState<PromoCampaign[]>([]);
  const [serverNow, setServerNow] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [accessError, setAccessError] = useState('');

  const [title, setTitle] = useState('');
  const [badgeText, setBadgeText] = useState('FLASH DEAL');
  const [bannerText, setBannerText] = useState('');
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed_usd'>('percent');
  const [discountValue, setDiscountValue] = useState('25');
  const [minOrderUsd, setMinOrderUsd] = useState('0');
  const [ctaLabel, setCtaLabel] = useState('Claim Deal');
  const [ctaHref, setCtaHref] = useState('/domains/domain-name-search');
  const [endsAtInput, setEndsAtInput] = useState<string>(() => defaultEndInput(72));
  const [showBanner, setShowBanner] = useState(true);
  const [showCountdown, setShowCountdown] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadPromos = useCallback(async () => {
    setIsLoading(true);
    setAccessError('');
    try {
      const res = await fetch('/api/admin/promos', { headers: clientAuthHeaders() });
      if (res.status === 401 || res.status === 403) {
        setAccessError('Staff or system administrator permissions are required to manage promos.');
        setPromos([]);
        return;
      }
      const data = await res.json();
      if (data?.success && Array.isArray(data.promos)) {
        setPromos(data.promos);
        setServerNow(data.serverNow);
      }
    } catch {
      setAccessError('Could not load promo campaigns from backend API.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !bannerText.trim() || !code.trim() || !endsAtInput) {
      toast.error('Fill in title, banner copy, promo code, and end date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/promos', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          title: title.trim(),
          badgeText: badgeText.trim(),
          bannerText: bannerText.trim(),
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue) || 0,
          minOrderUsd: Number(minOrderUsd) || 0,
          ctaLabel: ctaLabel.trim(),
          ctaHref: ctaHref.trim(),
          endsAt: new Date(endsAtInput).toISOString(),
          showBanner,
          showCountdown,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || 'Could not create promo');
      }
      toast.success(`Promo ${json.promo.code} created and live.`);
      setTitle('');
      setBannerText('');
      setCode('');
      window.dispatchEvent(new Event('promos-updated'));
      await loadPromos();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create promo');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (promo: PromoCampaign, field: 'isActive' | 'showBanner' | 'showCountdown') => {
    try {
      const res = await fetch(`/api/admin/promos/${promo.id}`, {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ [field]: !promo[field] }),
      });
      if (!res.ok) throw new Error('Update failed');
      window.dispatchEvent(new Event('promos-updated'));
      await loadPromos();
    } catch {
      toast.error('Failed to update promo campaign');
    }
  };

  const handleExtendHours = async (promo: PromoCampaign, hours: number) => {
    const baseMs = Math.max(Date.now(), new Date(promo.endsAt).getTime());
    const nextEndsAt = new Date(baseMs + hours * 3600 * 1000).toISOString();
    try {
      const res = await fetch(`/api/admin/promos/${promo.id}`, {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ endsAt: nextEndsAt, isActive: true }),
      });
      if (!res.ok) throw new Error('Could not extend countdown');
      toast.success(`Extended ${promo.code} countdown by ${hours}h.`);
      window.dispatchEvent(new Event('promos-updated'));
      await loadPromos();
    } catch {
      toast.error('Failed to extend countdown');
    }
  };

  const handleDelete = async (promo: PromoCampaign) => {
    try {
      const res = await fetch(`/api/admin/promos/${promo.id}`, {
        method: 'DELETE',
        headers: clientAuthHeaders(),
      });
      if (!res.ok) throw new Error('Delete failed');
      toast.success(`Removed ${promo.code}.`);
      window.dispatchEvent(new Event('promos-updated'));
      await loadPromos();
    } catch {
      toast.error('Could not remove promo');
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div>
        <h1 className="text-2xl font-extrabold text-[#091F44] tracking-tight">
          Admin Promotions &amp; Live Countdown Manager
        </h1>
        <p className="text-xs text-[#6B6E68] mt-1">
          Create real promotional codes, control the storefront announcement banner countdown, and track live redemptions.
        </p>
      </div>

      {accessError ? (
        <div className="bg-amber-50 border border-amber-200 rounded-md p-5 flex items-start gap-3 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Administrator Access Required</div>
            <p className="mt-0.5">{accessError}</p>
          </div>
        </div>
      ) : (
        <>
          <form onSubmit={handleCreate} className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#F1F3F5] pb-3">
              <h2 className="text-base font-extrabold text-[#091F44] flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#0D3B85]" />
                <span>Create Promo &amp; Countdown Campaign</span>
              </h2>
              <div className="flex items-center gap-1.5">
                {[24, 72, 168].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setEndsAtInput(defaultEndInput(hrs))}
                    className="px-2.5 py-1 bg-[#EFF5FC] text-[#0D3B85] text-[11px] font-bold hover:bg-[#DCE9FA] cursor-pointer"
                  >
                    +{hrs === 168 ? '7d' : `${hrs}h`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="December .COM & Cloud Sale"
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Promo Code</label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="LAUNCH25"
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs font-bold uppercase focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Badge Label</label>
                <input
                  type="text"
                  value={badgeText}
                  onChange={(e) => setBadgeText(e.target.value)}
                  placeholder="FLASH DEAL"
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1">Banner Headline Copy</label>
              <input
                type="text"
                required
                value={bannerText}
                onChange={(e) => setBannerText(e.target.value)}
                placeholder="Save 25% on all domain registrations and cloud hosting upgrades before countdown ends."
                className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Discount Type</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value === 'fixed_usd' ? 'fixed_usd' : 'percent')}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs bg-white focus:outline-none focus:border-[#0D3B85]"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed_usd">Fixed USD ($)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Discount Value</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Min Order (USD)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={minOrderUsd}
                  onChange={(e) => setMinOrderUsd(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">Countdown Ends At</label>
                <input
                  type="datetime-local"
                  required
                  value={endsAtInput}
                  onChange={(e) => setEndsAtInput(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">CTA Button Label</label>
                <input
                  type="text"
                  value={ctaLabel}
                  onChange={(e) => setCtaLabel(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">CTA Destination Path</label>
                <input
                  type="text"
                  value={ctaHref}
                  onChange={(e) => setCtaHref(e.target.value)}
                  className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#F1F3F5]">
              <div className="flex flex-wrap items-center gap-5 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBanner}
                    onChange={(e) => setShowBanner(e.target.checked)}
                    className="border-gray-300 text-[#0D3B85]"
                  />
                  <span className="font-semibold text-[#111111]">Show in top promo bar</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCountdown}
                    onChange={(e) => setShowCountdown(e.target.checked)}
                    className="border-gray-300 text-[#0D3B85]"
                  />
                  <span className="font-semibold text-[#111111]">Show live countdown timer</span>
                </label>
              </div>

              <Button type="submit" variant="primary" disabled={isSubmitting} className="gap-1.5 rounded-md">
                <Plus className="w-4 h-4" />
                <span>{isSubmitting ? 'Publishing...' : 'Publish Promo & Countdown'}</span>
              </Button>
            </div>
          </form>

          <div className="bg-white border border-[#E5E7EB] rounded-md p-6 space-y-4">
            <h2 className="text-base font-extrabold text-[#091F44]">Configured Promo Campaigns ({promos.length})</h2>

            {isLoading ? (
              <div className="text-xs text-[#6B6E68]">Loading campaigns...</div>
            ) : promos.length === 0 ? (
              <div className="text-xs text-[#6B6E68] py-4">
                No promo campaigns have been created yet. Use the form above to launch one with a live countdown.
              </div>
            ) : (
              <div className="space-y-3">
                {promos.map((promo) => (
                  <div
                    key={promo.id}
                    className="p-4 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2 py-0.5 bg-[#0D3B85] text-white text-[11px] font-bold">
                          {promo.code}
                        </span>
                        <span className="text-sm font-extrabold text-[#111111]">{promo.title}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase ${
                            promo.isActive ? 'bg-[#F3F8EC] text-[#4E7525]' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{promo.isActive ? 'Active' : 'Paused'}</span>
                        </span>
                      </div>
                      <p className="text-xs text-[#6B6E68]">{promo.bannerText}</p>
                      <div className="flex items-center gap-4 text-[11px] text-[#6B6E68] flex-wrap pt-1">
                        <span>
                          Discount:{' '}
                          <strong className="text-[#111111]">
                            {promo.discountType === 'percent'
                              ? `${promo.discountValue}%`
                              : `$${promo.discountValue.toFixed(2)} USD`}
                          </strong>
                        </span>
                        <span>
                          Redemptions: <strong className="text-[#111111]">{promo.redemptions}</strong>
                        </span>
                        <CountdownTimer endsAt={promo.endsAt} serverNow={serverNow} compact />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggle(promo, 'isActive')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#D1D5DB] text-xs font-semibold hover:border-[#0D3B85] cursor-pointer"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{promo.isActive ? 'Pause' : 'Activate'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(promo, 'showBanner')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#D1D5DB] text-xs font-semibold hover:border-[#0D3B85] cursor-pointer"
                      >
                        <span>{promo.showBanner ? 'Hide Banner' : 'Show Banner'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExtendHours(promo, 24)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-[#D1D5DB] text-xs font-semibold hover:border-[#0D3B85] cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>+24h</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(promo)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete ${promo.code}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

