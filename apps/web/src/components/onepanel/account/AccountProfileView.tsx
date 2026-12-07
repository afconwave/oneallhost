'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button, Badge } from '@oneallhost/ui';
import { User, ShieldCheck, KeyRound, CheckCircle2, AlertCircle, RefreshCw, Clock } from 'lucide-react';
import { clientAuthHeaders } from '@/lib/session';
import { PasskeySecurityManager } from '@/components/auth';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  preferredCurrency: 'USD' | 'XAF';
  twoFactorEnabled: boolean;
  kycStatus: string;
  supportPin: string;
  createdAt: string;
}

export const AccountProfileView: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState<'USD' | 'XAF'>('USD');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [isEnabling2FA, setIsEnabling2FA] = useState(false);
  const [isConfirming2FA, setIsConfirming2FA] = useState(false);
  const [twoFactorSecret, setTwoFactorSecret] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState('');

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/users/me', { headers: clientAuthHeaders() });
      if (!res.ok) throw new Error('Failed to load user profile from server');
      const data = await res.json();
      if (data && data.user) {
        setProfile(data.user);
        setName(data.user.name || '');
        setPhone(data.user.phone || '');
        setCurrency(data.user.preferredCurrency || 'USD');
      }
    } catch (err: any) {
      setError(err.message || 'Unable to connect to Profile API');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: clientAuthHeaders(),
        body: JSON.stringify({
          name,
          phone,
          preferredCurrency: currency,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setProfile(data.user);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleEnable2FA = async () => {
    setTwoFactorError('');
    setIsEnabling2FA(true);
    try {
      const res = await fetch('/api/users/2fa/enable', {
        method: 'POST',
        headers: clientAuthHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFactorError(data.error || 'Could not initialize 2FA setup');
        return;
      }
      setTwoFactorSecret(data.secret);
    } finally {
      setIsEnabling2FA(false);
    }
  };

  const handleConfirm2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setTwoFactorError('');
    setIsConfirming2FA(true);
    try {
      const res = await fetch('/api/users/2fa/confirm', {
        method: 'POST',
        headers: clientAuthHeaders(),
        body: JSON.stringify({ code: twoFactorCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setTwoFactorError(data.error || 'Invalid 6-digit authenticator code');
        return;
      }
      setProfile((prev) => (prev ? { ...prev, twoFactorEnabled: true } : null));
      setTwoFactorSecret('');
      setTwoFactorCode('');
    } finally {
      setIsConfirming2FA(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EBEBE7] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#111111]">Account Profile &amp; Security</h1>
          <p className="text-xs text-[#6B6E68] mt-1">
            Manage your registrant identity, mobile billing numbers, and multi-factor security.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={fetchProfile}
          className="text-xs font-semibold gap-1.5 border-[#DCDDD8] rounded-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-6 animate-pulse">
          <div className="h-44 bg-gray-100 rounded-md border border-gray-200" />
          <div className="h-44 bg-gray-100 rounded-md border border-gray-200" />
        </div>
      )}

      {!isLoading && error && (
        <div className="p-8 rounded-md bg-red-50 border border-red-200 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
          <h3 className="text-sm font-bold text-red-900">Profile Service Unavailable</h3>
          <p className="text-xs text-red-700 max-w-sm mx-auto">{error}</p>
          <Button variant="primary" size="sm" onClick={fetchProfile} className="bg-red-700 hover:bg-red-800 text-xs">
            Retry Connection
          </Button>
        </div>
      )}

      {!isLoading && !error && profile && (
        <div className="space-y-8">
          <div className="p-6 rounded-md bg-white border border-[#EBEBE7] space-y-6">
            <div className="flex items-center justify-between border-b border-[#EBEBE7] pb-4">
              <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                <User className="w-4 h-4 text-[#0D3B85]" />
                <span>Registrant Profile Information</span>
              </h2>
              <Badge variant="success">Verified Registrant</Badge>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#111111] block">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] text-xs bg-white text-[#111111] focus:border-[#0D3B85] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#111111] block">Account Email</label>
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full h-10 px-3 rounded-md border border-[#EBEBE7] text-xs bg-[#FAFAF9] text-[#6B6E68] cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#111111] block">Mobile Money Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="675405180"
                    className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] text-xs bg-white text-[#111111] focus:border-[#0D3B85] outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#111111] block">Preferred Invoicing Currency</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value as 'USD' | 'XAF')}
                    className="w-full h-10 px-3 rounded-md border border-[#DCDDD8] text-xs bg-white text-[#111111] focus:border-[#0D3B85] outline-none"
                  >
                    <option value="USD">USD ($ - United States Dollar)</option>
                    <option value="XAF">XAF (FCFA - Central African Franc)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  isLoading={isSaving}
                  className="bg-[#0D3B85] hover:bg-[#1B6FC9] font-bold text-xs px-5 h-10 rounded-md"
                >
                  Save Profile Changes
                </Button>

                {saveSuccess && (
                  <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Profile updated successfully
                  </span>
                )}
              </div>
            </form>
          </div>

          <div className="p-6 rounded-md bg-white border border-[#EBEBE7] space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBEBE7] pb-4">
              <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0D3B85]" />
                <span>Support PIN</span>
              </h2>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#111111]">Account Verification PIN</div>
                <p className="text-xs text-[#6B6E68]">
                  Provide this 6-digit PIN to support agents when requested to authorize account assistance.
                </p>
                <div className="text-[10px] text-orange-600 flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3" /> Auto-rotates every 24 hours for security.
                </div>
              </div>
              <div className="px-4 py-2 bg-blue-50 border border-blue-200 rounded-md text-xl font-bold tracking-[0.25em] text-[#0D3B85] shrink-0">
                {profile.supportPin || '******'}
              </div>
            </div>
          </div>

          <div className="p-6 rounded-md bg-white border border-[#EBEBE7] space-y-4">
            <div className="flex items-center justify-between border-b border-[#EBEBE7] pb-4">
              <h2 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#0D3B85]" />
                <span>Multi-Factor Authentication (2FA TOTP)</span>
              </h2>
              {profile.twoFactorEnabled ? (
                <Badge variant="success">2FA Active</Badge>
              ) : (
                <Badge variant="warning">Disabled</Badge>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#111111]">Authenticator App Protection</div>
                <p className="text-xs text-[#6B6E68]">
                  Require a 6-digit TOTP verification code from Google Authenticator or Authy when signing in.
                </p>
              </div>

              {!profile.twoFactorEnabled ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleEnable2FA}
                  isLoading={isEnabling2FA}
                  className="text-xs font-bold border-[#DCDDD8] text-[#0D3B85] shrink-0 rounded-md"
                >
                  Enable 2FA Protection
                </Button>
              ) : (
                <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-4 h-4" /> Account Secured
                </span>
              )}
            </div>

            {twoFactorError && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">{twoFactorError}</div>
            )}

            {twoFactorSecret && !profile.twoFactorEnabled && (
              <form onSubmit={handleConfirm2FA} className="p-4 rounded-md bg-blue-50 border border-blue-200 text-xs space-y-3">
                <div className="font-bold text-[#0D3B85]">1. Add this Manual Setup Key to your Authenticator App:</div>
                <div className="bg-white p-2 rounded border border-blue-200 text-sm font-bold tracking-widest text-[#0D3B85]">
                  {twoFactorSecret}
                </div>
                <div className="font-bold text-[#0D3B85]">2. Enter the 6-digit code to activate 2FA:</div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="000000"
                    className="h-10 px-3 rounded-md border border-blue-200 bg-white font-mono text-sm tracking-widest"
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    isLoading={isConfirming2FA}
                    className="bg-[#0D3B85] hover:bg-[#1B6FC9] text-white font-bold text-xs px-4 h-10 rounded-md"
                  >
                    Confirm &amp; Activate 2FA
                  </Button>
                </div>
              </form>
            )}
          </div>

          <PasskeySecurityManager />
        </div>
      )}
    </div>
  );
};

