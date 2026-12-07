import { clientAuthHeaders } from './session';

export interface RegisteredPasskey {
  id: string;
  deviceLabel: string;
  transports: string[];
  coseAlg: number;
  createdAt: string;
  lastUsedAt: string | null;
}

export function base64urlToBuffer(b64url: string): ArrayBuffer {
  const pad = b64url.length % 4 === 0 ? '' : '='.repeat(4 - (b64url.length % 4));
  const b64 = (b64url + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
}

export function bufferToBase64url(buf: ArrayBuffer | null | undefined): string {
  if (!buf) return '';
  const bytes = new Uint8Array(buf);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function isPlatformBiometricSupported(): Promise<boolean> {
  if (typeof window === 'undefined' || !window.PublicKeyCredential) return false;
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return true;
  } catch {
    return false;
  }
}

export function suggestDeviceLabel(): string {
  if (typeof navigator === 'undefined') return 'This Device (Biometric)';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad/i.test(ua)) return 'iPhone / iPad Face ID or Touch ID';
  if (/Macintosh|Mac OS/i.test(ua)) return 'Mac Touch ID Passkey';
  if (/Windows/i.test(ua)) return 'Windows Hello Fingerprint / Face';
  if (/Android/i.test(ua)) return 'Android Biometric Passkey';
  return 'Device Fingerprint / Biometric Passkey';
}

function mapWebAuthnError(err: any): string {
  const name = err?.name || '';
  if (name === 'NotAllowedError') {
    return 'Biometric prompt was cancelled or timed out. Try again when ready.';
  }
  if (name === 'InvalidStateError') {
    return 'This device already has a passkey enrolled for your account.';
  }
  if (name === 'SecurityError') {
    return 'Biometric login requires a secure HTTPS origin (or localhost).';
  }
  return err?.message || 'Biometric authentication could not complete.';
}

export async function listPasskeys(): Promise<RegisteredPasskey[]> {
  const res = await fetch('/api/auth/passkeys', { headers: clientAuthHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Could not fetch passkeys');
  return data.passkeys || [];
}

export async function revokePasskey(id: string): Promise<void> {
  const res = await fetch(`/api/auth/passkeys/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: clientAuthHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to remove passkey');
}

export async function enrollBiometricPasskey(deviceLabel?: string): Promise<RegisteredPasskey> {
  if (typeof window === 'undefined' || !navigator.credentials?.create) {
    throw new Error('This browser does not support WebAuthn Fingerprint / Face ID passkeys.');
  }

  const optRes = await fetch('/api/auth/passkeys/register/options', {
    method: 'POST',
    headers: clientAuthHeaders(),
    body: JSON.stringify({}),
  });
  const optData = await optRes.json();
  if (!optRes.ok || !optData.options) {
    throw new Error(optData.error || 'Unable to start biometric enrollment');
  }

  const opts = optData.options;
  const publicKey: PublicKeyCredentialCreationOptions = {
    ...opts,
    challenge: base64urlToBuffer(opts.challenge),
    user: {
      ...opts.user,
      id: base64urlToBuffer(opts.user.id),
    },
    excludeCredentials: (opts.excludeCredentials || []).map((c: any) => ({
      ...c,
      id: base64urlToBuffer(c.id),
    })),
  };

  let created: PublicKeyCredential | null = null;
  try {
    created = (await navigator.credentials.create({ publicKey })) as PublicKeyCredential | null;
  } catch (err: any) {
    throw new Error(mapWebAuthnError(err));
  }
  if (!created) throw new Error('No biometric credential created');

  const response = created.response as AuthenticatorAttestationResponse;
  const verifyRes = await fetch('/api/auth/passkeys/register/verify', {
    method: 'POST',
    headers: clientAuthHeaders(),
    body: JSON.stringify({
      challengeId: optData.challengeId,
      deviceLabel: deviceLabel || suggestDeviceLabel(),
      credential: {
        id: created.id,
        rawId: bufferToBase64url(created.rawId),
        type: created.type,
        response: {
          clientDataJSON: bufferToBase64url(response.clientDataJSON),
          attestationObject: bufferToBase64url(response.attestationObject),
          transports: typeof response.getTransports === 'function' ? response.getTransports() : ['internal'],
        },
      },
    }),
  });
  const verifyData = await verifyRes.json();
  if (!verifyRes.ok) {
    throw new Error(verifyData.error || 'Could not save biometric passkey');
  }
  return verifyData.passkey;
}

export async function loginWithBiometricPasskey(email?: string): Promise<{
  token: string;
  user: { id: string; email: string; name?: string; [key: string]: any };
  passkey?: { id: string; deviceLabel: string };
}> {
  if (typeof window === 'undefined' || !navigator.credentials?.get) {
    throw new Error('This browser does not support WebAuthn Fingerprint / Face ID passkeys.');
  }

  const optRes = await fetch('/api/auth/passkeys/login/options', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email?.trim() || '' }),
  });
  const optData = await optRes.json();
  if (!optRes.ok || !optData.options) {
    throw new Error(optData.error || 'Could not initiate biometric sign-in');
  }

  const opts = optData.options;
  const publicKey: PublicKeyCredentialRequestOptions = {
    challenge: base64urlToBuffer(opts.challenge),
    timeout: opts.timeout || 60000,
    rpId: opts.rpId,
    userVerification: opts.userVerification || 'required',
    ...(opts.allowCredentials
      ? {
          allowCredentials: opts.allowCredentials.map((c: any) => ({
            ...c,
            id: base64urlToBuffer(c.id),
          })),
        }
      : {}),
  };

  let assertion: PublicKeyCredential | null = null;
  try {
    assertion = (await navigator.credentials.get({ publicKey })) as PublicKeyCredential | null;
  } catch (err: any) {
    throw new Error(mapWebAuthnError(err));
  }
  if (!assertion) throw new Error('Biometric verification did not return a credential');

  const response = assertion.response as AuthenticatorAssertionResponse;
  const verifyRes = await fetch('/api/auth/passkeys/login/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      challengeId: optData.challengeId,
      credential: {
        id: assertion.id,
        rawId: bufferToBase64url(assertion.rawId),
        type: assertion.type,
        response: {
          clientDataJSON: bufferToBase64url(response.clientDataJSON),
          authenticatorData: bufferToBase64url(response.authenticatorData),
          signature: bufferToBase64url(response.signature),
          userHandle: bufferToBase64url(response.userHandle),
        },
      },
    }),
  });

  const verifyData = await verifyRes.json();
  if (!verifyRes.ok || !verifyData.token) {
    throw new Error(verifyData.error || 'Biometric login verification failed');
  }
  return verifyData;
}

