'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Button, toast } from '@oneallhost/ui';
import { CheckCircle2, KeyRound } from 'lucide-react';

export const PasswordRecoveryView: React.FC = () => {
  const router = useRouter();
  const [resetType, setResetType] = useState<'password' | 'username'>('password');
  const [identifier, setIdentifier] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<'request' | 'confirm' | 'done'>('request');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const qEmail = params.get('email');
      const qToken = params.get('token');
      if (qEmail) setIdentifier(qEmail);
      if (qToken) {
        setResetCode(qToken);
        setStep('confirm');
      }
    }
  }, []);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: identifier.trim(),
          mode: resetType,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || 'Could not process recovery request');
      }
      toast.success(json.message || 'Recovery email dispatched.');
      if (resetType === 'password') {
        setStep('confirm');
      } else {
        setStep('done');
      }
    } catch (err: any) {
      toast.error(err?.message || 'Recovery request failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: identifier.trim(),
          code: resetCode.trim().toUpperCase(),
          newPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json?.error || 'Password reset failed');
      }
      toast.success('Password updated successfully.');
      setStep('done');
    } catch (err: any) {
      toast.error(err?.message || 'Could not reset password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F3F9]/40 text-[#111111] flex flex-col font-sans">
      <Header />

      <div className="bg-[#EAEFF8] py-2.5 px-4 sm:px-8 text-xs font-semibold text-[#6B6E68]">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <Link href="/dashboard" className="hover:text-[#0D3B85]">
            My Account
          </Link>
          <span>/</span>
          <span className="text-[#111111] font-bold">Reset Password &amp; Username</span>
        </div>
      </div>

      <main className="flex-1 py-12 px-4 sm:px-6">
        <div className="max-w-xl mx-auto bg-white rounded-md border border-[#EBEBE7] p-8 sm:p-10 space-y-6">
          <div className="flex items-center justify-between border-b border-[#EBEBE7] pb-4">
            <h1 className="text-2xl font-extrabold text-[#111111]">
              {step === 'confirm'
                ? 'Enter Verification Code'
                : resetType === 'password'
                  ? 'Reset your password'
                  : 'Find your username'}
            </h1>
            <Link href="/auth/login" className="text-xs font-bold text-[#0D3B85] hover:underline">
              Log in
            </Link>
          </div>

          {step === 'request' && (
            <>
              <div className="flex items-center border-b border-[#E5E7EB] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setResetType('password')}
                  className={`flex-1 py-2.5 border-b-2 -mb-px transition-colors cursor-pointer ${
                    resetType === 'password'
                      ? 'border-[#0D3B85] text-[#091F44]'
                      : 'border-transparent text-[#6B6E68] hover:text-[#111111]'
                  }`}
                >
                  Reset Password
                </button>
                <button
                  type="button"
                  onClick={() => setResetType('username')}
                  className={`flex-1 py-2.5 border-b-2 -mb-px transition-colors cursor-pointer ${
                    resetType === 'username'
                      ? 'border-[#0D3B85] text-[#091F44]'
                      : 'border-transparent text-[#6B6E68] hover:text-[#111111]'
                  }`}
                >
                  Find Username
                </button>
              </div>

              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <p className="text-xs sm:text-sm text-[#6B6E68]">
                  {resetType === 'password'
                    ? 'Enter your verified account email address. We will send a password reset code to your inbox.'
                    : 'Enter the email address associated with your Oneallhost account to receive your sign-in identifier.'}
                </p>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-[#111111]">
                    Verified Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] bg-white text-xs text-[#111111] placeholder:text-[#6B6E68] focus:border-[#0D3B85] outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isLoading}
                  className="w-full h-11 bg-[#D32F2F] hover:bg-red-700 text-white font-extrabold text-xs rounded-md"
                >
                  {resetType === 'password' ? 'Send Password Reset Code' : 'Send Username Reminder'}
                </Button>
              </form>
            </>
          )}

          {step === 'confirm' && (
            <form onSubmit={handleResetConfirm} className="space-y-4">
              <div className="p-3 rounded-md bg-[#EFF5FC] text-xs text-[#091F44] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#0D3B85] shrink-0" />
                <span>Enter the reset verification code emailed to <strong>{identifier}</strong> and set a new password.</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#111111]">Verification Code</label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value.toUpperCase())}
                  placeholder="8-character code"
                  className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] bg-white text-xs font-bold uppercase focus:border-[#0D3B85] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#111111]">New Password (10+ chars, upper/lower/digit)</label>
                <input
                  type="password"
                  required
                  minLength={10}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Strong password"
                  className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] bg-white text-xs focus:border-[#0D3B85] outline-none"
                />
              </div>

              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep('request')}
                  className="h-10 text-xs rounded-md"
                >
                  Back
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isLoading={isLoading}
                  className="flex-1 h-10 bg-[#0D3B85] hover:bg-[#1B6FC9] text-white font-bold text-xs rounded-md"
                >
                  Update Password
                </Button>
              </div>
            </form>
          )}

          {step === 'done' && (
            <div className="space-y-5 text-center py-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-[#111111]">Recovery Complete</h2>
                <p className="text-xs text-[#6B6E68] max-w-sm mx-auto">
                  {resetType === 'password'
                    ? 'Your account password has been updated. You can now sign in with your new credentials.'
                    : 'Your username reminder has been dispatched to your verified inbox.'}
                </p>
              </div>
              <Button
                type="button"
                variant="primary"
                onClick={() => router.push('/auth/login')}
                className="w-full h-10 text-xs font-bold rounded-md bg-[#0D3B85]"
              >
                Continue to Log in
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

