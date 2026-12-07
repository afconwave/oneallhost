import { Router, Request, Response } from 'express';
import { db } from '@oneallhost/db';
import { publicUser, requireAuth, signAuthToken } from '../middleware/auth';
import {
  consumeChallenge,
  issueChallenge,
  resolveRpContext,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '../utils/webauthn';

export const passkeysRouter = Router();

/**
 * Public: start WebAuthn biometric login (Fingerprint / Face ID / Windows Hello)
 * Supports both email-scoped lookup and passwordless resident passkey discovery.
 */
passkeysRouter.post('/login/options', async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const rp = resolveRpContext(req);
    let allowCredentials: Array<{ id: string; type: 'public-key'; transports?: string[] }> = [];

    if (email) {
      const user = await db.usersRepo.findByEmail(email);
      if (user) {
        const list = await db.passkeysRepo.listByUser(user.id);
        allowCredentials = list.map((p) => ({
          id: p.credentialId,
          type: 'public-key',
          transports: p.transports,
        }));
      }
      if (allowCredentials.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'No Fingerprint / Face ID passkey enrolled for this account yet. Sign in with password first and add a passkey in Profile & Security.',
        });
      }
    }

    const { challengeId, challenge } = issueChallenge('login', rp);
    return res.json({
      success: true,
      challengeId,
      options: {
        challenge,
        timeout: 60000,
        rpId: rp.rpId,
        userVerification: 'required',
        ...(allowCredentials.length > 0 ? { allowCredentials } : {}),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Could not start biometric login' });
  }
});

/**
 * Public: verify WebAuthn assertion and issue signed JWT session token
 */
passkeysRouter.post('/login/verify', async (req: Request, res: Response) => {
  try {
    const { challengeId, credential } = req.body || {};
    const credId = String(credential?.id || credential?.rawId || '');
    const clientDataJSON = String(credential?.response?.clientDataJSON || '');
    const authenticatorData = String(credential?.response?.authenticatorData || '');
    const signature = String(credential?.response?.signature || '');

    if (!challengeId || !credId || !clientDataJSON || !authenticatorData || !signature) {
      return res.status(400).json({ success: false, error: 'Missing WebAuthn assertion payload' });
    }

    const issued = consumeChallenge(String(challengeId), 'login');
    if (!issued) {
      return res.status(400).json({ success: false, error: 'Biometric login challenge expired or already used' });
    }

    const stored = await db.passkeysRepo.findByCredentialId(credId);
    if (!stored) {
      return res.status(401).json({ success: false, error: 'Passkey is not registered on this account' });
    }

    const user = await db.usersRepo.findById(stored.userId);
    if (!user || user.status !== 'active') {
      return res.status(403).json({ success: false, error: 'Account is missing or inactive' });
    }

    const verified = verifyAuthenticationResponse({
      clientDataJSON,
      authenticatorData,
      signature,
      expectedChallenge: issued.challenge,
      expectedOrigin: issued.expectedOrigin,
      rpId: issued.rpId,
      publicKeyPem: stored.publicKeyPem,
      coseAlg: stored.coseAlg,
      storedCounter: stored.counter,
    });

    await db.passkeysRepo.touchUsage(stored.credentialId, verified.counter);
    await db.auditLogsRepo.log(
      'PASSKEY_LOGIN',
      user.email,
      `Biometric passkey ${stored.deviceLabel} (${stored.id})`
    );

    return res.json({
      success: true,
      user: publicUser(user),
      token: signAuthToken(user),
      passkey: { id: stored.id, deviceLabel: stored.deviceLabel },
    });
  } catch (err: any) {
    return res.status(401).json({ success: false, error: err.message || 'Biometric verification failed' });
  }
});

passkeysRouter.use(requireAuth);

/**
 * Authenticated: list all registered Fingerprint / Face ID passkeys for the signed-in user
 */
passkeysRouter.get('/', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const items = await db.passkeysRepo.listByUser(user.id);
  return res.json({
    success: true,
    passkeys: items.map((p) => ({
      id: p.id,
      deviceLabel: p.deviceLabel,
      transports: p.transports,
      coseAlg: p.coseAlg,
      createdAt: p.createdAt,
      lastUsedAt: p.lastUsedAt || null,
    })),
  });
});

/**
 * Authenticated: start registering a new Fingerprint / Face ID passkey for this user
 */
passkeysRouter.post('/register/options', async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const rp = resolveRpContext(req);
    const existing = await db.passkeysRepo.listByUser(user.id);
    const { challengeId, challenge } = issueChallenge('register', rp, user.id);

    return res.json({
      success: true,
      challengeId,
      options: {
        challenge,
        rp: { id: rp.rpId, name: rp.rpName },
        user: {
          id: Buffer.from(user.id, 'utf8').toString('base64url'),
          name: user.email,
          displayName: user.name || user.email,
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
          { type: 'public-key', alg: -8 },
        ],
        timeout: 60000,
        attestation: 'none',
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          residentKey: 'required',
          requireResidentKey: true,
          userVerification: 'required',
        },
        excludeCredentials: existing.map((p) => ({
          id: p.credentialId,
          type: 'public-key',
          transports: p.transports,
        })),
      },
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Failed to prepare biometric enrollment' });
  }
});

/**
 * Authenticated: verify WebAuthn attestation and persist the new Fingerprint / Face ID credential
 */
passkeysRouter.post('/register/verify', async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { challengeId, credential, deviceLabel } = req.body || {};
    const clientDataJSON = String(credential?.response?.clientDataJSON || '');
    const attestationObject = String(credential?.response?.attestationObject || '');
    const transports = Array.isArray(credential?.response?.transports)
      ? credential.response.transports.map((t: unknown) => String(t))
      : ['internal'];

    if (!challengeId || !clientDataJSON || !attestationObject) {
      return res.status(400).json({ success: false, error: 'Missing WebAuthn registration payload' });
    }

    const issued = consumeChallenge(String(challengeId), 'register');
    if (!issued || issued.userId !== user.id) {
      return res.status(400).json({ success: false, error: 'Enrollment challenge expired or does not match account' });
    }

    const parsed = verifyRegistrationResponse({
      clientDataJSON,
      attestationObject,
      expectedChallenge: issued.challenge,
      expectedOrigin: issued.expectedOrigin,
      rpId: issued.rpId,
    });

    const label = String(deviceLabel || '').trim().slice(0, 80) || 'Biometric Passkey (Fingerprint / Face ID)';
    const saved = await db.passkeysRepo.create({
      userId: user.id,
      credentialId: parsed.credentialId,
      publicKeyPem: parsed.publicKeyPem,
      coseAlg: parsed.coseAlg,
      counter: parsed.counter,
      transports,
      deviceLabel: label,
      aaguid: parsed.aaguid,
    });

    await db.auditLogsRepo.log('PASSKEY_ENROLLED', user.email, `Registered biometric passkey: ${label}`);

    return res.status(201).json({
      success: true,
      passkey: {
        id: saved.id,
        deviceLabel: saved.deviceLabel,
        transports: saved.transports,
        createdAt: saved.createdAt,
      },
    });
  } catch (err: any) {
    return res.status(400).json({ success: false, error: err.message || 'Failed to verify biometric passkey' });
  }
});

/**
 * Authenticated: remove a registered passkey
 */
passkeysRouter.delete('/:id', async (req: Request, res: Response) => {
  const user = (req as any).user;
  const ok = await db.passkeysRepo.delete(String(req.params.id), user.id);
  if (!ok) {
    return res.status(404).json({ success: false, error: 'Passkey not found' });
  }
  await db.auditLogsRepo.log('PASSKEY_REVOKED', user.email, `Removed passkey ${req.params.id}`);
  return res.json({ success: true });
});

