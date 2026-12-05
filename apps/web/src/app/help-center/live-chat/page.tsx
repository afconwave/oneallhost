'use client';

import React from 'react';
import { StorefrontSlugPage } from '@/components/templates/StorefrontSlugPage';

export default function HelpCenterLiveChatPage() {
  return (
    <StorefrontSlugPage
      config={{
        badge: '24/7 Engineering Support',
        title: 'Live Chat & Priority Support Desk',
        subtitle:
          'Get direct help from our infrastructure engineers for DNS propagation, cPanel/WHM migrations, SSL issuance, and billing.',
        ctaLabel: 'Open Support Ticket in Onepanel',
        ctaHref: '/dashboard/support',
        secondaryLabel: 'Browse Knowledgebase',
        secondaryHref: '/support/knowledgebase',
        highlights: ['< 15 min response target', 'DNS & SSL specialists', 'Zero-downtime migration help'],
        cards: [
          {
            title: 'Domain & DNS Routing',
            desc: 'Assistance with A, AAAA, CNAME, MX, TXT, DKIM, and custom nameserver updates.',
          },
          {
            title: 'Billing & Mobile Money',
            desc: 'Support for MTN MoMo, Orange Money, Wave, Card receipts, and wallet auto-debit.',
          },
          {
            title: 'Hosting & Security',
            desc: 'Help with WHM provisioning, SSL certificates, malware cleanup, and 2FA recovery.',
          },
        ],
      }}
    />
  );
}

