'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { type CheckoutStep } from './types';

interface CheckoutStepperProps {
  currentStep: CheckoutStep;
  onStepSelect: (step: CheckoutStep) => void;
}

const STEPS: { id: CheckoutStep; title: string; subtitle: string }[] = [
  { id: 1, title: 'Order & Add-ons', subtitle: 'Domain & services' },
  { id: 2, title: 'Billing & Region', subtitle: 'Contact & currency' },
  { id: 3, title: 'Payment', subtitle: 'Method & confirmation' },
];

export const CheckoutStepper: React.FC<CheckoutStepperProps> = ({ currentStep, onStepSelect }) => {
  return (
    <nav aria-label="Checkout progress" className="mb-8">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {STEPS.map((step) => {
          const isCompleted = currentStep > step.id;
          const isCurrent = currentStep === step.id;
          const canClick = step.id < currentStep;

          return (
            <li key={step.id}>
              <button
                type="button"
                disabled={!canClick}
                onClick={() => {
                  if (canClick) onStepSelect(step.id);
                }}
                className={`w-full text-left p-3 sm:px-4 sm:py-3 rounded-lg border transition-colors flex items-center gap-3 ${
                  isCurrent
                    ? 'bg-white border-[#0D3B85] ring-1 ring-[#0D3B85]'
                    : isCompleted
                      ? 'bg-[#F8FAF6] border-[#C5E1A5] hover:border-[#7CB342] cursor-pointer'
                      : 'bg-[#F9FAFB] border-[#E5E7EB] opacity-70 cursor-default'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-md text-xs font-extrabold flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#0D3B85] text-white'
                      : isCompleted
                        ? 'bg-[#7CB342] text-white'
                        : 'bg-[#E5E7EB] text-[#6B6E68]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                </span>
                <div className="min-w-0">
                  <div className={`text-xs sm:text-sm font-bold truncate ${isCurrent ? 'text-[#091F44]' : 'text-[#111111]'}`}>
                    {step.title}
                  </div>
                  <div className="hidden sm:block text-[11px] text-[#6B6E68] truncate">{step.subtitle}</div>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

