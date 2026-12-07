'use client';

import React from 'react';
import { OnepanelShell } from '@/components/onepanel/shell';
import { BillingPanelView } from '@/components/onepanel/billing';

export default function SubscriptionsRoute() {
  return (
    <OnepanelShell>
      <BillingPanelView />
    </OnepanelShell>
  );
}
