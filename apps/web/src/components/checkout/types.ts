import { type SwychrPayoutMethod } from '@oneallhost/payments';

export type CheckoutStep = 1 | 2 | 3;

export type PaymentRail = 'momo_direct' | 'wallet_balance';

export interface NigerianBankOption {
  code: string;
  name: string;
}

export interface HostingCatalogOption {
  id: string;
  family: string;
  name: string;
  tagline: string;
  priceUsd: number;
  interval: string;
}

export interface AppliedPromoState {
  code: string;
  title: string;
  discountType: 'percent' | 'fixed_usd';
  discountValue: number;
  discountUsd: number;
}

export interface FulfillmentResultItem {
  kind: string;
  ok: boolean;
  queued?: boolean;
  error?: string;
  message?: string;
  plan?: string;
}

export interface CheckoutPricingSummary {
  domain: string;
  baseDomainPrice: number;
  hostingPlanName: string;
  hostingPrice: number;
  privacyPrice: number;
  addHosting: boolean;
  addPrivacy: boolean;
  subtotalUsd: number;
  appliedPromo: AppliedPromoState | null;
  discountUsd: number;
  rawAmountUsd: number;
  exchangeRate: number;
  currencyCode: string;
  currencyName: string;
  amountLocal: number;
  passDigitalCharge: boolean;
  digitalChargeFee: number;
  totalChargeLocal: number;
}

export interface PaymentVisualMeta {
  label: string;
  logo?: string;
}

export const PAYMENT_VISUAL_MAP: Record<string, PaymentVisualMeta> = {
  MTN: { label: 'MTN Mobile Money', logo: '/images/payments/mtn-momo.svg' },
  MTN_MOMO: { label: 'MTN Mobile Money', logo: '/images/payments/mtn-momo.svg' },
  ORANGE: { label: 'Orange Money', logo: '/images/payments/orange-money.svg' },
  ORANGE_MONEY: { label: 'Orange Money', logo: '/images/payments/orange-money.svg' },
  WAVE: { label: 'Wave Mobile', logo: '/images/payments/wave.svg' },
  MOOV: { label: 'Moov Money', logo: '/images/payments/moov-money.svg' },
  MOOV_MONEY: { label: 'Moov Money', logo: '/images/payments/moov-money.svg' },
  AIRTEL: { label: 'Airtel Money', logo: '/images/payments/airtel-money.svg' },
  AIRTEL_MONEY: { label: 'Airtel Money', logo: '/images/payments/airtel-money.svg' },
  EXPRESS_UNION: { label: 'Express Union', logo: '/images/payments/express-union.svg' },
  BANK_TRANSFER: { label: 'Local Bank Transfer' },
  MPESA: { label: 'M-Pesa' },
  M_PESA: { label: 'M-Pesa' },
};

export function getPaymentVisual(method: SwychrPayoutMethod | string): PaymentVisualMeta {
  const key = (typeof method === 'string' ? method : method.payment_method).toUpperCase().replace(/[\s-]+/g, '_');
  if (PAYMENT_VISUAL_MAP[key]) return PAYMENT_VISUAL_MAP[key];
  const raw = typeof method === 'string' ? method : method.payment_method;
  return { label: raw.replace(/_/g, ' ') };
}

const PREFIX_TO_COUNTRY: Record<string, string> = {
  '256': 'UG',
  '228': 'TG',
  '255': 'TZ',
  '221': 'SN',
  '250': 'RW',
  '234': 'NG',
  '227': 'NE',
  '223': 'ML',
  '254': 'KE',
  '225': 'CI',
  '224': 'GN',
  '233': 'GH',
  '241': 'GA',
  '243': 'CD',
  '242': 'CG',
  '237': 'CM',
  '226': 'BF',
  '229': 'BJ',
};

export function detectCountryFromPhone(phoneNum: string): string | null {
  const clean = phoneNum.replace(/[^0-9]/g, '');
  for (const prefix of Object.keys(PREFIX_TO_COUNTRY)) {
    if (clean.startsWith(prefix)) {
      return PREFIX_TO_COUNTRY[prefix];
    }
  }
  return null;
}
