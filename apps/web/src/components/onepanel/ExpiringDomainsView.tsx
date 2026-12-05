'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Clock, ShieldCheck, RefreshCw, ArrowRight } from 'lucide-react';
import { Button, Badge } from '@oneallhost/ui';
import { clientAuthHeaders } from '@/lib/session';

interface ExpiringDomainItem {
  id: string;
  name: string;
  expiresAt: string;
  status: string;
  autoRenew: boolean;
  daysLeft: number;
}

export const ExpiringDomainsView: React.FC = () => {
  const [expiringDomains, setExpiringDomains] = useState<ExpiringDomainItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDomains = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/domains', { headers: clientAuthHeaders() });
      const data = res.ok ? await res.json() : { domains: [] };
      const domains = Array.isArray(data?.domains) ? data.domains : [];
      const now = Date.now();
      const soon = domains
        .map((d: any) => {
          const daysLeft = Math.ceil((new Date(d.expiresAt).getTime() - now) / 86400000);
          return { ...d, daysLeft };
        })
        .filter((d: ExpiringDomainItem) => d.status === 'expiring_soon' || d.status === 'expired' || d.daysLeft <= 60)
        .sort((a: ExpiringDomainItem, b: ExpiringDomainItem) => a.daysLeft - b.daysLeft);

      setExpiringDomains(soon);
    } catch {
      setExpiringDomains([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDomains();
  }, [loadDomains]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBEBE7] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">Expiring Domains &amp; Auto-Renewal</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Monitor registrations expiring within 60 days and settle renewals early to avoid redemption fees.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadDomains} className="text-xs font-semibold gap-1.5 rounded-md">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {isLoading ? (
        <div className="p-8 bg-white rounded-md border border-[#EBEBE7] text-center text-xs text-[#6B6E68]">
          Checking domain expiration schedules...
        </div>
      ) : expiringDomains.length > 0 ? (
        <div className="bg-white rounded-md border border-[#EBEBE7] overflow-hidden divide-y divide-[#EBEBE7]">
          {expiringDomains.map((dom) => (
            <div key={dom.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span className="font-bold text-sm text-[#111111]">{dom.name}</span>
                  <Badge variant={dom.daysLeft <= 0 ? 'danger' : 'warning'}>
                    {dom.daysLeft <= 0 ? 'Expired' : `${dom.daysLeft}d left`}
                  </Badge>
                </div>
                <div className="text-xs text-[#6B6E68]">
                  Expires: {dom.expiresAt} &middot; Auto-Renew: {dom.autoRenew ? 'Enabled' : 'Manual'}
                </div>
              </div>
              <Link
                href={`/checkout?domain=${encodeURIComponent(dom.name)}&mode=renew`}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-md bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold shrink-0"
              >
                <span>Renew Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 bg-white rounded-md border border-[#EBEBE7] text-center space-y-3">
          <div className="w-12 h-12 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="text-sm font-bold text-[#111111]">All Domains Are Up to Date</div>
          <p className="text-xs text-[#6B6E68] max-w-sm mx-auto">
            None of your registered domains are scheduled to expire in the next 60 days.
          </p>
          <Link href="/dashboard/domain-list" className="inline-block pt-2">
            <Button variant="outline" size="sm" className="text-xs font-semibold rounded-md">
              View All Domains
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};

