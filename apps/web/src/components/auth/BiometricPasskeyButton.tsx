'use client';

import React, { useEffect, useState } from 'react';
import { Fingerprint, ScanFace, Loader2 } from 'lucide-react';
import { isPlatformBiometricSupported, loginWithBiometricPasskey } from '@/lib/webauthn-client';

interface BiometricPasskeyButtonProps {
  email?: string;
  onAuthenticated: (result: { token: string; email: string; name?: string }) => Promise<void> | void;
}

export function BiometricPasskeyButton({ email, onAuthenticated }: BiometricPasskeyButtonProps) {
  const [supported, setSupported] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    isPlatformBiometricSupported().then(setSupported);
  }, []);

  const handleBiometricLogin = async () => {
    setError('');
    setBusy(true);
    try {
      const result = await loginWithBiometricPasskey(email);
      await onAuthenticated({
        token: result.token,
        email: result.user?.email || email || '',
        name: result.user?.name,
      });
    } catch (err: any) {
      setError(err.message || 'Biometric sign-in failed');
    } finally {
      setBusy(false);
    }
  };

  if (!supported) return null;

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleBiometricLogin}
        disabled={busy}
        className="w-full h-11 px-4 rounded-xl border border-[#091F44]/20 bg-[#091F44]/[0.03] hover:bg-[#091F44]/[0.07] text-[#091F44] font-bold text-xs flex items-center justify-center gap-2.5 transition disabled:opacity-60"
      >
        {busy ? (
          <Loader2 className="w-4 h-4 animate-spin text-[#0D3B85]" />
        ) : (
          <span className="flex items-center gap-1 text-[#0D3B85]">
            <Fingerprint className="w-4 h-4" />
            <ScanFace className="w-4 h-4" />
          </span>
        )}
        <span>{busy ? 'Waiting for Fingerprint / Face ID...' : 'Sign in with Fingerprint / Face ID'}</span>
      </button>
      {error ? (
        <p className="text-[11px] text-[#D32F2F] bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
      ) : null}
    </div>
  );
}

