'use client';

import React from 'react';
import { OnepanelShell } from '@/components/onepanel/OnepanelShell';
import { BillingPanelView } from '@/components/onepanel/BillingPanelView';

export default function SubscriptionsRoute() {
  return (
    <OnepanelShell>
      <BillingPanelView />
    </OnepanelShell>
  );
}
