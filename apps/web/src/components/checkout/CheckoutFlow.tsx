'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { SUPPORTED_AFRICAN_COUNTRIES, type SwychrPayoutMethod } from '@oneallhost/payments';
import { ArrowLeft, ArrowRight, Globe, Server, Shield, Check } from 'lucide-react';
import { Button, toast } from '@oneallhost/ui';
import { CountrySelect } from '@/components/ui';
import { useGeoCurrency, detectUserGeoCurrency } from '@/lib/geoCurrency';
import { clientAuthHeaders } from '@/lib/session';
import { Header } from '@/components/layout';
import { Footer } from '@/components/layout';
import { CheckoutStepper } from './CheckoutStepper';
import { CheckoutOrderSummary } from './CheckoutOrderSummary';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { CheckoutReceiptView } from './CheckoutReceiptView';
import {
  type AppliedPromoState,
  type CheckoutPricingSummary,
  type CheckoutStep,
  type FulfillmentResultItem,
  type HostingCatalogOption,
  type NigerianBankOption,
  type PaymentRail,
  detectCountryFromPhone,
} from './types';

export const CheckoutFlow: React.FC = () => {
  const searchParams = useSearchParams();
  const { geoConfig } = useGeoCurrency();

  const initialDomain = searchParams.get('domain') || 'mybusiness.com';
  const modeParam = (searchParams.get('mode') || searchParams.get('type') || '').toLowerCase();
  const isRenewMode = modeParam === 'renew';
  const isTransferMode = modeParam === 'transfer';
  const initialEppParam = searchParams.get('epp') || '';
  const initialPromoParam = searchParams.get('promo') || '';
  const initialHostingParam = searchParams.get('add') || '';

  const [step, setStep] = useState<CheckoutStep>(1);

  // Order configuration
  const [domainInput, setDomainInput] = useState<string>(initialDomain);
  const [eppCode, setEppCode] = useState<string>(initialEppParam);
  const [pricing, setPricing] = useState<{ hosting_starter?: number; domain_extensions?: { tld: string; base: number; markup: number }[] }>({});
  const [hostingCatalog, setHostingCatalog] = useState<HostingCatalogOption[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(initialHostingParam || 'shared-starter');
  const [addHosting, setAddHosting] = useState<boolean>(Boolean(initialHostingParam));
  const [addPrivacy, setAddPrivacy] = useState<boolean>(true);
  const [baseDomainPrice, setBaseDomainPrice] = useState<number>(13.99);

  // Promo code state
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoState | null>(null);
  const [isValidatingPromo, setIsValidatingPromo] = useState<boolean>(false);

  // Billing contact & region
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [countryCode, setCountryCode] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return detectUserGeoCurrency()?.countryCode || 'CM';
    }
    return 'CM';
  });
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [userBalanceUsd, setUserBalanceUsd] = useState<number>(0);
  const [userBalanceXaf, setUserBalanceXaf] = useState<number>(0);

  // Payment options
  const [paymentRail, setPaymentRail] = useState<PaymentRail>('momo_direct');
  const [availableMethods, setAvailableMethods] = useState<SwychrPayoutMethod[]>([]);
  const [isLoadingMethods, setIsLoadingMethods] = useState<boolean>(false);
  const [selectedMethodName, setSelectedMethodName] = useState<string>('');
  const [passDigitalCharge, setPassDigitalCharge] = useState<boolean>(true);

  const [nigerianBanks, setNigerianBanks] = useState<NigerianBankOption[]>([]);
  const [bankCode, setBankCode] = useState<string>('');
  const [accountNumber, setAccountNumber] = useState<string>('');

  // Submission & confirmation state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState<boolean>(false);
  const [isPendingConfirmation, setIsPendingConfirmation] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [transactionId, setTransactionId] = useState<string>('');
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [fulfillmentResults, setFulfillmentResults] = useState<FulfillmentResultItem[]>([]);

  useEffect(() => {
    const d = searchParams.get('domain');
    if (d) setDomainInput(d);
    const urlCountry = searchParams.get('country');
    if (urlCountry && SUPPORTED_AFRICAN_COUNTRIES[urlCountry]) {
      setCountryCode(urlCountry);
    } else if (geoConfig?.countryCode && SUPPORTED_AFRICAN_COUNTRIES[geoConfig.countryCode]) {
      setCountryCode(geoConfig.countryCode);
    }
  }, [searchParams, geoConfig]);

  // Load dynamic domain pricing & hosting catalog
  useEffect(() => {
    fetch('/api/v1/tools/pricing')
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data.pricing) setPricing(data.pricing);
      })
      .catch(() => {});

    fetch('/api/hosting/catalog')
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && Array.isArray(data.all)) {
          setHostingCatalog(data.all);
          if (initialHostingParam && data.all.some((p: HostingCatalogOption) => p.id === initialHostingParam)) {
            setSelectedPlanId(initialHostingParam);
            setAddHosting(true);
          } else if (data.all[0]) {
            setSelectedPlanId(data.all[0].id);
          }
        }
      })
      .catch(() => {});
  }, [initialHostingParam]);

  useEffect(() => {
    const dotIdx = domainInput.lastIndexOf('.');
    const ext = dotIdx >= 0 ? domainInput.substring(dotIdx).toLowerCase() : '.com';
    const match = (pricing.domain_extensions || []).find((d) => d.tld.toLowerCase() === ext);
    if (match) {
      setBaseDomainPrice(match.base + match.markup);
    }
  }, [domainInput, pricing]);

  // Authenticated profile lookup
  useEffect(() => {
    let active = true;
    async function loadProfile() {
      try {
        const res = await fetch('/api/users/me', { headers: clientAuthHeaders() });
        if (!res.ok) {
          if (active) setIsAuthenticated(false);
          return;
        }
        const data = await res.json();
        if (active && data?.user) {
          setIsAuthenticated(true);
          setCustomerName(data.user.name || '');
          setCustomerEmail(data.user.email || '');
          setUserBalanceUsd(Number(data.user.balanceUsd || 0));
          setUserBalanceXaf(Number(data.user.balanceXaf || 0));
          if (data.user.phone) {
            setMobileNumber(data.user.phone);
            const detected = detectCountryFromPhone(data.user.phone);
            if (detected) setCountryCode(detected);
          }
        }
      } catch {
        if (active) setIsAuthenticated(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  // Load payout methods per country
  useEffect(() => {
    let active = true;
    async function loadMethods() {
      setIsLoadingMethods(true);
      try {
        const res = await fetch('/api/payments/payout-methods', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ country_code: countryCode }),
        });
        const json = res.ok ? await res.json() : null;
        const apiMethods: SwychrPayoutMethod[] =
          json?.success && Array.isArray(json.data?.payment_methods) ? json.data.payment_methods : [];
        const resolved =
          apiMethods.length > 0 ? apiMethods : SUPPORTED_AFRICAN_COUNTRIES[countryCode]?.defaultMethods || [];

        if (active) {
          setAvailableMethods(resolved);
          setSelectedMethodName(resolved[0]?.payment_method || '');
        }
      } catch {
        const fallbackRegistry = SUPPORTED_AFRICAN_COUNTRIES[countryCode]?.defaultMethods || [];
        if (active) {
          setAvailableMethods(fallbackRegistry);
          setSelectedMethodName(fallbackRegistry[0]?.payment_method || '');
        }
      } finally {
        if (active) setIsLoadingMethods(false);
      }
    }
    loadMethods();
    return () => {
      active = false;
    };
  }, [countryCode]);

  useEffect(() => {
    if (selectedMethodName !== 'BANK_TRANSFER' || nigerianBanks.length > 0) return;
    fetch('/api/payments/nigeria-banks')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setNigerianBanks(json.data);
        }
      })
      .catch(() => {});
  }, [selectedMethodName, nigerianBanks.length]);

  const activeHostingPlan = hostingCatalog.find((p) => p.id === selectedPlanId) || hostingCatalog[0];
  const hostingPrice = activeHostingPlan ? activeHostingPlan.priceUsd : pricing.hosting_starter || 4.99;
  const privacyPrice = 2.99;
  const subtotalUsd = Number(
    (baseDomainPrice + (addHosting ? hostingPrice : 0) + (addPrivacy ? privacyPrice : 0)).toFixed(2)
  );

  const handleApplyPromo = useCallback(
    async (codeToApply: string) => {
      setIsValidatingPromo(true);
      try {
        const res = await fetch('/api/promos/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code: codeToApply, amountUsd: subtotalUsd }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          toast.error(data?.error || 'Invalid promo code');
          return;
        }
        setAppliedPromo({
          code: data.promo.code,
          title: data.promo.title,
          discountType: data.promo.discountType,
          discountValue: data.promo.discountValue,
          discountUsd: data.discountUsd,
        });
        toast.success(`Promo ${data.promo.code} applied (-$${Number(data.discountUsd).toFixed(2)} USD).`);
      } catch {
        toast.error('Could not verify promo code');
      } finally {
        setIsValidatingPromo(false);
      }
    },
    [subtotalUsd]
  );

  useEffect(() => {
    if (initialPromoParam && !appliedPromo) {
      handleApplyPromo(initialPromoParam);
    }
  }, [initialPromoParam]); // eslint-disable-line react-hooks/exhaustive-deps

  const discountUsd = appliedPromo
    ? Number(
        Math.min(
          subtotalUsd,
          appliedPromo.discountType === 'percent'
            ? (subtotalUsd * appliedPromo.discountValue) / 100
            : appliedPromo.discountValue
        ).toFixed(2)
      )
    : 0;
  const rawAmountUsd = Number(Math.max(0.01, subtotalUsd - discountUsd).toFixed(2));

  const countryConfig = SUPPORTED_AFRICAN_COUNTRIES[countryCode] || {
    exchangeRate: 615.5,
    currencyCode: 'XAF',
    currencyName: 'Central African CFA Franc',
  };
  const amountLocal = Math.round(rawAmountUsd * countryConfig.exchangeRate);
  const digitalChargeFee = passDigitalCharge && paymentRail === 'momo_direct' ? Math.round(amountLocal * 0.025) : 0;
  const totalChargeLocal = amountLocal + digitalChargeFee;

  const summary: CheckoutPricingSummary = {
    domain: domainInput.trim() || 'mybusiness.com',
    baseDomainPrice,
    hostingPlanName: activeHostingPlan?.name || 'Shared NVMe Starter Hosting',
    hostingPrice,
    privacyPrice,
    addHosting,
    addPrivacy,
    subtotalUsd,
    appliedPromo,
    discountUsd,
    rawAmountUsd,
    exchangeRate: countryConfig.exchangeRate,
    currencyCode: countryConfig.currencyCode,
    currencyName: countryConfig.currencyName,
    amountLocal,
    passDigitalCharge: passDigitalCharge && paymentRail === 'momo_direct',
    digitalChargeFee,
    totalChargeLocal,
  };

  // Real order fulfillment once payment is settled (registers domain on Namecheap + provisions WHM/DB hosting)
  const triggerFulfillment = useCallback(
    async (paymentReference: string) => {
      const items: any[] = [
        {
          kind: isTransferMode ? 'transfer' : isRenewMode ? 'renew' : 'domain',
          domainName: summary.domain,
          years: 1,
          whoisPrivacy: summary.addPrivacy,
          ...(isTransferMode ? { authCode: eppCode.trim() } : {}),
        },
      ];
      if (summary.addHosting && activeHostingPlan) {
        items.push({
          kind: 'hosting',
          planId: activeHostingPlan.id,
          domain: summary.domain,
        });
      }

      try {
        const res = await fetch('/api/orders/fulfill', {
          method: 'POST',
          headers: clientAuthHeaders(),
          body: JSON.stringify({
            paymentReference,
            promoCode: summary.appliedPromo?.code,
            items,
          }),
        });
        const data = await res.json();
        if (Array.isArray(data?.results)) {
          setFulfillmentResults(data.results);
        }
      } catch {
        setFulfillmentResults([]);
      }
    },
    [summary.domain, summary.addPrivacy, summary.addHosting, summary.appliedPromo, activeHostingPlan, isRenewMode, isTransferMode, eppCode]
  );

  // Countdown + real invoice polling while pending
  const checkTransactionStatus = useCallback(
    async (silent = false) => {
      if (!transactionId) return;
      if (!silent) setIsCheckingStatus(true);
      try {
        const res = await fetch('/api/users/invoices', { headers: clientAuthHeaders() });
        if (!res.ok) return;
        const json = await res.json();
        const found = (json?.invoices || []).find(
          (inv: { reference: string; status: string }) => inv.reference === transactionId
        );
        if (found) {
          const st = String(found.status || '').toLowerCase();
          if (st === 'settled' || st === 'completed' || st === 'paid') {
            setInvoiceNumber(found.reference);
            setIsPendingConfirmation(false);
            await triggerFulfillment(found.reference);
            setIsCompleted(true);
            toast.success('Payment verified and order submitted for provisioning.');
          } else if (st === 'failed') {
            setIsPendingConfirmation(false);
            toast.error('Mobile money payment failed or was declined.');
          } else if (!silent) {
            toast.info('Payment is still awaiting carrier webhook confirmation.');
          }
        }
      } finally {
        if (!silent) setIsCheckingStatus(false);
      }
    },
    [transactionId, triggerFulfillment]
  );

  useEffect(() => {
    if (!isPendingConfirmation) return;
    const countdown = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsPendingConfirmation(false);
          toast.error('Payment confirmation window expired.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    const poll = setInterval(() => {
      checkTransactionStatus(true);
    }, 5000);

    return () => {
      clearInterval(countdown);
      clearInterval(poll);
    };
  }, [isPendingConfirmation, checkTransactionStatus]);

  const handlePhoneChange = (val: string) => {
    setMobileNumber(val);
    const detected = detectCountryFromPhone(val);
    if (detected) setCountryCode(detected);
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!domainInput.trim().includes('.')) {
        toast.error('Enter a valid domain name (e.g. mybrand.com).');
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!customerName.trim() || !customerEmail.trim()) {
        toast.error('Please enter your full name and billing email.');
        return;
      }
      setStep(3);
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in before submitting payment.');
      return;
    }

    setIsSubmitting(true);
    const txnId = `ONH-TXN-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    setTransactionId(txnId);

    try {
      if (paymentRail === 'wallet_balance') {
        const res = await fetch('/api/users/wallet/pay', {
          method: 'POST',
          headers: clientAuthHeaders(),
          body: JSON.stringify({
            amountUsd: summary.rawAmountUsd,
            item: summary.addHosting
              ? `Domain (${summary.domain}) + ${summary.hostingPlanName}`
              : `Domain Registration: ${summary.domain}`,
            reference: txnId,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Wallet payment failed');
        }
        const paidRef = data.payment?.reference || txnId;
        setInvoiceNumber(paidRef);
        setSelectedMethodName('Account Wallet');
        await triggerFulfillment(paidRef);
        setIsCompleted(true);
        return;
      }

      if (!selectedMethodName) {
        throw new Error('Select a mobile money or bank transfer operator');
      }
      if (selectedMethodName !== 'BANK_TRANSFER' && !mobileNumber.trim()) {
        throw new Error('Enter your mobile money wallet phone number');
      }

      const res = await fetch('/api/payments/create-direct-payment', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          country_code: countryCode,
          name: customerName.trim(),
          email: customerEmail.trim(),
          mobile: mobileNumber.trim() || accountNumber.trim(),
          transaction_id: txnId,
          amount: summary.amountLocal,
          payment_method: selectedMethodName,
          description: summary.addHosting
            ? `Domain (${summary.domain}) + ${summary.hostingPlanName}`
            : `Domain Registration: ${summary.domain}`,
          pass_digital_charge: passDigitalCharge,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json?.error || json?.message || 'Payment initiation failed');
      }
      setTimeLeft(180);
      setIsPendingConfirmation(true);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Payment initiation error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 w-full">
        {isCompleted ? (
          <CheckoutReceiptView
            mode="completed"
            summary={summary}
            transactionId={transactionId}
            invoiceNumber={invoiceNumber}
            selectedMethodName={selectedMethodName}
            mobileNumber={mobileNumber}
            timeLeft={timeLeft}
            onCancelPending={() => setIsPendingConfirmation(false)}
            onRefreshStatus={() => checkTransactionStatus(false)}
            isCheckingStatus={isCheckingStatus}
            fulfillmentResults={fulfillmentResults}
          />
        ) : isPendingConfirmation ? (
          <CheckoutReceiptView
            mode="pending"
            summary={summary}
            transactionId={transactionId}
            invoiceNumber={invoiceNumber}
            selectedMethodName={selectedMethodName}
            mobileNumber={mobileNumber}
            timeLeft={timeLeft}
            onCancelPending={() => setIsPendingConfirmation(false)}
            onRefreshStatus={() => checkTransactionStatus(false)}
            isCheckingStatus={isCheckingStatus}
          />
        ) : (
          <>
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#091F44] tracking-tight">
                Checkout &amp; Service Provisioning
              </h1>
              <p className="text-xs sm:text-sm text-[#6B6E68] mt-1">
                Complete the 3-step checkout below to register your domain and activate cloud hosting.
              </p>
            </div>

            <CheckoutStepper currentStep={step} onStepSelect={setStep} />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Active Step Card */}
              <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-lg p-5 sm:p-7">
                {step === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#091F44]">1. Review Domain &amp; Hosting</h2>
                      <p className="text-xs text-[#6B6E68] mt-1">
                        Verify your domain name and optionally attach a cPanel / WHM cloud hosting plan.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="checkout-domain" className="block text-xs font-bold text-[#111111] mb-1.5">
                        Domain Name
                      </label>
                      <div className="flex items-center border border-[#D1D5DB] rounded-md bg-white focus-within:border-[#0D3B85] px-3 h-10">
                        <Globe className="w-4 h-4 text-[#6B6E68] mr-2 shrink-0" />
                        <input
                          id="checkout-domain"
                          type="text"
                          value={domainInput}
                          onChange={(e) => setDomainInput(e.target.value.toLowerCase())}
                          className="w-full text-sm font-bold text-[#111111] bg-transparent focus:outline-none"
                          placeholder="example.com"
                        />
                        <span className="text-xs font-bold text-[#0D3B85] shrink-0 ml-2">
                          ${baseDomainPrice.toFixed(2)}/yr
                        </span>
                      </div>
                    </div>

                    {isTransferMode && (
                      <div>
                        <label htmlFor="checkout-epp" className="block text-xs font-bold text-[#111111] mb-1.5">
                          EPP Authorization Code (for Inbound Transfer)
                        </label>
                        <input
                          id="checkout-epp"
                          type="text"
                          required
                          value={eppCode}
                          onChange={(e) => setEppCode(e.target.value)}
                          placeholder="Enter EPP / Auth code from current registrar"
                          className="w-full h-10 px-3 border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                        />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="text-xs font-bold text-[#111111]">Cloud Hosting &amp; Add-ons</div>

                      <div
                        className={`rounded-md border transition-colors ${
                          addHosting ? 'border-[#0D3B85] bg-[#EFF5FC]' : 'border-[#E5E7EB] bg-[#F9FAFB]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setAddHosting((prev) => !prev)}
                          className="w-full p-4 text-left flex items-start justify-between gap-4 cursor-pointer"
                        >
                          <div className="flex items-start gap-3">
                            <span className="w-8 h-8 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center shrink-0">
                              <Server className="w-4 h-4 text-[#0D3B85]" />
                            </span>
                            <div>
                              <div className="text-xs font-bold text-[#111111]">{summary.hostingPlanName}</div>
                              <div className="text-[11px] text-[#6B6E68] mt-0.5">
                                NVMe SSD storage, free AutoSSL certificate, and WHM provisioning.
                              </div>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs font-extrabold text-[#0D3B85]">+${hostingPrice.toFixed(2)}</div>
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4E7525] mt-0.5">
                              {addHosting && <Check className="w-3 h-3" />}
                              {addHosting ? 'Added' : 'Add Hosting'}
                            </span>
                          </div>
                        </button>

                        {addHosting && hostingCatalog.length > 0 && (
                          <div className="px-4 pb-4 pt-1 border-t border-[#D8E2F3]">
                            <label className="block text-[11px] font-bold text-[#091F44] mb-1">
                              Select Hosting Plan Tier
                            </label>
                            <select
                              value={selectedPlanId}
                              onChange={(e) => setSelectedPlanId(e.target.value)}
                              className="w-full h-9 px-2.5 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                            >
                              {hostingCatalog.map((plan) => (
                                <option key={plan.id} value={plan.id}>
                                  {plan.name} — ${plan.priceUsd.toFixed(2)}/{plan.interval}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setAddPrivacy((prev) => !prev)}
                        className={`w-full p-4 rounded-md border text-left transition-colors flex items-start justify-between gap-4 cursor-pointer ${
                          addPrivacy
                            ? 'border-[#0D3B85] bg-[#EFF5FC]'
                            : 'border-[#E5E7EB] bg-[#F9FAFB] hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-8 h-8 rounded-md bg-white border border-[#E5E7EB] flex items-center justify-center shrink-0">
                            <Shield className="w-4 h-4 text-[#0D3B85]" />
                          </span>
                          <div>
                            <div className="text-xs font-bold text-[#111111]">WHOIS Domain Privacy Shield</div>
                            <div className="text-[11px] text-[#6B6E68] mt-0.5">
                              Keep your personal phone, email, and address private in public WHOIS lookups.
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-xs font-extrabold text-[#0D3B85]">+${privacyPrice.toFixed(2)}</div>
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4E7525] mt-0.5">
                            {addPrivacy && <Check className="w-3 h-3" />}
                            {addPrivacy ? 'Added' : 'Add'}
                          </span>
                        </div>
                      </button>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-[#F1F3F5]">
                      <Button type="button" variant="primary" onClick={handleNextStep} className="gap-2">
                        <span>Continue to Billing Details</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#091F44]">2. Billing Contact &amp; Currency</h2>
                      <p className="text-xs text-[#6B6E68] mt-1">
                        Your receipt and domain registrant details are assigned using this profile.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="billing-name" className="block text-xs font-bold text-[#111111] mb-1.5">
                          Full Name
                        </label>
                        <input
                          id="billing-name"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Jane Doe"
                          className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                        />
                      </div>

                      <div>
                        <label htmlFor="billing-email" className="block text-xs font-bold text-[#111111] mb-1.5">
                          Billing Email
                        </label>
                        <input
                          id="billing-email"
                          type="email"
                          required
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="jane@company.com"
                          className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1.5">
                          Country &amp; Currency ({countryConfig.currencyCode})
                        </label>
                        <CountrySelect value={countryCode} onChange={setCountryCode} />
                      </div>

                      <div>
                        <label htmlFor="billing-phone" className="block text-xs font-bold text-[#111111] mb-1.5">
                          Phone Number
                        </label>
                        <input
                          id="billing-phone"
                          type="tel"
                          value={mobileNumber}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="+237 6XXXXXXXX"
                          className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F3F5]">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="gap-1.5">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </Button>
                      <Button type="button" variant="primary" onClick={handleNextStep} className="gap-2">
                        <span>Continue to Payment</span>
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form onSubmit={handleSubmitPayment} className="space-y-5">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#091F44]">3. Choose Payment Method</h2>
                      <p className="text-xs text-[#6B6E68] mt-1">
                        Settling <strong className="text-[#111111]">{summary.domain}</strong> in{' '}
                        <strong className="text-[#0D3B85]">{summary.currencyCode}</strong> or USD balance.
                      </p>
                    </div>

                    <PaymentMethodSelector
                      isAuthenticated={isAuthenticated}
                      paymentRail={paymentRail}
                      onSelectRail={setPaymentRail}
                      availableMethods={availableMethods}
                      isLoadingMethods={isLoadingMethods}
                      selectedMethodName={selectedMethodName}
                      onSelectMethodName={setSelectedMethodName}
                      mobileNumber={mobileNumber}
                      onMobileChange={handlePhoneChange}
                      countryCode={countryCode}
                      nigerianBanks={nigerianBanks}
                      bankCode={bankCode}
                      onBankCodeChange={setBankCode}
                      accountNumber={accountNumber}
                      onAccountNumberChange={setAccountNumber}
                      passDigitalCharge={passDigitalCharge}
                      onToggleDigitalCharge={setPassDigitalCharge}
                      userBalanceUsd={userBalanceUsd}
                      userBalanceXaf={userBalanceXaf}
                      requiredUsd={summary.rawAmountUsd}
                      currencyCode={summary.currencyCode}
                      totalChargeLocal={summary.totalChargeLocal}
                    />

                    <div className="flex items-center justify-between pt-3 border-t border-[#F1F3F5]">
                      <Button type="button" variant="outline" onClick={() => setStep(2)} className="gap-1.5">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </Button>
                      {isAuthenticated && (
                        <Button
                          type="submit"
                          variant="primary"
                          disabled={isSubmitting || (paymentRail === 'wallet_balance' && userBalanceUsd < summary.rawAmountUsd)}
                          className="gap-2"
                        >
                          <span>
                            {isSubmitting
                              ? 'Authorizing...'
                              : paymentRail === 'wallet_balance'
                                ? `Pay $${summary.rawAmountUsd.toFixed(2)} from Wallet`
                                : `Pay ${summary.totalChargeLocal.toLocaleString()} ${summary.currencyCode}`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* Right Column: Sticky Order Summary */}
              <div className="lg:col-span-5">
                <CheckoutOrderSummary
                  summary={summary}
                  editableAddons={step === 1}
                  onToggleHosting={() => setAddHosting((prev) => !prev)}
                  onTogglePrivacy={() => setAddPrivacy((prev) => !prev)}
                  onApplyPromo={handleApplyPromo}
                  onRemovePromo={() => setAppliedPromo(null)}
                  isValidatingPromo={isValidatingPromo}
                />
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};
