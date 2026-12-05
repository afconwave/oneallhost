'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';

export const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="relative bg-[#FAFAF9] border border-[#EBEBE7] rounded-2xl p-6 sm:p-10 shadow-xs flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
          {/* Mascot SVG (desktop) */}
          <div className="hidden lg:block w-36 shrink-0">
            <img
              src="/images/platform/subscription-section-img.svg"
              alt="Stay inspired"
              className="w-full h-auto select-none"
              loading="lazy"
            />
          </div>

          {/* Copy */}
          <div className="flex-1 text-center lg:text-left space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#111111]">
              Stay inspired
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6E68] max-w-md mx-auto lg:mx-0">
              Subscribe for domain promo codes, infrastructure updates, and growth guides—straight to your inbox.
            </p>
          </div>

          {/* Form */}
          <div className="w-full max-w-sm shrink-0">
            {!subscribed ? (
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yours.com"
                  className="flex-1 h-11 px-3.5 rounded-lg border border-[#DCDDD8] bg-white text-xs sm:text-sm text-[#111111] placeholder:text-[#6B6E68] outline-none focus:border-[#0D3B85]"
                />
                <button
                  type="submit"
                  className="h-11 px-5 rounded-lg bg-[#0D3B85] hover:bg-[#1B6FC9] text-white text-xs sm:text-sm font-bold transition-colors shrink-0 cursor-pointer"
                >
                  Join
                </button>
              </form>
            ) : (
              <div className="h-11 px-4 rounded-lg bg-[#EEF6E6] border border-[#C5E1A5] text-[#4E7525] text-xs font-bold flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                <span>You&apos;re subscribed to Oneallhost updates.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

