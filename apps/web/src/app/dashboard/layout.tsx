'use client';

import React from 'react';
import { OnepanelShell } from '@/components/onepanel/shell';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OnepanelShell>{children}</OnepanelShell>;
}
