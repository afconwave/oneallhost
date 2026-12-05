'use client';

import React, { useState, useEffect } from 'react';
import { Button, toast } from '@oneallhost/ui';
import {
  Globe,
  ShieldCheck,
  Lock,
  Plus,
  Trash2,
  KeyRound,
  Server,
  X,
  Check,
  Copy,
} from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';

export interface DnsRecord {
  id: string;
  type: string;
  host: string;
  value: string;
  ttl: number;
  priority?: number;
}

interface DomainManageModalProps {
  domain: any;
  onClose: () => void;
  onDomainUpdated: (updated: any) => void;
}

export const DomainManageModal: React.FC<DomainManageModalProps> = ({
  domain,
  onClose,
  onDomainUpdated,
}) => {
  const [modalTab, setModalTab] = useState<'dns' | 'nameservers' | 'security' | 'epp'>('dns');
  const [dnsRecords, setDnsRecords] = useState<DnsRecord[]>([]);

  const [newRecType, setNewRecType] = useState<'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT'>('A');
  const [newRecHost, setNewRecHost] = useState('@');
  const [newRecValue, setNewRecValue] = useState('');
  const [newRecTtl, setNewRecTtl] = useState(3600);
  const [isSavingRecord, setIsSavingRecord] = useState(false);

  const [nsMode, setNsMode] = useState<'default' | 'custom'>('default');
  const [customNs1, setCustomNs1] = useState('ns1.oneallhost.com');
  const [customNs2, setCustomNs2] = useState('ns2.oneallhost.com');
  const [isSavingNs, setIsSavingNs] = useState(false);

  const [eppInfo, setEppInfo] = useState<{ note?: string; registrarStatus?: string; authCode?: string } | null>(null);
  const [isGeneratingEpp, setIsGeneratingEpp] = useState(false);
  const [copiedEpp, setCopiedEpp] = useState(false);

  useEffect(() => {
    if (!domain) return;
    setModalTab('dns');
    setEppInfo(null);
    setCopiedEpp(false);

    const domainNs: string[] = Array.isArray(domain.nameservers) ? domain.nameservers : [];
    const isCustom = domainNs.length >= 2 && !domainNs.every((n) => n.includes('oneallhost.com'));
    setNsMode(isCustom ? 'custom' : 'default');
    setCustomNs1(domainNs[0] || 'ns1.oneallhost.com');
    setCustomNs2(domainNs[1] || 'ns2.oneallhost.com');

    fetch(`/api/domains/${domain.id}/dns`, { headers: clientAuthHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setDnsRecords(Array.isArray(data?.records) ? data.records : []);
      })
      .catch(() => setDnsRecords([]));
  }, [domain]);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain || !newRecValue) return;
    setIsSavingRecord(true);
    try {
      const res = await fetch(`/api/domains/${domain.id}/dns`, {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          type: newRecType,
          host: newRecHost || '@',
          value: newRecValue,
          ttl: Number(newRecTtl),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.records)) {
          setDnsRecords(data.records);
        } else if (data?.record) {
          setDnsRecords((prev) => [...prev, data.record]);
        }
        setNewRecValue('');
        toast.success(data?.note || 'DNS record saved.');
      } else {
        const err = await res.json().catch(() => ({}));
        toast.error(err?.error || 'Could not save DNS record');
      }
    } finally {
      setIsSavingRecord(false);
    }
  };

  const handleDeleteRecord = async (recId: string) => {
    if (!domain) return;
    try {
      const res = await fetch(`/api/domains/${domain.id}/dns/${recId}`, {
        method: 'DELETE',
        headers: clientAuthHeaders(),
      });
      if (res.ok) {
        setDnsRecords((prev) => prev.filter((r) => r.id !== recId));
      }
    } catch {}
  };

  const handleToggleWhoisPrivacy = async () => {
    const next = !domain.whoisPrivacy;
    try {
      const res = await fetch(`/api/domains/${domain.id}/whois`, {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ enabled: next }),
      });
      if (res.ok) onDomainUpdated({ ...domain, whoisPrivacy: next });
    } catch {}
  };

  const handleToggleTransferLock = async () => {
    const next = !domain.transferLock;
    try {
      const res = await fetch(`/api/domains/${domain.id}/lock`, {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ enabled: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        onDomainUpdated({ ...domain, transferLock: next });
        toast.success(data?.note || `Transfer lock ${next ? 'enabled' : 'disabled'}.`);
      }
    } catch {}
  };

  const handleSaveNameservers = async () => {
    if (!domain) return;
    const nameservers =
      nsMode === 'default'
        ? ['ns1.oneallhost.com', 'ns2.oneallhost.com']
        : [customNs1.trim(), customNs2.trim()].filter(Boolean);
    if (nameservers.length < 2) {
      toast.error('Provide at least two valid nameservers.');
      return;
    }
    setIsSavingNs(true);
    try {
      const res = await fetch(`/api/domains/${domain.id}/nameservers`, {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ nameservers }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || 'Failed to update nameservers');
        return;
      }
      onDomainUpdated({ ...domain, nameservers });
      toast.success(data?.note || 'Nameservers updated.');
    } finally {
      setIsSavingNs(false);
    }
  };

  const handleGenerateEpp = async () => {
    setIsGeneratingEpp(true);
    try {
      const res = await fetch(`/api/domains/${domain.id}/epp`, {
        method: 'POST',
        headers: clientAuthHeaders(),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || 'Failed to query EPP status');
        return;
      }
      setEppInfo({
        note: data.note,
        registrarStatus: data.registrarStatus,
        authCode: data.authCode,
      });
    } finally {
      setIsGeneratingEpp(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-[#EBEBE7] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="p-5 border-b border-[#EBEBE7] flex items-center justify-between bg-[#FAFAF9]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0D3B85] text-white flex items-center justify-center">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#111111] font-mono">{domain.name}</h2>
              <div className="text-[11px] text-[#6B6E68]">
                Expires: {domain.expiresAt} &middot; Anycast DNS Active
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6E68] hover:text-[#111111] hover:bg-gray-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-[#EBEBE7] px-5 bg-white text-xs overflow-x-auto">
          {[
            { id: 'dns' as const, label: 'DNS Zone Records' },
            { id: 'nameservers' as const, label: 'Nameservers' },
            { id: 'security' as const, label: 'Privacy & Lock' },
            { id: 'epp' as const, label: 'Transfer & EPP' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setModalTab(tab.id)}
              className={`py-3 px-4 font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                modalTab === tab.id
                  ? 'border-[#0D3B85] text-[#0D3B85]'
                  : 'border-transparent text-[#6B6E68] hover:text-[#111111]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {modalTab === 'dns' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddRecord}
                className="p-4 rounded-xl bg-[#FAFAF9] border border-[#EBEBE7] space-y-3"
              >
                <div className="font-bold text-[#111111]">Add DNS Record</div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={newRecType}
                    onChange={(e) => setNewRecType(e.target.value as any)}
                    className="h-9 px-2.5 rounded-lg border border-[#DCDDD8] bg-white font-mono text-xs"
                  >
                    <option value="A">A</option>
                    <option value="AAAA">AAAA</option>
                    <option value="CNAME">CNAME</option>
                    <option value="MX">MX</option>
                    <option value="TXT">TXT</option>
                  </select>
                  <input
                    type="text"
                    value={newRecHost}
                    onChange={(e) => setNewRecHost(e.target.value)}
                    placeholder="Host (@, www)"
                    className="h-9 px-3 rounded-lg border border-[#DCDDD8] bg-white font-mono"
                  />
                  <input
                    type="text"
                    required
                    value={newRecValue}
                    onChange={(e) => setNewRecValue(e.target.value)}
                    placeholder="Target IP or value"
                    className="h-9 px-3 rounded-lg border border-[#DCDDD8] bg-white font-mono sm:col-span-2"
                  />
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-2 text-[11px] text-[#6B6E68]">
                    <span>TTL:</span>
                    <select
                      value={newRecTtl}
                      onChange={(e) => setNewRecTtl(Number(e.target.value))}
                      className="h-7 px-2 rounded border border-[#DCDDD8] bg-white text-[11px]"
                    >
                      <option value={300}>5 mins (300)</option>
                      <option value={3600}>1 hour (3600)</option>
                      <option value={86400}>1 day (86400)</option>
                    </select>
                  </div>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    className="bg-[#0D3B85] hover:bg-[#1B6FC9] h-8 px-4 text-xs font-bold gap-1"
                    isLoading={isSavingRecord}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Record</span>
                  </Button>
                </div>
              </form>

              <div className="rounded-xl border border-[#EBEBE7] overflow-hidden">
                <div className="bg-[#FAFAF9] px-4 py-2.5 font-bold text-[#111111] border-b border-[#EBEBE7]">
                  Active DNS Records ({dnsRecords.length})
                </div>
                {dnsRecords.length > 0 ? (
                  <div className="divide-y divide-[#EBEBE7]">
                    {dnsRecords.map((rec) => (
                      <div key={rec.id} className="p-3 px-4 flex items-center justify-between hover:bg-[#FAFAF9]">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0D3B85] font-mono font-bold text-[10px]">
                            {rec.type}
                          </span>
                          <span className="font-mono font-bold text-[#111111]">{rec.host}</span>
                          <span className="text-[#6B6E68]">&rarr;</span>
                          <span className="font-mono text-[#6B6E68] truncate">{rec.value}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(rec.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          title="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-[#6B6E68]">No custom records configured yet.</div>
                )}
              </div>
            </div>
          )}

          {modalTab === 'nameservers' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-[#0D3B85] flex items-center gap-3">
                <Server className="w-5 h-5 shrink-0" />
                <div>
                  <div className="font-bold">Authoritative Nameservers</div>
                  <div className="text-[11px]">
                    Updates propagate globally across Anycast DNS nodes within minutes.
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-start gap-3 p-4 rounded-xl border border-[#EBEBE7] cursor-pointer hover:bg-[#FAFAF9]">
                  <input
                    type="radio"
                    name="nsMode"
                    checked={nsMode === 'default'}
                    onChange={() => setNsMode('default')}
                    className="mt-1"
                  />
                  <div>
                    <div className="font-bold text-[#111111]">Oneallhost Anycast BasicDNS</div>
                    <div className="text-[11px] text-[#6B6E68]">ns1.oneallhost.com &middot; ns2.oneallhost.com</div>
                  </div>
                </label>

                <label className="flex items-start gap-3 p-4 rounded-xl border border-[#EBEBE7] cursor-pointer hover:bg-[#FAFAF9]">
                  <input
                    type="radio"
                    name="nsMode"
                    checked={nsMode === 'custom'}
                    onChange={() => setNsMode('custom')}
                    className="mt-1"
                  />
                  <div className="w-full space-y-2">
                    <div className="font-bold text-[#111111]">Custom Nameservers</div>
                    {nsMode === 'custom' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <input
                          type="text"
                          value={customNs1}
                          onChange={(e) => setCustomNs1(e.target.value)}
                          placeholder="Nameserver 1"
                          className="h-9 px-3 rounded-lg border border-[#DCDDD8] font-mono text-xs"
                        />
                        <input
                          type="text"
                          value={customNs2}
                          onChange={(e) => setCustomNs2(e.target.value)}
                          placeholder="Nameserver 2"
                          className="h-9 px-3 rounded-lg border border-[#DCDDD8] font-mono text-xs"
                        />
                      </div>
                    )}
                  </div>
                </label>
              </div>
              <div className="pt-2 flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  isLoading={isSavingNs}
                  onClick={handleSaveNameservers}
                  className="bg-[#0D3B85] hover:bg-[#1B6FC9] text-xs font-bold"
                >
                  Save Nameservers
                </Button>
              </div>
            </div>
          )}

          {modalTab === 'security' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-[#EBEBE7] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-[#111111]">WHOIS Identity Privacy</div>
                    <div className="text-[11px] text-[#6B6E68]">
                      Mask registrant details from public WHOIS scraping.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleWhoisPrivacy}
                  className={`px-4 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                    domain.whoisPrivacy
                      ? 'bg-[#7CB342] text-white'
                      : 'bg-gray-200 text-[#111111]'
                  }`}
                >
                  {domain.whoisPrivacy ? 'Enabled' : 'Disabled'}
                </button>
              </div>

              <div className="p-4 rounded-xl border border-[#EBEBE7] flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0D3B85] flex items-center justify-center shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-[#111111]">Registrar Transfer Lock</div>
                    <div className="text-[11px] text-[#6B6E68]">
                      Prevent unauthorized outbound domain transfers.
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleTransferLock}
                  className={`px-4 py-1.5 rounded-lg font-bold text-xs cursor-pointer ${
                    domain.transferLock
                      ? 'bg-[#0D3B85] text-white'
                      : 'bg-gray-200 text-[#111111]'
                  }`}
                >
                  {domain.transferLock ? 'Locked' : 'Unlocked'}
                </button>
              </div>
            </div>
          )}

          {modalTab === 'epp' && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-[#FAFAF9] border border-[#EBEBE7] space-y-3">
                <div className="flex items-center gap-2 font-bold text-[#111111]">
                  <KeyRound className="w-4 h-4 text-[#0D3B85]" />
                  <span>EPP / Authorization Code</span>
                </div>
                <p className="text-[11px] text-[#6B6E68] leading-relaxed">
                  Generate your authorization code to transfer this domain to another registrar.
                </p>

                {!eppInfo ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={handleGenerateEpp}
                    isLoading={isGeneratingEpp}
                    className="bg-[#0D3B85] hover:bg-[#1B6FC9] text-xs font-bold"
                  >
                    Check Transfer / EPP Status
                  </Button>
                ) : (
                  <div className="p-3.5 rounded-lg bg-white border border-[#DCDDD8] space-y-2">
                    {eppInfo.registrarStatus && (
                      <div className="text-xs font-bold text-[#091F44]">
                        Registrar Status: <span className="text-[#4E7525]">{eppInfo.registrarStatus}</span>
                      </div>
                    )}
                    {eppInfo.note && <p className="text-xs text-[#6B6E68]">{eppInfo.note}</p>}
                    {eppInfo.authCode && (
                      <div className="flex items-center justify-between pt-1 font-mono text-sm font-bold text-[#0D3B85]">
                        <span>{eppInfo.authCode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(eppInfo.authCode || '');
                            setCopiedEpp(true);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-sans font-bold text-[#111111] hover:text-[#0D3B85] cursor-pointer"
                        >
                          {copiedEpp ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                          <span>{copiedEpp ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

