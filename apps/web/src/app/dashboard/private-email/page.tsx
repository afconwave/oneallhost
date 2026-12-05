'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@oneallhost/ui';
import {
  Mail,
  ShieldCheck,
  Plus,
  ExternalLink,
  Search,
  Sparkles,
  X,
  Settings2,
} from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';

export default function PrivateEmailPage() {
  const [domains, setDomains] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [bannerOpen, setBannerOpen] = useState(true);

  useEffect(() => {
    fetch('/api/users/domains', { headers: clientAuthHeaders() })
      .then((res) => (res.ok ? res.json() : { domains: [] }))
      .then((data) => {
        setDomains(Array.isArray(data?.domains) ? data.domains : []);
      })
      .catch(() => setDomains([]))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredDomains = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return domains;
    return domains.filter((d) => String(d.name || '').toLowerCase().includes(q));
  }, [domains, query]);

  return (
    <div className="space-y-6">
      {/* Header (hPanel Emails Style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D1E20] tracking-tight">Emails</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Manage @yourdomain.com business email plans, MX records, and DKIM/SPF/DMARC security.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/hosting/email"
            className="h-9 px-4 rounded-full border border-[#DCDDD8] bg-white hover:bg-[#FAFAF9] text-xs font-bold text-[#111111] inline-flex items-center gap-1.5"
          >
            <span>Buy email</span>
          </Link>
          <Link
            href="/checkout?plan=email-starter&amount=1.25"
            className="h-9 px-4 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Business Mail</span>
          </Link>
        </div>
      </div>

      {/* Dismissible Feature Banner */}
      {bannerOpen && (
        <div className="rounded-2xl bg-gradient-to-r from-[#091F44] via-[#0D3B85] to-[#1B6FC9] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative">
          <div className="flex items-start gap-3 pr-6">
            <span className="px-2 py-0.5 rounded-full bg-[#7CB342] text-[#071736] text-[10px] font-black uppercase shrink-0 mt-0.5">
              NEW
            </span>
            <div className="space-y-0.5">
              <div className="text-sm font-bold">
                Automatic SPF, DKIM &amp; DMARC Enforcement
              </div>
              <p className="text-xs text-blue-100">
                Anycast DNS automatically aligns MX and authentication records for every domain managed in Onepanel.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href="https://webmail.oneallhost.com"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-white text-[#091F44] hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <span>Open Webmail</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setBannerOpen(false)}
              aria-label="Dismiss banner"
              className="p-1.5 rounded-full text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B6E68] absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search domains for email setup..."
          className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#111111] outline-none focus:border-[#1B6FC9]"
        />
      </div>

      {/* Email Domains Table (populated from real /api/users/domains) */}
      <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
        {isLoading ? (
          <div className="p-10 text-center text-xs text-[#6B6E68]">Loading your domains...</div>
        ) : filteredDomains.length > 0 ? (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain / Plan</TableHead>
                  <TableHead>Expiration</TableHead>
                  <TableHead>DNS Auth</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDomains.map((dom) => (
                  <TableRow key={dom.id} className="hover:bg-[#F7F8FC] text-xs">
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center shrink-0">
                          <Mail className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="font-bold text-[#111111]">@{dom.name}</div>
                          <div className="text-[11px] text-[#6B6E68] flex items-center gap-1.5">
                            <span>Business Mail Ready</span>
                            <span className="px-1.5 py-0.2 rounded bg-[#EFF5FC] text-[#1B6FC9] text-[9px] font-bold">
                              $1.25/mo
                            </span>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-[#6B6E68]">{dom.expiresAt}</TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 text-[#4E7525] font-semibold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>SPF/DKIM Ready</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href="/dashboard/domain-list"
                          className="px-3 py-1.5 rounded-full border border-[#DCDDD8] text-xs font-semibold text-[#111111] hover:bg-[#F7F8FC] inline-flex items-center gap-1"
                        >
                          <Settings2 className="w-3.5 h-3.5" />
                          <span>MX / DNS</span>
                        </Link>
                        <Link
                          href={`/checkout?plan=email-starter&domain=${encodeURIComponent(dom.name)}&amount=1.25`}
                          className="px-3.5 py-1.5 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold"
                        >
                          Order Mailbox
                        </Link>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EFF5FC] text-[#1B6FC9] flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-[#111111]">No domains available for email yet</div>
            <p className="text-xs text-[#6B6E68] max-w-sm mx-auto">
              Register a domain name first to attach @yourdomain.com mailboxes and automated DNS authentication.
            </p>
            <Link
              href="/domains/domain-name-search"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register a Domain</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
