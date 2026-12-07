'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrandLogo, Button, Card } from '@oneallhost/ui';
import { Smartphone } from 'lucide-react';
import { clientAuthHeaders, getClientSession } from '@/lib/session';
import { resumeWithOtp } from '@/lib/device-session';

export default function TwoFactorAuthPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [hasSession, setHasSession] = useState(false);
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const sess = getClientSession();
    if (sess?.token) {
      setHasSession(true);
      setEmail(sess.username || '');
    }
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 6) return;
    setError('');
    setIsVerifying(true);
    try {
      if (hasSession) {
        const res = await fetch('/api/users/2fa/confirm', {
          method: 'POST',
          headers: clientAuthHeaders(),
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Invalid authenticator code');
        router.push('/dashboard/profile');
      } else {
        if (!email.includes('@')) throw new Error('Enter your account email first');
        await resumeWithOtp(email, code);
        window.dispatchEvent(new Event('auth-changed'));
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-block">
          <BrandLogo variant="horizontal" height={34} />
        </Link>
        <h2 className="mt-4 text-xl font-medium text-[#111111]">Two-Factor Authentication</h2>
        <p className="mt-1 text-xs text-[#6B6E68]">
          Enter the 6-digit code from your authenticator app or email verification.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <Card elevation="surface-1" className="p-6 sm:p-8 space-y-5">
          <div className="w-10 h-10 rounded-full bg-[#EDF5FD] border border-[#CCE2FA] flex items-center justify-center text-[#1B6FC9] mx-auto">
            <Smartphone className="w-5 h-5" />
          </div>

          {error ? <p className="text-xs text-[#D32F2F] bg-red-50 border border-red-200 rounded px-3 py-2 text-center">{error}</p> : null}

          <form onSubmit={handleVerify} className="space-y-4">
            {!hasSession ? (
              <div>
                <label className="text-xs font-medium text-[#111111] block mb-1">Account Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full h-11 px-3 text-xs bg-white border border-[#DCDDD8] rounded focus:outline-none focus:border-[#1B6FC9]"
                />
              </div>
            ) : null}

            <div>
              <label className="text-xs font-medium text-[#111111] block mb-1 text-center">
                6-Digit Security Passcode
              </label>
              <input
                type="text"
                maxLength={6}
                value={code}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="000000"
                className="w-full h-12 text-center font-mono text-xl tracking-widest bg-white border border-[#DCDDD8] rounded focus:outline-none focus:border-[#1B6FC9]"
                required
              />
            </div>

            <Button variant="primary" size="md" className="w-full" isLoading={isVerifying}>
              Verify security code
            </Button>
          </form>

          <div className="pt-3 border-t border-[#EBEBE7] text-center text-xs text-[#6B6E68]">
            <Link href="/auth/login" className="text-[#1B6FC9] hover:underline">
              Back to login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
