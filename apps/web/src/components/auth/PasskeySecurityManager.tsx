'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Button, Badge } from '@oneallhost/ui';
import { Fingerprint, ScanFace, Plus, Trash2, CheckCircle2, AlertCircle, Shield } from 'lucide-react';
import {
  RegisteredPasskey,
  enrollBiometricPasskey,
  isPlatformBiometricSupported,
  listPasskeys,
  revokePasskey,
  suggestDeviceLabel,
} from '@/lib/webauthn-client';
import { askConfirm } from '@/components/layout';

export function PasskeySecurityManager() {
  const [supported, setSupported] = useState(true);
  const [passkeys, setPasskeys] = useState<RegisteredPasskey[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [deviceLabel, setDeviceLabel] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sup, items] = await Promise.all([isPlatformBiometricSupported(), listPasskeys()]);
      setSupported(sup);
      setPasskeys(items);
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message || 'Unable to load registered passkeys' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setDeviceLabel(suggestDeviceLabel());
    load();
  }, [load]);

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setEnrolling(true);
    try {
      await enrollBiometricPasskey(deviceLabel.trim() || undefined);
      setFeedback({ type: 'ok', text: 'Biometric passkey enrolled. You can now sign in with Fingerprint or Face ID.' });
      await load();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message || 'Enrollment failed' });
    } finally {
      setEnrolling(false);
    }
  };

  const handleRevoke = async (item: RegisteredPasskey) => {
    const ok = await askConfirm({
      title: 'Remove biometric passkey?',
      description: `Revoking "${item.deviceLabel}" prevents this device from signing in with Fingerprint / Face ID.`,
      confirmLabel: 'Remove passkey',
      tone: 'danger',
    });
    if (!ok) return;
    try {
      await revokePasskey(item.id);
      setFeedback({ type: 'ok', text: 'Passkey removed from account.' });
      await load();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message || 'Failed to remove passkey' });
    }
  };

  return (
    <div className="p-6 rounded-md bg-white border border-[#EBEBE7] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBEBE7] pb-4">
        <div className="space-y-0.5">
          <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
            <Fingerprint className="w-4 h-4 text-[#0D3B85]" />
            <span>Fingerprint &amp; Face ID (WebAuthn Passkeys)</span>
          </h2>
          <p className="text-xs text-[#6B6E68]">
            Passwordless cryptographic sign-in using Touch ID, Face ID, Windows Hello, or Android biometrics.
          </p>
        </div>
        <Badge variant={passkeys.length > 0 ? 'success' : 'neutral'}>
          {passkeys.length} {passkeys.length === 1 ? 'Device Enrolled' : 'Devices Enrolled'}
        </Badge>
      </div>

      {!supported ? (
        <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>No hardware biometric authenticator detected on this browser or origin. Open on a biometric-capable device over HTTPS/localhost to enroll.</span>
        </div>
      ) : (
        <form onSubmit={handleEnroll} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={deviceLabel}
            onChange={(e) => setDeviceLabel(e.target.value)}
            maxLength={80}
            placeholder="Device name (e.g. MacBook Pro Touch ID)"
            className="flex-1 h-10 px-3 rounded-md border border-[#DCDDD8] text-xs bg-white text-[#111111] focus:border-[#0D3B85] outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={enrolling}
            className="bg-[#091F44] hover:bg-[#0D3B85] text-white font-bold text-xs h-10 px-4 rounded-md gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <ScanFace className="w-3.5 h-3.5" />
            <span>Register Fingerprint / Face ID</span>
          </Button>
        </form>
      )}

      {feedback ? (
        <div
          className={`p-3 rounded-md border text-xs flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'ok' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="h-14 rounded-md bg-gray-100 animate-pulse" />
      ) : passkeys.length === 0 ? (
        <div className="p-4 rounded-md bg-[#FAFAF9] border border-dashed border-[#DCDDD8] text-xs text-[#6B6E68] flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0D3B85] shrink-0" />
          <span>No biometric passkeys enrolled yet. Click “Register Fingerprint / Face ID” above to link this device.</span>
        </div>
      ) : (
        <ul className="divide-y divide-[#EBEBE7] border border-[#EBEBE7] rounded-md">
          {passkeys.map((pk) => (
            <li key={pk.id} className="p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111111] flex items-center gap-2 truncate">
                  <Fingerprint className="w-3.5 h-3.5 text-[#0D3B85] shrink-0" />
                  <span className="truncate">{pk.deviceLabel}</span>
                </div>
                <div className="text-[11px] text-[#6B6E68] mt-0.5">
                  Added {new Date(pk.createdAt).toLocaleDateString()}
                  {pk.lastUsedAt ? ` · Last used ${new Date(pk.lastUsedAt).toLocaleString()}` : ' · Never used yet'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRevoke(pk)}
                className="p-2 rounded-md text-[#6B6E68] hover:text-[#D32F2F] hover:bg-red-50 transition"
                aria-label={`Remove ${pk.deviceLabel}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
