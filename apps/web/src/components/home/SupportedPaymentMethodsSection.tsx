'use client';

import React from 'react';

const PAYMENT_METHODS = [
  { name: 'MTN MoMo', file: '/images/payments/mtn-momo.svg' },
  { name: 'Orange Money', file: '/images/payments/orange-money.svg' },
  { name: 'Wave Mobile', file: '/images/payments/wave.svg' },
  { name: 'Moov Money', file: '/images/payments/moov-money.svg' },
  { name: 'Airtel Money', file: '/images/payments/airtel-money.svg' },
  { name: 'Express Union', file: '/images/payments/express-union.svg' },
  { name: 'Visa', file: '/images/payments/visa.svg' },
  { name: 'Mastercard', file: '/images/payments/mastercard.svg' },
  { name: 'Tether USDT', file: '/images/payments/usdt-svgrepo-com.png' },
];

export const SupportedPaymentMethodsSection: React.FC = () => {
  const track = [...PAYMENT_METHODS, ...PAYMENT_METHODS];

  return (
    <section className="py-14 bg-white border-t border-[#EBEBE7] font-sans overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-2 mb-8">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
          Instant Checkout in Local &amp; Global Currencies
        </h2>
        <p className="text-xs sm:text-sm text-[#6B6E68] max-w-xl mx-auto font-medium">
          Auto-detected regional currencies with native Mobile Money, Cards, Bank Transfer, and Tether USDT.
        </p>
      </div>

      {/* Flat Borderless Continuous Flow */}
      <div className="flow-track w-full overflow-hidden py-2">
        <div className="animate-flow items-center gap-10 sm:gap-14 px-4">
          {track.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center gap-2.5 shrink-0"
            >
              <img
                src={item.file}
                alt={item.name}
                title={item.name}
                className="h-7 sm:h-8 w-auto max-w-[96px] object-contain"
              />
              <span className="text-xs font-semibold text-[#111111] whitespace-nowrap">
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
