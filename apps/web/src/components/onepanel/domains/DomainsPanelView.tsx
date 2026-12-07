'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Badge,
  Button,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@oneallhost/ui';
import {
  Globe,
  ShieldCheck,
  Lock,
  Settings2,
  Plus,
  Search,
  ArrowRightLeft,
} from 'lucide-react';
import { DomainSearchBar, BulkDomainSearch } from '@/components/domains';
import { clientAuthHeaders } from '@/lib/session';
import { DomainManageModal } from './DomainManageModal';

export const DomainsPanelView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'inventory' | 'register' | 'bulk'>('inventory');
  const [ownedDomains, setOwnedDomains] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expiring'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [managingDomain, setManagingDomain] = useState<any | null>(null);

  const fetchDomains = () => {
    setIsLoading(true);
    fetch('/api/users/domains', { headers: clientAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.domains)) {
          setOwnedDomains(data.domains);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchDomains();
  }, []);

  const filteredDomains = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ownedDomains.filter((d) => {
      const matchesQ = !q || String(d.name || '').toLowerCase().includes(q);
      const isExpiring = d.status === 'Expiring' || (typeof d.daysLeft === 'number' && d.daysLeft < 60);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'expiring' && isExpiring) ||
        (statusFilter === 'active' && !isExpiring);
      return matchesQ && matchesStatus;
    });
  }, [ownedDomains, searchTerm, statusFilter]);

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredDomains.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDomains.map((d) => d.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      {/* hPanel Domains Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D1E20] tracking-tight">Domains</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Manage registrations, Anycast DNS zones, WHOIS privacy, and transfer locks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/domains/transfer"
            className="h-9 px-4 rounded-full border border-[#DCDDD8] bg-white hover:bg-[#FAFAF9] text-xs font-bold text-[#111111] inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowRightLeft className="w-3.5 h-3.5 text-[#0D3B85]" />
            <span>Transfer an existing domain</span>
          </Link>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className="h-9 px-4 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Get a new domain</span>
          </button>
        </div>
      </div>

      {/* Flattened Underline Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E5E7EB] text-xs overflow-x-auto">
        {[
          { id: 'inventory' as const, label: `Portfolio (${ownedDomains.length})` },
          { id: 'register' as const, label: 'Register New' },
          { id: 'bulk' as const, label: 'Bulk Search' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-none border-b-2 -mb-px font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#0D3B85] text-[#091F44] bg-white'
                : 'border-transparent text-[#6B6E68] hover:text-[#111111]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Search & Filter Row (hPanel style) */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B6E68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search domains..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#E5E7EB] bg-white text-xs text-[#111111] outline-none focus:border-[#0D3B85]"
              />
            </div>

            <select
              aria-label="Filter domain status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="h-10 px-4 rounded-xl border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111111] outline-none focus:border-[#0D3B85] sm:w-48"
            >
              <option value="all">All domains</option>
              <option value="active">Active</option>
              <option value="expiring">Expiring soon</option>
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden shadow-2xs">
            {isLoading ? (
              <div className="p-10 text-center text-xs text-[#6B6E68]">Loading domains...</div>
            ) : filteredDomains.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <input
                          type="checkbox"
                          aria-label="Select all domains"
                          checked={
                            filteredDomains.length > 0 &&
                            selectedIds.length === filteredDomains.length
                          }
                          onChange={toggleSelectAll}
                        />
                      </TableHead>
                      <TableHead>Domain name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Expiration date</TableHead>
                      <TableHead>Protection</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDomains.map((dom) => (
                      <TableRow key={dom.id} className="hover:bg-[#F7F8FC]">
                        <TableCell>
                          <input
                            type="checkbox"
                            aria-label={`Select ${dom.name}`}
                            checked={selectedIds.includes(dom.id)}
                            onChange={() => toggleSelectOne(dom.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-lg bg-[#EBF3FE] text-[#0D3B85] flex items-center justify-center shrink-0">
                              <Globe className="w-4 h-4" />
                            </span>
                            <div>
                              <div className="font-bold text-sm text-[#111111]">{dom.name}</div>
                              <div className="text-[11px] text-[#6B6E68]">Anycast DNS</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111]">
                            <span className="w-2 h-2 rounded-full bg-[#7CB342]" />
                            <span>{dom.status || 'Active'}</span>
                          </span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#6B6E68]">
                          {dom.expiresAt}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            {dom.whoisPrivacy && (
                              <Badge variant="success" className="text-[10px]">
                                <ShieldCheck className="w-3 h-3 mr-1" />
                                Privacy
                              </Badge>
                            )}
                            {dom.transferLock && (
                              <Badge variant="neutral" className="text-[10px]">
                                <Lock className="w-3 h-3 mr-1" />
                                Locked
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setManagingDomain(dom)}
                            className="text-xs font-bold gap-1 border-[#DCDDD8] rounded-full hover:border-[#0D3B85] hover:text-[#0D3B85]"
                          >
                            <Settings2 className="w-3.5 h-3.5" />
                            <span>Manage</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF3FE] text-[#0D3B85] flex items-center justify-center mx-auto">
                  <Globe className="w-6 h-6" />
                </div>
                <div className="text-sm font-bold text-[#111111]">No domains found</div>
                <p className="text-xs text-[#6B6E68] max-w-sm mx-auto">
                  {searchTerm
                    ? 'Try clearing your search filter.'
                    : 'Register your first domain name to configure DNS zones and WHOIS privacy.'}
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('register')}
                  className="px-4 py-2 rounded-full bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs font-bold cursor-pointer"
                >
                  Search &amp; Register Domain
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'register' && (
        <div className="bg-gradient-to-br from-[#091F44] to-[#0D3B85] p-6 sm:p-8 rounded-2xl text-white space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white">Register a New Domain</h2>
            <p className="text-xs text-blue-100">
              Live registry availability check across 400+ extensions.
            </p>
          </div>
          <DomainSearchBar />
        </div>
      )}

      {activeTab === 'bulk' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E5E7EB]">
          <BulkDomainSearch />
        </div>
      )}

      {managingDomain && (
        <DomainManageModal
          domain={managingDomain}
          onClose={() => setManagingDomain(null)}
          onDomainUpdated={(updated) => {
            setManagingDomain(updated);
            setOwnedDomains((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
          }}
        />
      )}
    </div>
  );
};

