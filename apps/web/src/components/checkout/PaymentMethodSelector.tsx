'use client';

import React from 'react';
import Link from 'next/link';
import { type SwychrPayoutMethod } from '@oneallhost/payments';
import { Smartphone, Wallet, Building2, AlertCircle, Lock, ArrowRight } from 'lucide-react';
import { type NigerianBankOption, type PaymentRail, getPaymentVisual } from './types';

interface PaymentMethodSelectorProps {
  isAuthenticated: boolean;
  paymentRail: PaymentRail;
  onSelectRail: (rail: PaymentRail) => void;
  availableMethods: SwychrPayoutMethod[];
  isLoadingMethods: boolean;
  selectedMethodName: string;
  onSelectMethodName: (method: string) => void;
  mobileNumber: string;
  onMobileChange: (value: string) => void;
  countryCode: string;
  nigerianBanks: NigerianBankOption[];
  bankCode: string;
  onBankCodeChange: (code: string) => void;
  accountNumber: string;
  onAccountNumberChange: (val: string) => void;
  passDigitalCharge: boolean;
  onToggleDigitalCharge: (val: boolean) => void;
  userBalanceUsd: number;
  userBalanceXaf: number;
  requiredUsd: number;
  currencyCode: string;
  totalChargeLocal: number;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  isAuthenticated,
  paymentRail,
  onSelectRail,
  availableMethods,
  isLoadingMethods,
  selectedMethodName,
  onSelectMethodName,
  mobileNumber,
  onMobileChange,
  countryCode,
  nigerianBanks,
  bankCode,
  onBankCodeChange,
  accountNumber,
  onAccountNumberChange,
  passDigitalCharge,
  onToggleDigitalCharge,
  userBalanceUsd,
  userBalanceXaf,
  requiredUsd,
  currencyCode,
  totalChargeLocal,
}) => {
  const activeMethod = availableMethods.find((m) => m.payment_method === selectedMethodName);
  const hasSufficientWallet = userBalanceUsd >= requiredUsd;

  if (!isAuthenticated) {
    return (
      <div className="p-6 rounded-lg border border-[#D8E2F3] bg-[#F5F8FC] space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#0D3B85] text-white flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#091F44]">Sign in required to settle payment</h3>
            <p className="text-xs text-[#6B6E68] mt-1 leading-relaxed">
              Your domain registration and invoice must be bound to an active Oneallhost account before initiating payment.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <Link
            href="/auth/login"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0D3B85] hover:bg-[#091F44] text-white text-xs font-bold transition-colors"
          >
            <span>Sign In to Continue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-white border border-[#DCDDD8] hover:border-[#0D3B85] text-[#111111] text-xs font-bold transition-colors"
          >
            <span>Create Free Account</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Rail Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectRail('momo_direct')}
          className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-3 ${
            paymentRail === 'momo_direct'
              ? 'border-[#0D3B85] bg-[#EFF5FC] ring-1 ring-[#0D3B85]'
              : 'border-[#E5E7EB] bg-white hover:border-[#0D3B85]/40'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
              paymentRail === 'momo_direct' ? 'bg-[#0D3B85] text-white' : 'bg-[#F3F4F6] text-[#111111]'
            }`}
          >
            <Smartphone className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs font-extrabold text-[#091F44]">Mobile Money &amp; Bank</div>
            <div className="text-[11px] text-[#6B6E68] mt-0.5">
              Pay directly in {currencyCode} via USSD push
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectRail('wallet_balance')}
          className={`p-4 rounded-lg border text-left transition-colors flex items-start gap-3 ${
            paymentRail === 'wallet_balance'
              ? 'border-[#0D3B85] bg-[#EFF5FC] ring-1 ring-[#0D3B85]'
              : 'border-[#E5E7EB] bg-white hover:border-[#0D3B85]/40'
          }`}
        >
          <span
            className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
              paymentRail === 'wallet_balance' ? 'bg-[#0D3B85] text-white' : 'bg-[#F3F4F6] text-[#111111]'
            }`}
          >
            <Wallet className="w-4 h-4" />
          </span>
          <div>
            <div className="text-xs font-extrabold text-[#091F44]">Oneallhost Wallet</div>
            <div className="text-[11px] text-[#6B6E68] mt-0.5">
              Balance: ${userBalanceUsd.toFixed(2)} ({userBalanceXaf.toLocaleString()} XAF)
            </div>
          </div>
        </button>
      </div>

      {/* Rail Panel */}
      {paymentRail === 'momo_direct' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-2">
              Select Payment Operator ({countryCode})
            </label>

            {isLoadingMethods ? (
              <div className="p-4 rounded-md border border-[#E5E7EB] bg-[#F9FAFB] text-xs text-[#6B6E68]">
                Loading supported operators for {countryCode}...
              </div>
            ) : availableMethods.length === 0 ? (
              <div className="p-4 rounded-md border border-amber-200 bg-amber-50 text-xs text-amber-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>No live mobile operators returned for {countryCode}. Choose another country or pay via Wallet.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableMethods.map((method) => {
                  const visual = getPaymentVisual(method);
                  const isSelected = selectedMethodName === method.payment_method;
                  return (
                    <button
                      key={method.payment_method}
                      type="button"
                      onClick={() => onSelectMethodName(method.payment_method)}
                      className={`p-3 rounded-md border flex items-center justify-between gap-3 transition-colors text-left ${
                        isSelected
                          ? 'border-[#0D3B85] bg-white ring-1 ring-[#0D3B85]'
                          : 'border-[#E5E7EB] bg-[#F9FAFB] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-8 rounded bg-white border border-[#E5E7EB] flex items-center justify-center p-1 shrink-0">
                          {visual.logo ? (
                            <img src={visual.logo} alt={visual.label} className="max-h-full max-w-full object-contain" />
                          ) : (
                            <Building2 className="w-4 h-4 text-[#0D3B85]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#111111] truncate">{visual.label}</div>
                          <div className="text-[11px] text-[#6B6E68]">{method.applicable_mobileno_length} digits</div>
                        </div>
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-[#0D3B85]' : 'border-gray-300'
                        }`}
                      >
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#0D3B85]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {selectedMethodName === 'BANK_TRANSFER' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">Bank Institution</label>
                <select
                  value={bankCode}
                  onChange={(e) => onBankCodeChange(e.target.value)}
                  required
                  className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                >
                  <option value="">Select bank</option>
                  {nigerianBanks.map((bank) => (
                    <option key={bank.code} value={bank.code}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">Account Number</label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => onAccountNumberChange(e.target.value)}
                  placeholder="10-digit account number"
                  className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Mobile Money Wallet Number
              </label>
              <input
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => onMobileChange(e.target.value)}
                placeholder={activeMethod?.mobile_format || '+237 6XXXXXXXX'}
                className="w-full h-10 px-3 bg-white border border-[#D1D5DB] rounded-md text-xs text-[#111111] focus:outline-none focus:border-[#0D3B85]"
              />
              <p className="text-[11px] text-[#6B6E68] mt-1">
                A payment approval prompt for{' '}
                <strong className="text-[#111111]">
                  {totalChargeLocal.toLocaleString()} {currencyCode}
                </strong>{' '}
                will be sent to this phone.
              </p>
            </div>
          )}

          <label className="flex items-start gap-2.5 p-3 rounded-md bg-[#F9FAFB] border border-[#E5E7EB] cursor-pointer">
            <input
              type="checkbox"
              checked={passDigitalCharge}
              onChange={(e) => onToggleDigitalCharge(e.target.checked)}
              className="mt-0.5 rounded border-gray-300 text-[#0D3B85] focus:ring-[#0D3B85]"
            />
            <span className="text-[11px] text-[#6B6E68] leading-snug">
              Include local gateway settlement fee (2.5%) in total so exact service value settles cleanly.
            </span>
          </label>
        </div>
      ) : (
        <div
          className={`p-4 rounded-lg border ${
            hasSufficientWallet ? 'border-[#C5E1A5] bg-[#F8FAF6]' : 'border-red-200 bg-red-50'
          } space-y-3`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#111111]">Available USD Balance</span>
            <span className="text-sm font-black text-[#091F44]">${userBalanceUsd.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#6B6E68]">Order Total</span>
            <span className="font-bold text-[#111111]">${requiredUsd.toFixed(2)}</span>
          </div>
          {!hasSufficientWallet && (
            <div className="pt-2 border-t border-red-200 flex items-center justify-between gap-3">
              <span className="text-[11px] text-red-700 font-medium">
                Wallet balance is lower than order total.
              </span>
              <Link
                href="/dashboard/billing"
                className="text-[11px] font-bold text-[#0D3B85] hover:underline shrink-0"
              >
                Top up in Onepanel →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

