'use client';

import React, { Suspense } from 'react';
import { BillingPanelView } from '@/components/onepanel/BillingPanelView';

export default function BillingManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-xs text-[#6B6E68]">Loading billing workspace...</div>
      }
    >
      <BillingPanelView />
    </Suspense>
  );
}
