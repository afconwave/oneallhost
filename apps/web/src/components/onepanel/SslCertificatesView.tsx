'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock, RefreshCw, Globe } from 'lucide-react';
import { Button, Badge } from '@oneallhost/ui';
import { clientAuthHeaders } from '@/lib/session';

interface SslInspection {
  isValid: boolean;
  issuer: string;
  validTo: string;
  daysRemaining: number;
  protocol: string;
}

interface DomainSslRow {
  id: string;
  name: string;
  ssl?: SslInspection;
  checking?: boolean;
}

export const SslCertificatesView: React.FC = () => {
  const [rows, setRows] = useState<DomainSslRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [customDomain, setCustomDomain] = useState('');
  const [customResult, setCustomResult] = useState<{ domain: string; ssl: SslInspection } | null>(null);
  const [isCheckingCustom, setIsCheckingCustom] = useState(false);

  const inspectDomainSsl = useCallback(async (domainName: string): Promise<SslInspection | undefined> => {
    try {
      const res = await fetch(`/api/v1/tools/ssl-checker?domain=${encodeURIComponent(domainName)}`);
      if (!res.ok) return undefined;
      const data = await res.json();
      return data?.ssl;
    } catch {
      return undefined;
    }
  }, []);

  const loadPortfolioSsl = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/domains', { headers: clientAuthHeaders() });
      const data = res.ok ? await res.json() : { domains: [] };
      const domains = Array.isArray(data?.domains) ? data.domains : [];
      const initial: DomainSslRow[] = domains.map((d: any) => ({ id: d.id, name: d.name, checking: true }));
      setRows(initial);

      const inspected = await Promise.all(
        initial.map(async (item) => ({
          ...item,
          ssl: await inspectDomainSsl(item.name),
          checking: false,
        }))
      );
      setRows(inspected);
    } finally {
      setIsLoading(false);
    }
  }, [inspectDomainSsl]);

  useEffect(() => {
    loadPortfolioSsl();
  }, [loadPortfolioSsl]);

  const handleCheckCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = customDomain.trim().toLowerCase().replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
    if (!target) return;
    setIsCheckingCustom(true);
    const ssl = await inspectDomainSsl(target);
    if (ssl) setCustomResult({ domain: target, ssl });
    setIsCheckingCustom(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBE7] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">SSL / TLS Certificates</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Inspect live HTTPS certificates, issuer details, TLS protocol, and renewal days across your domains.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadPortfolioSsl}
          className="text-xs font-semibold gap-1.5 border-[#DCDDD8] rounded-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          <span>Sync Live TLS</span>
        </Button>
      </div>

      {/* Live On-Demand TLS Probe */}
      <form onSubmit={handleCheckCustom} className="bg-white border border-[#EBEBE7] rounded-md p-4 flex flex-col sm:flex-row gap-2.5">
        <input
          type="text"
          value={customDomain}
          onChange={(e) => setCustomDomain(e.target.value)}
          placeholder="Check live TLS certificate for any hostname (e.g. oneallhost.com)"
          className="flex-1 h-10 px-3 border border-[#D1D5DB] rounded-md text-xs focus:outline-none focus:border-[#0D3B85]"
        />
        <Button type="submit" variant="primary" size="sm" isLoading={isCheckingCustom} className="rounded-md h-10 px-5 text-xs">
          Inspect TLS Certificate
        </Button>
      </form>

      {customResult && (
        <div className="bg-white border border-[#D8E2F3] rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-bold text-[#091F44] flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#0D3B85]" />
              <span>{customResult.domain}</span>
            </div>
            <div className="text-[#6B6E68]">
              Issuer: {customResult.ssl.issuer} &bull; Protocol: {customResult.ssl.protocol} &bull; Expires:{' '}
              {customResult.ssl.validTo}
            </div>
          </div>
          <Badge variant={customResult.ssl.isValid ? 'success' : 'warning'}>
            {customResult.ssl.isValid ? `Valid (${customResult.ssl.daysRemaining}d left)` : 'Invalid / No TLS'}
          </Badge>
        </div>
      )}

      {/* Account Domain SSL Status List */}
      <div className="bg-white rounded-md border border-[#EBEBE7] overflow-hidden">
        {isLoading && rows.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6B6E68]">Loading domain certificates...</div>
        ) : rows.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-[#0D3B85] mx-auto" />
            <div className="text-sm font-bold text-[#111111]">No Registered Domains Yet</div>
            <p className="text-xs text-[#6B6E68] max-w-md mx-auto">
              Every domain registered or hosted through Oneallhost supports automated Let&apos;s Encrypt and PositiveSSL HTTPS certificates.
            </p>
            <Link
              href="/security/ssl-certificates"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#0D3B85] text-white text-xs font-bold"
            >
              Browse SSL Plans
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#EBEBE7]">
            {rows.map((row) => (
              <div key={row.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded bg-[#EFF5FC] text-[#0D3B85] flex items-center justify-center shrink-0">
                    <Globe className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="font-bold text-[#111111]">{row.name}</div>
                    {row.checking ? (
                      <div className="text-[#6B6E68]">Inspecting live TLS handshake...</div>
                    ) : row.ssl ? (
                      <div className="text-[#6B6E68]">
                        {row.ssl.issuer} &bull; {row.ssl.protocol} &bull; Valid To: {row.ssl.validTo}
                      </div>
                    ) : (
                      <div className="text-[#6B6E68]">Could not reach port 443</div>
                    )}
                  </div>
                </div>
                {row.ssl && (
                  <Badge variant={row.ssl.isValid ? 'success' : 'warning'}>
                    {row.ssl.isValid ? `HTTPS Active (${row.ssl.daysRemaining}d)` : 'Pending / HTTP Only'}
                  </Badge>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

