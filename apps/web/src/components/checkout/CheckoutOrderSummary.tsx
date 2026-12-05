'use client';

import React, { useState } from 'react';
import { Lock, ShieldCheck, CheckCircle2, Tag, X } from 'lucide-react';
import { type CheckoutPricingSummary } from './types';

interface CheckoutOrderSummaryProps {
  summary: CheckoutPricingSummary;
  onToggleHosting?: () => void;
  onTogglePrivacy?: () => void;
  editableAddons?: boolean;
  onApplyPromo?: (code: string) => Promise<void>;
  onRemovePromo?: () => void;
  isValidatingPromo?: boolean;
}

export const CheckoutOrderSummary: React.FC<CheckoutOrderSummaryProps> = ({
  summary,
  onToggleHosting,
  onTogglePrivacy,
  editableAddons = false,
  onApplyPromo,
  onRemovePromo,
  isValidatingPromo = false,
}) => {
  const [promoInput, setPromoInput] = useState('');

  const handlePromoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim() || !onApplyPromo) return;
    await onApplyPromo(promoInput.trim());
    setPromoInput('');
  };

  return (
    <aside className="bg-white border border-[#E5E7EB] rounded-lg p-5 sm:p-6 space-y-5 h-fit lg:sticky lg:top-28">
      <div className="flex items-center justify-between border-b border-[#F1F3F5] pb-3.5">
        <h2 className="text-base font-extrabold text-[#091F44]">Order Summary</h2>
        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFF5FC] text-[#0D3B85]">
          1 Year Term
        </span>
      </div>

      {/* Line items */}
      <div className="space-y-3 text-xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-bold text-[#111111] break-all">{summary.domain}</div>
            <div className="text-[#6B6E68] text-[11px]">Domain Registration (1 Year)</div>
          </div>
          <span className="font-bold text-[#111111] shrink-0">${summary.baseDomainPrice.toFixed(2)}</span>
        </div>

        {summary.addHosting && (
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold text-[#111111]">{summary.hostingPlanName}</div>
              <div className="text-[#6B6E68] text-[11px]">cPanel / WHM Hosting Plan</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-bold text-[#111111]">${summary.hostingPrice.toFixed(2)}</span>
              {editableAddons && onToggleHosting && (
                <button type="button" onClick={onToggleHosting} className="text-[11px] text-red-600 hover:underline">
                  Remove
                </button>
              )}
            </div>
          </div>
        )}

        {summary.addPrivacy && (
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold text-[#111111]">WHOIS Domain Privacy</div>
              <div className="text-[#6B6E68] text-[11px]">Protects registrant identity</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-bold text-[#111111]">${summary.privacyPrice.toFixed(2)}</span>
              {editableAddons && onTogglePrivacy && (
                <button type="button" onClick={onTogglePrivacy} className="text-[11px] text-red-600 hover:underline">
                  Remove
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Promo Code Input / Applied Chip */}
      {onApplyPromo && (
        <div className="border-t border-[#F1F3F5] pt-3">
          {summary.appliedPromo ? (
            <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-md bg-[#F3F8EC] border border-[#C5E1A5] text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#4E7525]">
                <Tag className="w-3.5 h-3.5" />
                <span>
                  {summary.appliedPromo.code} (-${summary.discountUsd.toFixed(2)})
                </span>
              </span>
              {onRemovePromo && (
                <button
                  type="button"
                  onClick={onRemovePromo}
                  className="text-[#4E7525] hover:text-red-600 cursor-pointer"
                  aria-label="Remove promo code"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <form onSubmit={handlePromoSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="Promo code"
                className="flex-1 h-9 px-2.5 border border-[#D1D5DB] rounded-md text-xs uppercase focus:outline-none focus:border-[#0D3B85]"
              />
              <button
                type="submit"
                disabled={isValidatingPromo || !promoInput.trim()}
                className="h-9 px-3 rounded-md bg-[#091F44] hover:bg-[#0D3B85] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {isValidatingPromo ? '...' : 'Apply'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Totals */}
      <div className="border-t border-[#E5E7EB] pt-4 space-y-2 text-xs">
        <div className="flex justify-between text-[#6B6E68]">
          <span>Subtotal (USD)</span>
          <span className="font-semibold text-[#111111]">${summary.subtotalUsd.toFixed(2)}</span>
        </div>

        {summary.discountUsd > 0 && (
          <div className="flex justify-between text-[#4E7525] font-semibold">
            <span>Promo Discount</span>
            <span>-${summary.discountUsd.toFixed(2)} USD</span>
          </div>
        )}

        <div className="flex justify-between text-[#6B6E68]">
          <span>Local Amount ({summary.currencyCode})</span>
          <span className="font-semibold text-[#111111]">
            {summary.amountLocal.toLocaleString()} {summary.currencyCode}
          </span>
        </div>

        {summary.passDigitalCharge && (
          <div className="flex justify-between text-[#6B6E68]">
            <span>Mobile Gateway Fee (2.5%)</span>
            <span className="font-semibold text-[#111111]">
              +{summary.digitalChargeFee.toLocaleString()} {summary.currencyCode}
            </span>
          </div>
        )}

        <div className="border-t border-[#F1F3F5] pt-3 flex items-baseline justify-between">
          <span className="font-extrabold text-sm text-[#091F44]">Total Due</span>
          <div className="text-right">
            <div className="text-xl font-black text-[#0D3B85]">
              {summary.totalChargeLocal.toLocaleString()} {summary.currencyCode}
            </div>
            <div className="text-[11px] text-[#6B6E68]">≈ ${summary.rawAmountUsd.toFixed(2)} USD</div>
          </div>
        </div>
      </div>

      {/* Trust & Accepted Rails */}
      <div className="pt-3 border-t border-[#F1F3F5] space-y-3">
        <div className="flex items-center justify-between gap-2 py-2 px-3 bg-[#F8FAFD] rounded-md">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#091F44]">
            <Lock className="w-3.5 h-3.5 text-[#7CB342]" />
            256-Bit TLS Checkout
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4E7525]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Automated Provisioning
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <img src="/images/payments/mtn-momo.svg" alt="MTN MoMo" className="h-5 w-auto object-contain" />
          <img src="/images/payments/orange-money.svg" alt="Orange Money" className="h-5 w-auto object-contain" />
          <img src="/images/payments/wave.svg" alt="Wave" className="h-5 w-auto object-contain" />
          <img src="/images/payments/moov-money.svg" alt="Moov Money" className="h-5 w-auto object-contain" />
          <img src="/images/payments/airtel-money.svg" alt="Airtel Money" className="h-5 w-auto object-contain" />
        </div>

        <p className="text-[11px] text-[#6B6E68] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0D3B85] shrink-0" />
          <span>Domain &amp; hosting provisioning runs on verified settlement.</span>
        </p>
      </div>
    </aside>
  );
};
