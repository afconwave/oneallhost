'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, Download, RefreshCw, AlertCircle } from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Button } from '@oneallhost/ui';
import { type CheckoutPricingSummary, type FulfillmentResultItem } from './types';

interface CheckoutReceiptViewProps {
  mode: 'pending' | 'completed';
  summary: CheckoutPricingSummary;
  transactionId: string;
  invoiceNumber: string;
  selectedMethodName: string;
  mobileNumber: string;
  timeLeft: number;
  onCancelPending: () => void;
  onRefreshStatus: () => void;
  isCheckingStatus: boolean;
  fulfillmentResults?: FulfillmentResultItem[];
}

export const CheckoutReceiptView: React.FC<CheckoutReceiptViewProps> = ({
  mode,
  summary,
  transactionId,
  invoiceNumber,
  selectedMethodName,
  mobileNumber,
  timeLeft,
  onCancelPending,
  onRefreshStatus,
  isCheckingStatus,
  fulfillmentResults = [],
}) => {
  const router = useRouter();

  const handleDownloadInvoice = () => {
    const doc = new jsPDF();
    doc.setTextColor(17, 17, 17);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Oneallhost', 20, 22);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(107, 110, 104);
    doc.text('Oneallhost Inc. • Yaounde, Cameroon', 20, 27);
    doc.text('Tax NIU: M012612345678X | billing@oneallhost.com', 20, 31);

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(13, 59, 133);
    doc.text('OFFICIAL INVOICE & RECEIPT', 130, 22);

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(17, 17, 17);
    doc.text(`Invoice No: ${invoiceNumber}`, 130, 29);
    doc.text(`Issue Date: ${new Date().toLocaleDateString('en-GB')}`, 130, 34);
    doc.text(`Payment: ${selectedMethodName}`, 130, 39);
    doc.text(`Ref: ${transactionId}`, 130, 44);

    const rows: string[][] = [
      [
        `Domain Registration: ${summary.domain} (1 Year)`,
        '1',
        `$${summary.baseDomainPrice.toFixed(2)}`,
        `$${summary.baseDomainPrice.toFixed(2)}`,
      ],
    ];
    if (summary.addHosting) {
      rows.push([
        summary.hostingPlanName,
        '1',
        `$${summary.hostingPrice.toFixed(2)}`,
        `$${summary.hostingPrice.toFixed(2)}`,
      ]);
    }
    if (summary.addPrivacy) {
      rows.push([
        'WHOIS Domain Privacy Shield',
        '1',
        `$${summary.privacyPrice.toFixed(2)}`,
        `$${summary.privacyPrice.toFixed(2)}`,
      ]);
    }
    if (summary.discountUsd > 0 && summary.appliedPromo) {
      rows.push([
        `Promo Discount (${summary.appliedPromo.code})`,
        '1',
        `-$${summary.discountUsd.toFixed(2)}`,
        `-$${summary.discountUsd.toFixed(2)}`,
      ]);
    }

    autoTable(doc, {
      startY: 55,
      head: [['Description', 'Qty', 'Unit Price', 'Total']],
      body: rows,
      theme: 'plain',
      headStyles: { fillColor: [248, 250, 253], textColor: [9, 31, 68], fontStyle: 'bold' },
    });

    doc.save(`${invoiceNumber}.pdf`);
  };

  if (mode === 'pending') {
    const mins = Math.floor(timeLeft / 60);
    const secs = String(timeLeft % 60).padStart(2, '0');

    return (
      <div className="max-w-xl mx-auto bg-white border border-[#E5E7EB] rounded-lg p-6 sm:p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-full bg-[#EFF5FC] text-[#0D3B85] flex items-center justify-center mx-auto">
          <Clock className="w-6 h-6" />
        </div>

        <div>
          <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800">
            Awaiting Mobile Approval
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-[#091F44]">Confirm Prompt on Your Phone</h2>
          <p className="mt-1.5 text-xs text-[#6B6E68]">
            Approve the USSD push on <strong className="text-[#111111]">{mobileNumber}</strong> to authorize{' '}
            <strong className="text-[#0D3B85]">
              {summary.totalChargeLocal.toLocaleString()} {summary.currencyCode}
            </strong>
            .
          </p>
        </div>

        <div className="p-4 rounded-md bg-[#F9FAFB] border border-[#E5E7EB] text-xs space-y-2 text-left">
          <div className="flex justify-between">
            <span className="text-[#6B6E68]">Transaction Reference</span>
            <span className="font-bold text-[#111111]">{transactionId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B6E68]">Payment Operator</span>
            <span className="font-bold text-[#111111]">{selectedMethodName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#6B6E68]">Session Window</span>
            <span className="font-bold text-[#0D3B85]">
              {mins}:{secs}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
          <Button
            type="button"
            variant="primary"
            onClick={onRefreshStatus}
            disabled={isCheckingStatus}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isCheckingStatus ? 'animate-spin' : ''}`} />
            <span>{isCheckingStatus ? 'Checking...' : 'Check Settlement Status'}</span>
          </Button>
          <Button type="button" variant="outline" onClick={onCancelPending}>
            Change Payment Method
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto bg-white border border-[#C5E1A5] rounded-lg p-6 sm:p-8 text-center space-y-5">
      <div className="w-12 h-12 rounded-full bg-[#F3F8EC] text-[#4E7525] flex items-center justify-center mx-auto">
        <CheckCircle2 className="w-7 h-7" />
      </div>

      <div>
        <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider bg-[#F3F8EC] text-[#4E7525]">
          Payment Settled
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-[#091F44]">Order Settled &amp; Submitted</h2>
        <p className="mt-1.5 text-xs text-[#6B6E68]">
          Payment verified for <strong className="text-[#0D3B85]">{summary.domain}</strong>.
        </p>
      </div>

      <div className="p-4 rounded-md bg-[#F9FAFB] border border-[#E5E7EB] text-left space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-[#6B6E68]">Invoice Number</span>
          <span className="font-bold text-[#111111]">{invoiceNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B6E68]">Transaction Reference</span>
          <span className="font-bold text-[#111111]">{transactionId}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-[#6B6E68]">Method</span>
          <span className="font-bold text-[#111111]">{selectedMethodName}</span>
        </div>
        <div className="flex justify-between border-t border-[#E5E7EB] pt-2">
          <span className="text-[#6B6E68]">Total Paid</span>
          <span className="font-extrabold text-[#0D3B85]">
            {summary.totalChargeLocal.toLocaleString()} {summary.currencyCode} (${summary.rawAmountUsd.toFixed(2)})
          </span>
        </div>
      </div>

      {fulfillmentResults.length > 0 && (
        <div className="p-4 rounded-md bg-white border border-[#E5E7EB] text-left space-y-2 text-xs">
          <div className="font-bold text-[#091F44]">Provisioning Status</div>
          {fulfillmentResults.map((item, i) => (
            <div key={i} className="flex items-start justify-between gap-2 text-[11px]">
              <span className="font-semibold capitalize text-[#111111]">{item.kind}</span>
              {item.ok ? (
                <span className="text-[#4E7525] font-bold">Provisioned</span>
              ) : item.queued ? (
                <span className="text-amber-700 font-semibold">Queued: {item.message || 'Awaiting WHM server'}</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.error || 'Registrar attention needed'}</span>
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
        <Button type="button" variant="outline" onClick={handleDownloadInvoice} className="gap-2">
          <Download className="w-4 h-4" />
          <span>Download Receipt PDF</span>
        </Button>
        <Button type="button" variant="primary" onClick={() => router.push('/dashboard')}>
          Manage in Onepanel
        </Button>
      </div>
    </div>
  );
};
