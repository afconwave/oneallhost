'use client';

import React, { Suspense } from 'react';
import { CheckoutFlow } from '@/components/checkout/CheckoutFlow';

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] text-sm font-medium text-[#6B6E68]">
          Loading secure checkout...
        </div>
      }
    >
      <CheckoutFlow />
    </Suspense>
  );
}
