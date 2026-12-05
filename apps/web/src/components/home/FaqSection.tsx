'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ArrowRight } from 'lucide-react';

const FAQS = [
  {
    q: 'Is Oneallhost an ICANN-accredited and trusted domain registrar?',
    a: 'Yes. Oneallhost provisions domains on ICANN-compliant registry infrastructure with sub-3-minute global Anycast DNS propagation, automated DNSSEC, and free lifetime WHOIS privacy masking.',
  },
  {
    q: 'Can government ministries, public agencies, and schools register .gov and .edu domains?',
    a: 'Yes. Oneallhost supports official institutional extensions across Africa and worldwide (including .gov, .gov.cm, .gov.ng, .gov.gh, .gov.rw, .gov.za, .gov.ke, and .edu.cm) with compliance verification assistance.',
  },
  {
    q: 'Which African country-code domains (ccTLDs) are supported?',
    a: 'We support Cameroon (.cm, .co.cm), Nigeria (.ng, .com.ng), Ghana (.gh, .com.gh), Kenya (.ke, .co.ke), Rwanda (.rw, .co.rw), South Africa (.za, .co.za), Côte d\'Ivoire (.ci), Senegal (.sn), Tanzania (.tz), Uganda (.ug), and .africa with instant Mobile Money checkout.',
  },
  {
    q: 'How does instant domain registration work on Oneallhost?',
    a: 'Once payment settles, our automated engine reserves your domain in the authoritative registry, applies free WHOIS privacy protection, and activates Anycast DNS zone routing worldwide within minutes.',
  },
  {
    q: 'What is a subdomain staging lease and how does the 100% rebate work?',
    a: 'You can lease a staging subdomain (e.g. yourapp.oneall.app) for 24h, 7d, or 30d starting at $0.99. When you upgrade to a permanent top-level domain, 100% of your rental fees apply as a credit rebate at checkout.',
  },
  {
    q: 'Which local and international payment methods are accepted?',
    a: 'We support direct African Mobile Money (MTN MoMo, Orange Money, Wave, Moov, Airtel), international cards (Visa, Mastercard, American Express), and Tether USDT with instant automated receipts.',
  },
  {
    q: 'Is WHOIS identity privacy protection included for free?',
    a: 'Yes. Eligible domain registrations include lifetime WHOIS privacy masking free of charge, shielding your personal contact details from public scrapers.',
  },
  {
    q: 'How does the Onepanel Wallet and Auto-Renewal system work?',
    a: 'You can fund your Onepanel wallet at any time via Mobile Money, Card, or USDT. With Auto-Debit enabled, expiring domains and hosting plans renew automatically before expiry.',
  },
  {
    q: 'Can I transfer my existing domains and web hosting to Oneallhost?',
    a: 'Yes. Inbound domain transfers include an automatic 1-year extension and free DNS management, and our team migrates cPanel files, databases, and mailboxes with zero downtime.',
  },
  {
    q: 'What security features protect my domains and websites?',
    a: 'Every domain includes Registrar Transfer Lock, 2-Factor Authentication (2FA) in Onepanel, automated SSL certificates, and real-time DNS change logs.',
  },
];

export const FaqSection: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="py-16 bg-[#FAFAF9] border-t border-[#EBEBE7]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111111]">
            Frequently asked questions
          </h2>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBE7] divide-y divide-[#EBEBE7] overflow-hidden">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAFAF9] transition-colors cursor-pointer"
                >
                  <span className="text-sm font-bold text-[#111111]">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B6E68] transition-transform shrink-0 ${
                      isOpen ? 'rotate-180 text-[#0D3B85]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-[#555555] leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Link
            href="/support/knowledgebase"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0D3B85] hover:text-[#1B6FC9] hover:underline"
          >
            <span>Still have questions? Visit our Knowledgebase</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
