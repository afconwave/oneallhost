'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Badge,
  Button,
  Input,
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@oneallhost/ui';
import {
  Download,
  CreditCard,
  Receipt,
  CheckCircle2,
  Plus,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Wallet,
  Zap,
  X,
  Trash2,
  Lock,
  Search,
  Globe,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { clientAuthHeaders } from '@/lib/session';

interface PaymentRecord {
  id: string;
  userId: string;
  client: string;
  method: string;
  amountUsd: number;
  amountXaf: number;
  status: string;
  item: string;
  reference: string;
  timestamp: string;
}

interface PaymentMethodRecord {
  id: string;
  userId: string;
  type: 'card' | 'momo';
  cardHolder: string;
  brand: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
  createdAt: string;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  balanceUsd: number;
  balanceXaf: number;
  autoDebitEnabled: boolean;
}

export const BillingPanelView: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = (searchParams?.get('tab') || 'overview') as 'overview' | 'history' | 'methods';

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [invoices, setInvoices] = useState<PaymentRecord[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodRecord[]>([]);
  const [domains, setDomains] = useState<any[]>([]);
  const [rentals, setRentals] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subQuery, setSubQuery] = useState('');

  // Add Card Modal
  const [addCardModalOpen, setAddCardModalOpen] = useState(false);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isDefaultCard, setIsDefaultCard] = useState(false);
  const [isSavingCard, setIsSavingCard] = useState(false);
  const [cardSaveError, setCardSaveError] = useState<string | null>(null);

  // Top-Up Modal
  const [topupModalOpen, setTopupModalOpen] = useState(false);
  const [topupAmountUsd, setTopupAmountUsd] = useState(25);
  const [customAmount, setCustomAmount] = useState('');
  const [topupMethod, setTopupMethod] = useState('MTN');
  const [isTopupSubmitting, setIsTopupSubmitting] = useState(false);
  const [topupSuccessMsg, setTopupSuccessMsg] = useState<string | null>(null);

  const [isUpdatingAutoDebit, setIsUpdatingAutoDebit] = useState(false);

  const fetchBillingData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const headers = clientAuthHeaders();
      const [userRes, invRes, methodRes, domRes, renRes] = await Promise.all([
        fetch('/api/users/me', { headers }),
        fetch('/api/users/invoices', { headers }),
        fetch('/api/payments/methods', { headers }),
        fetch('/api/users/domains', { headers }),
        fetch('/api/users/rentals', { headers }),
      ]);

      if (!invRes.ok || !methodRes.ok) {
        throw new Error('Failed to load billing ledgers from server');
      }

      const [userData, invData, methodData, domData, renData] = await Promise.all([
        userRes.ok ? userRes.json() : { user: null },
        invRes.json(),
        methodRes.json(),
        domRes.ok ? domRes.json() : { domains: [] },
        renRes.ok ? renRes.json() : { rentals: [] },
      ]);

      if (userData?.user) {
        setUserProfile(userData.user);
        if (!cardHolder) setCardHolder(userData.user.name || 'Account Owner');
      }
      if (Array.isArray(invData?.invoices)) setInvoices(invData.invoices);
      if (Array.isArray(methodData?.methods)) setPaymentMethods(methodData.methods);
      if (Array.isArray(domData?.domains)) setDomains(domData.domains);
      if (Array.isArray(renData?.rentals)) setRentals(renData.rentals);
    } catch (err: any) {
      setError(err.message || 'Unable to load billing data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  const subscriptions = useMemo(() => {
    const domSubs = domains.map((d) => ({
      id: `dom-${d.id}`,
      name: d.name,
      type: 'ICANN Domain',
      billingDate: d.expiresAt || 'Active',
      status: d.status || 'Active',
      href: '/dashboard/domain-list',
    }));
    const renSubs = rentals.map((r) => ({
      id: `rnt-${r.id}`,
      name: r.subdomain,
      type: `Staging Lease (${r.durationValue || ''} ${r.durationType || 'term'})`,
      billingDate: r.expiresAt || 'Active',
      status: r.status || 'Active',
      href: '/dashboard/rentals',
    }));
    const all = [...domSubs, ...renSubs];
    const q = subQuery.trim().toLowerCase();
    if (!q) return all;
    return all.filter((s) => s.name.toLowerCase().includes(q) || s.type.toLowerCase().includes(q));
  }, [domains, rentals, subQuery]);

  const handleToggleAutoDebit = async () => {
    if (!userProfile) return;
    const newStatus = !userProfile.autoDebitEnabled;
    setIsUpdatingAutoDebit(true);
    try {
      const res = await fetch('/api/users/wallet/auto-debit', {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ enabled: newStatus }),
      });
      if (res.ok) {
        setUserProfile((prev) => (prev ? { ...prev, autoDebitEnabled: newStatus } : null));
      }
    } finally {
      setIsUpdatingAutoDebit(false);
    }
  };

  const handleTopupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalAmountUsd = customAmount ? parseFloat(customAmount) : topupAmountUsd;
    if (isNaN(finalAmountUsd) || finalAmountUsd <= 0) return;

    setIsTopupSubmitting(true);
    setTopupSuccessMsg(null);
    try {
      const finalAmountXaf = Math.round(finalAmountUsd * 615.5);
      const res = await fetch('/api/users/wallet/topup', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          amountUsd: finalAmountUsd,
          amountXaf: finalAmountXaf,
          paymentMethod: `${topupMethod} Mobile Money`,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTopupSuccessMsg(`Added $${finalAmountUsd.toFixed(2)} USD to your wallet!`);
        if (data.user) setUserProfile(data.user);
        const invRes = await fetch('/api/users/invoices', { headers: clientAuthHeaders() });
        if (invRes.ok) {
          const invData = await invRes.json();
          if (Array.isArray(invData?.invoices)) setInvoices(invData.invoices);
        }
        setTimeout(() => {
          setTopupModalOpen(false);
          setTopupSuccessMsg(null);
        }, 1200);
      }
    } finally {
      setIsTopupSubmitting(false);
    }
  };

  const handleSaveCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardHolder || !expiry) {
      setCardSaveError('Please fill out all required card details');
      return;
    }

    setIsSavingCard(true);
    setCardSaveError(null);
    try {
      const res = await fetch('/api/payments/methods', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          cardHolder,
          cardNumber,
          expiry,
          isDefault: isDefaultCard || paymentMethods.length === 0,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.method) {
          if (data.method.isDefault) {
            setPaymentMethods((prev) => [
              data.method,
              ...prev.map((m) => ({ ...m, isDefault: false })),
            ]);
          } else {
            setPaymentMethods((prev) => [...prev, data.method]);
          }
        }
        setCardNumber('');
        setExpiry('');
        setCvv('');
        setAddCardModalOpen(false);
      } else {
        const errData = await res.json();
        setCardSaveError(errData.error || 'Failed to save card');
      }
    } catch (err: any) {
      setCardSaveError(err.message || 'Error saving card');
    } finally {
      setIsSavingCard(false);
    }
  };

  const handleSetDefaultCard = async (id: string) => {
    const res = await fetch(`/api/payments/methods/${id}/default`, {
      method: 'PUT',
      headers: clientAuthHeaders(),
    });
    if (res.ok) {
      setPaymentMethods((prev) => prev.map((m) => ({ ...m, isDefault: m.id === id })));
    }
  };

  const handleRemoveCard = async (id: string) => {
    if (!confirm('Remove this saved payment method?')) return;
    const res = await fetch(`/api/payments/methods/${id}`, {
      method: 'DELETE',
      headers: clientAuthHeaders(),
    });
    if (res.ok) {
      setPaymentMethods((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const handleDownloadPdf = (inv: PaymentRecord) => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(13, 59, 133);
    doc.text('ONEALLHOST INC.', 20, 20);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(107, 110, 104);
    doc.text('ICANN Accredited Infrastructure • Yaoundé, Cameroon', 20, 26);
    doc.text(`Receipt Reference: ${inv.reference || inv.id}`, 20, 40);
    doc.text(`Date: ${new Date(inv.timestamp).toLocaleDateString()}`, 20, 46);
    autoTable(doc, {
      startY: 54,
      head: [['Item Description', 'Qty', 'USD', 'XAF']],
      body: [[inv.item, '1', `$${inv.amountUsd.toFixed(2)}`, `${inv.amountXaf.toLocaleString()} XAF`]],
      theme: 'grid',
      headStyles: { fillColor: [27, 111, 201], textColor: [255, 255, 255] },
      styles: { fontSize: 9 },
    });
    doc.save(`Invoice_${inv.reference || inv.id}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1D1E20] tracking-tight">
            {activeTab === 'history'
              ? 'Payment History'
              : activeTab === 'methods'
              ? 'Payment Methods'
              : 'Subscriptions & Wallet'}
          </h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Manage wallet credits, active subscriptions, payment cards, and official PDF receipts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchBillingData}
            className="text-xs font-semibold gap-1.5 border-[#DCDDD8] rounded-full"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Flattened Underline Tabs */}
      <div className="flex items-center gap-1 border-b border-[#E5E7EB] text-xs overflow-x-auto">
        {[
          { id: 'overview', label: 'Subscriptions & Wallet', href: '/dashboard/billing' },
          { id: 'history', label: `Payment History (${invoices.length})`, href: '/dashboard/billing?tab=history' },
          { id: 'methods', label: `Payment Methods (${paymentMethods.length})`, href: '/dashboard/billing?tab=methods' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => router.push(t.href)}
            className={`px-4 py-2.5 rounded-none border-b-2 -mb-px font-bold whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === t.id
                ? 'border-[#0D3B85] text-[#091F44] bg-white'
                : 'border-transparent text-[#6B6E68] hover:text-[#111111]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-44 bg-white rounded-2xl border border-[#E5E7EB]" />
          <div className="h-60 bg-white rounded-2xl border border-[#E5E7EB]" />
        </div>
      )}

      {!isLoading && error && (
        <div className="p-8 rounded-2xl bg-red-50 border border-red-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h3 className="text-sm font-bold text-red-900">Billing Service Unavailable</h3>
          <p className="text-xs text-red-700 max-w-sm mx-auto">{error}</p>
          <Button variant="primary" size="sm" onClick={fetchBillingData} className="bg-red-700 text-xs">
            Retry Connection
          </Button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="space-y-8">
          {/* TAB: OVERVIEW (Wallet + Auto-Debit + hPanel Subscriptions Table) */}
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-gradient-to-br from-black via-[#091F44] to-[#1B6FC9] text-white rounded-2xl p-6 sm:p-8 shadow-md flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                        <Wallet className="w-5 h-5 text-[#7CB342]" />
                      </div>
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                          Onepanel Wallet Balance
                        </span>
                        <div className="text-[11px] text-blue-100">
                          Instant checkout &amp; auto-renewals
                        </div>
                      </div>
                    </div>
                    <Badge variant="success" className="bg-[#7CB342]/20 text-[#9CCC65] border-[#7CB342]/30">
                      Active
                    </Badge>
                  </div>

                  <div className="my-6">
                    <div className="text-3xl sm:text-4xl font-bold font-mono tracking-tight text-white">
                      ${(userProfile?.balanceUsd ?? 0).toFixed(2)}{' '}
                      <span className="text-lg font-normal text-blue-200">USD</span>
                    </div>
                    <div className="text-sm font-mono text-blue-200 mt-1">
                      ≈ {(userProfile?.balanceXaf ?? 0).toLocaleString()} XAF
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-white/10">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => setTopupModalOpen(true)}
                      className="bg-[#1B6FC9] hover:bg-[#0D3B85] text-white font-bold text-xs gap-1.5 rounded-full px-5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Top-Up Balance</span>
                    </Button>
                    <span className="text-[11px] text-blue-200">
                      MTN MoMo, Orange Money, Wave, Visa, Mastercard &amp; USDT
                    </span>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E7EB] p-6 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-[#1B6FC9]" />
                      <h3 className="text-sm font-bold text-[#111111]">Auto-Debit Renewals</h3>
                    </div>
                    <p className="text-xs text-[#6B6E68] leading-relaxed">
                      Automatically renew expiring domains and services from your wallet balance.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#F7F8FC] border border-[#E5E7EB] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#111111]">Auto-Debit</span>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={userProfile?.autoDebitEnabled ?? true}
                          onChange={handleToggleAutoDebit}
                          disabled={isUpdatingAutoDebit}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1B6FC9]" />
                      </label>
                    </div>
                    <div className="text-[11px] text-[#6B6E68]">
                      {userProfile?.autoDebitEnabled
                        ? 'Enabled: renews 7 days prior to expiry.'
                        : 'Disabled: manual renewal required.'}
                    </div>
                  </div>

                  <div className="text-[11px] text-[#6B6E68] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#7CB342] shrink-0" />
                    <span>Zero service downtime protection</span>
                  </div>
                </div>
              </div>

              {/* hPanel-Style Subscriptions Table */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-[#111111]">Active Subscriptions</h2>
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-[#6B6E68] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={subQuery}
                      onChange={(e) => setSubQuery(e.target.value)}
                      placeholder="Search subscriptions..."
                      className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E5E7EB] bg-white text-xs outline-none focus:border-[#1B6FC9]"
                    />
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
                  {subscriptions.length > 0 ? (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Subscription</TableHead>
                            <TableHead>Service Type</TableHead>
                            <TableHead>Billing / Expiry Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Action</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {subscriptions.map((sub) => (
                            <TableRow key={sub.id} className="hover:bg-[#F7F8FC] text-xs">
                              <TableCell className="font-bold text-[#111111]">
                                <span className="inline-flex items-center gap-2">
                                  <Globe className="w-4 h-4 text-[#1B6FC9]" />
                                  <span>{sub.name}</span>
                                </span>
                              </TableCell>
                              <TableCell className="text-[#6B6E68]">{sub.type}</TableCell>
                              <TableCell className="font-mono text-[#6B6E68]">
                                {sub.billingDate}
                              </TableCell>
                              <TableCell>
                                <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111]">
                                  <span className="w-2 h-2 rounded-full bg-[#7CB342]" />
                                  <span>{sub.status}</span>
                                </span>
                              </TableCell>
                              <TableCell className="text-right">
                                <Link
                                  href={sub.href}
                                  className="px-4 py-1.5 rounded-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white text-xs font-bold inline-block transition-colors"
                                >
                                  Manage
                                </Link>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="p-10 text-center text-xs text-[#6B6E68]">
                      No active domain or staging subscriptions yet.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB: PAYMENT METHODS */}
          {(activeTab === 'methods' || activeTab === 'overview') && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#1B6FC9]" />
                    <span>Saved Payment Methods &amp; Cards</span>
                  </h2>
                  <p className="text-[11px] text-[#6B6E68] mt-0.5">
                    Save cards for one-click checkout and automated domain renewals.
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setCardSaveError(null);
                    setAddCardModalOpen(true);
                  }}
                  className="text-xs font-bold gap-1.5 bg-[#1B6FC9] hover:bg-[#0D3B85] text-white rounded-full"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Payment Card</span>
                </Button>
              </div>

              {paymentMethods.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {paymentMethods.map((pm) => {
                    const isVisa = pm.brand.toLowerCase().includes('visa');
                    const isMastercard = pm.brand.toLowerCase().includes('mastercard');
                    return (
                      <div
                        key={pm.id}
                        className={`p-5 rounded-2xl bg-white border flex flex-col justify-between space-y-4 ${
                          pm.isDefault ? 'border-[#1B6FC9] ring-2 ring-[#1B6FC9]/10' : 'border-[#E5E7EB]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-[#EFF5FC] flex items-center justify-center font-bold text-xs text-[#1B6FC9]">
                              {isVisa ? 'VISA' : isMastercard ? 'MC' : 'CARD'}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-[#111111]">{pm.brand}</div>
                              <div className="text-[10px] text-[#6B6E68]">Exp: {pm.expiry}</div>
                            </div>
                          </div>

                          {pm.isDefault ? (
                            <Badge variant="info" className="bg-[#EFF5FC] text-[#1B6FC9] border-0 text-[10px] font-bold">
                              Default
                            </Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultCard(pm.id)}
                              className="text-[11px] font-semibold text-[#6B6E68] hover:text-[#1B6FC9] hover:underline cursor-pointer"
                            >
                              Set Default
                            </button>
                          )}
                        </div>

                        <div className="font-mono text-sm font-bold text-[#111111] tracking-widest">
                          •••• •••• •••• {pm.last4}
                        </div>

                        <div className="pt-2 border-t border-[#F0F0EE] flex items-center justify-between text-xs">
                          <span className="text-[11px] text-[#6B6E68] font-medium truncate max-w-[150px]">
                            {pm.cardHolder}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveCard(pm.id)}
                            title="Remove card"
                            className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-white border border-[#E5E7EB] text-center space-y-2">
                  <CreditCard className="w-8 h-8 text-[#6B6E68] mx-auto opacity-30" />
                  <div className="text-xs font-semibold text-[#111111]">No saved payment methods</div>
                  <p className="text-[11px] text-[#6B6E68] max-w-sm mx-auto">
                    Add a Visa or Mastercard to simplify checkout and renewals.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB: PAYMENT HISTORY */}
          {(activeTab === 'history' || activeTab === 'overview') && (
            <div className="bg-white rounded-2xl border border-[#E5E7EB] overflow-hidden">
              <div className="p-5 border-b border-[#E5E7EB] flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-[#1B6FC9]" />
                  <span>Invoice &amp; Payment History</span>
                </h2>
              </div>

              {invoices.length > 0 ? (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Payment Method</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Receipt</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {invoices.map((inv) => (
                        <TableRow key={inv.id} className="hover:bg-[#F7F8FC] text-xs">
                          <TableCell className="font-mono font-semibold text-[#1B6FC9]">
                            {inv.reference || inv.id}
                          </TableCell>
                          <TableCell className="text-[#6B6E68]">
                            {new Date(inv.timestamp).toLocaleDateString()}
                          </TableCell>
                          <TableCell className="font-semibold text-[#111111]">{inv.item}</TableCell>
                          <TableCell>
                            <div className="font-bold text-[#111111]">${inv.amountUsd.toFixed(2)}</div>
                            <div className="text-[10px] text-[#6B6E68]">
                              {inv.amountXaf.toLocaleString()} XAF
                            </div>
                          </TableCell>
                          <TableCell className="text-[#6B6E68]">{inv.method}</TableCell>
                          <TableCell>
                            <Badge variant="success">Settled</Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDownloadPdf(inv)}
                              className="h-8 px-3 text-xs text-[#1B6FC9] border-[#DCDDD8] rounded-full gap-1 font-semibold hover:bg-[#EFF5FC]"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>PDF</span>
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="p-12 text-center space-y-3">
                  <Receipt className="w-8 h-8 text-[#6B6E68] mx-auto opacity-40" />
                  <div className="text-sm font-semibold text-[#111111]">No payment history yet</div>
                  <p className="text-xs text-[#6B6E68] max-w-sm mx-auto">
                    Your itemized tax receipts appear here once you complete an order or top-up.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TOP-UP MODAL */}
          {topupModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#EBEBE7] space-y-6 relative">
                <button
                  type="button"
                  onClick={() => setTopupModalOpen(false)}
                  className="absolute top-6 right-6 text-[#6B6E68] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-[#1B6FC9]" />
                    <span>Top-Up Account Balance</span>
                  </h2>
                  <p className="text-xs text-[#6B6E68] mt-1">
                    Instant wallet credit via Mobile Money, Card, or Crypto.
                  </p>
                </div>

                {topupSuccessMsg ? (
                  <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                    <div className="text-sm font-bold text-emerald-900">{topupSuccessMsg}</div>
                  </div>
                ) : (
                  <form onSubmit={handleTopupSubmit} className="space-y-4">
                    <div className="grid grid-cols-4 gap-2">
                      {[10, 25, 50, 100].map((amt) => (
                        <button
                          key={amt}
                          type="button"
                          onClick={() => {
                            setTopupAmountUsd(amt);
                            setCustomAmount('');
                          }}
                          className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                            !customAmount && topupAmountUsd === amt
                              ? 'bg-[#1B6FC9] border-[#1B6FC9] text-white'
                              : 'bg-[#FAFAF9] border-[#EBEBE7] text-[#111111]'
                          }`}
                        >
                          ${amt}
                        </button>
                      ))}
                    </div>
                    <Input
                      type="number"
                      min="1"
                      step="any"
                      placeholder="Custom USD amount"
                      value={customAmount}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCustomAmount(e.target.value)}
                    />
                    <div className="grid grid-cols-3 gap-2">
                      {['MTN', 'Orange', 'Wave'].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setTopupMethod(m)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold cursor-pointer ${
                            topupMethod === m
                              ? 'bg-[#EFF5FC] border-[#1B6FC9] text-[#1B6FC9]'
                              : 'bg-[#FAFAF9] border-[#EBEBE7] text-[#6B6E68]'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                    <Button
                      variant="primary"
                      size="lg"
                      className="w-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white font-bold rounded-full h-11"
                      isLoading={isTopupSubmitting}
                    >
                      Confirm &amp; Fund Wallet
                    </Button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* ADD CARD MODAL */}
          {addCardModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#EBEBE7] space-y-5 relative">
                <button
                  type="button"
                  onClick={() => setAddCardModalOpen(false)}
                  className="absolute top-6 right-6 text-[#6B6E68] hover:text-[#111111] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-[#111111] flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-[#1B6FC9]" />
                    <span>Add Payment Card</span>
                  </h2>
                </div>
                {cardSaveError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-medium">
                    {cardSaveError}
                  </div>
                )}
                <form onSubmit={handleSaveCard} className="space-y-4">
                  <Input
                    type="text"
                    required
                    placeholder="Cardholder Name"
                    value={cardHolder}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardHolder(e.target.value)}
                  />
                  <Input
                    type="text"
                    required
                    maxLength={19}
                    placeholder="4000 1234 5678 9010"
                    value={cardNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardNumber(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      type="text"
                      required
                      maxLength={5}
                      placeholder="MM/YY"
                      value={expiry}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExpiry(e.target.value)}
                    />
                    <Input
                      type="password"
                      required
                      maxLength={4}
                      placeholder="CVV"
                      value={cvv}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCvv(e.target.value)}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-[#6B6E68] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isDefaultCard}
                      onChange={(e) => setIsDefaultCard(e.target.checked)}
                      className="w-4 h-4 accent-[#1B6FC9]"
                    />
                    <span>Set as default payment method</span>
                  </label>
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full bg-[#1B6FC9] hover:bg-[#0D3B85] text-white font-bold rounded-full h-11"
                    isLoading={isSavingCard}
                  >
                    <Lock className="w-3.5 h-3.5 mr-1" />
                    <span>Save Card Securely</span>
                  </Button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

