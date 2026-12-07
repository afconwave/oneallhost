import crypto from 'crypto';
import type { Request } from 'express';

export interface RpContext {
  rpId: string;
  rpName: string;
  expectedOrigin: string;
}

export interface ParsedRegistration {
  credentialId: string;
  publicKeyPem: string;
  coseAlg: number;
  counter: number;
  aaguid: string;
}

export interface ParsedAuthentication {
  counter: number;
}

const CHALLENGE_TTL_MS = 5 * 60 * 1000;

interface ChallengeEntry {
  challenge: string;
  rpId: string;
  expectedOrigin: string;
  userId?: string;
  flow: 'register' | 'login';
  exp: number;
}

const challengeStore = new Map<string, ChallengeEntry>();

function pruneChallenges() {
  const now = Date.now();
  for (const [k, v] of challengeStore.entries()) {
    if (v.exp <= now) challengeStore.delete(k);
  }
}

export function resolveRpContext(req: Request): RpContext {
  const envRpId = (process.env.WEBAUTHN_RP_ID || '').trim();
  const envOrigin = (process.env.WEBAUTHN_ORIGIN || '').trim().replace(/\/$/, '');
  const originHeader = String(req.headers.origin || '').trim().replace(/\/$/, '');
  const forwardedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();

  if (envRpId && envOrigin) {
    return { rpId: envRpId, rpName: 'Oneallhost', expectedOrigin: envOrigin };
  }

  if (originHeader) {
    try {
      const u = new URL(originHeader);
      return {
        rpId: envRpId || u.hostname,
        rpName: 'Oneallhost',
        expectedOrigin: envOrigin || u.origin,
      };
    } catch {}
  }

  const hostname = forwardedHost.split(':')[0] || 'localhost';
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'http').split(',')[0].trim();
  return {
    rpId: envRpId || hostname,
    rpName: 'Oneallhost',
    expectedOrigin: envOrigin || `${proto}://${forwardedHost || 'localhost:3000'}`,
  };
}

export function issueChallenge(flow: 'register' | 'login', rp: RpContext, userId?: string): { challengeId: string; challenge: string } {
  pruneChallenges();
  const challengeId = crypto.randomUUID();
  const challenge = crypto.randomBytes(32).toString('base64url');
  challengeStore.set(challengeId, {
    challenge,
    rpId: rp.rpId,
    expectedOrigin: rp.expectedOrigin,
    userId,
    flow,
    exp: Date.now() + CHALLENGE_TTL_MS,
  });
  return { challengeId, challenge };
}

export function consumeChallenge(challengeId: string, flow: 'register' | 'login'): ChallengeEntry | null {
  pruneChallenges();
  const entry = challengeStore.get(challengeId);
  if (!entry) return null;
  challengeStore.delete(challengeId);
  if (entry.flow !== flow || entry.exp <= Date.now()) return null;
  return entry;
}

// --- Minimal RFC 8949 CBOR decoder supporting WebAuthn attestation & COSE keys ---
function decodeCborItem(buf: Buffer, offset: number): { value: any; offset: number } {
  if (offset >= buf.length) throw new Error('Unexpected end of CBOR data');
  const initial = buf[offset++];
  const major = initial >> 5;
  const info = initial & 0x1f;

  const readUint = (lenInfo: number): { num: number; next: number } => {
    if (lenInfo < 24) return { num: lenInfo, next: offset };
    if (lenInfo === 24) return { num: buf.readUInt8(offset), next: offset + 1 };
    if (lenInfo === 25) return { num: buf.readUInt16BE(offset), next: offset + 2 };
    if (lenInfo === 26) return { num: buf.readUInt32BE(offset), next: offset + 4 };
    if (lenInfo === 27) {
      const big = buf.readBigUInt64BE(offset);
      return { num: Number(big), next: offset + 8 };
    }
    throw new Error(`Unsupported CBOR length encoding: ${lenInfo}`);
  };

  if (major === 0) {
    const { num, next } = readUint(info);
    return { value: num, offset: next };
  }
  if (major === 1) {
    const { num, next } = readUint(info);
    return { value: -1 - num, offset: next };
  }
  if (major === 2) {
    const { num, next } = readUint(info);
    const end = next + num;
    if (end > buf.length) throw new Error('CBOR byte string out of bounds');
    return { value: buf.subarray(next, end), offset: end };
  }
  if (major === 3) {
    const { num, next } = readUint(info);
    const end = next + num;
    if (end > buf.length) throw new Error('CBOR text string out of bounds');
    return { value: buf.subarray(next, end).toString('utf8'), offset: end };
  }
  if (major === 4) {
    const { num, next } = readUint(info);
    let pos = next;
    const arr: any[] = [];
    for (let i = 0; i < num; i += 1) {
      const item = decodeCborItem(buf, pos);
      arr.push(item.value);
      pos = item.offset;
    }
    return { value: arr, offset: pos };
  }
  if (major === 5) {
    const { num, next } = readUint(info);
    let pos = next;
    const map = new Map<any, any>();
    for (let i = 0; i < num; i += 1) {
      const k = decodeCborItem(buf, pos);
      const v = decodeCborItem(buf, k.offset);
      map.set(k.value, v.value);
      pos = v.offset;
    }
    return { value: map, offset: pos };
  }
  if (major === 7) {
    if (info === 20) return { value: false, offset };
    if (info === 21) return { value: true, offset };
    if (info === 22 || info === 23) return { value: null, offset };
  }
  throw new Error(`Unsupported CBOR major type ${major}`);
}

function coseMapToPublicKeyPem(cose: Map<any, any>): { pem: string; alg: number } {
  const kty = Number(cose.get(1));
  const alg = Number(cose.get(3));

  if (kty === 2 && alg === -7) {
    // EC2 P-256 (ES256)
    const crv = Number(cose.get(-1));
    const x = cose.get(-2) as Buffer;
    const y = cose.get(-3) as Buffer;
    if (crv !== 1 || !Buffer.isBuffer(x) || !Buffer.isBuffer(y)) {
      throw new Error('Invalid EC2 P-256 COSE public key');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'EC',
        crv: 'P-256',
        x: x.toString('base64url'),
        y: y.toString('base64url'),
      },
      format: 'jwk',
    });
    return { pem: keyObj.export({ type: 'spki', format: 'pem' }).toString(), alg };
  }

  if (kty === 3 && alg === -257) {
    // RSA RS256
    const n = cose.get(-1) as Buffer;
    const e = cose.get(-2) as Buffer;
    if (!Buffer.isBuffer(n) || !Buffer.isBuffer(e)) {
      throw new Error('Invalid RSA COSE public key');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'RSA',
        n: n.toString('base64url'),
        e: e.toString('base64url'),
      },
      format: 'jwk',
    });
    return { pem: keyObj.export({ type: 'spki', format: 'pem' }).toString(), alg };
  }

  if (kty === 1 && alg === -8) {
    // OKP Ed25519 (EdDSA)
    const crv = Number(cose.get(-1));
    const x = cose.get(-2) as Buffer;
    if (crv !== 6 || !Buffer.isBuffer(x)) {
      throw new Error('Invalid Ed25519 COSE public key');
    }
    const keyObj = crypto.createPublicKey({
      key: {
        kty: 'OKP',
        crv: 'Ed25519',
        x: x.toString('base64url'),
      },
      format: 'jwk',
    });
    return { pem: keyObj.export({ type: 'spki', format: 'pem' }).toString(), alg };
  }

  throw new Error(`Unsupported WebAuthn key algorithm (kty=${kty}, alg=${alg})`);
}

function verifyClientData(
  clientDataB64: string,
  expectedType: 'webauthn.create' | 'webauthn.get',
  expectedChallenge: string,
  expectedOrigin: string
): Buffer {
  const raw = Buffer.from(clientDataB64, 'base64url');
  let parsed: { type?: string; challenge?: string; origin?: string };
  try {
    parsed = JSON.parse(raw.toString('utf8'));
  } catch {
    throw new Error('Malformed WebAuthn clientDataJSON');
  }
  if (parsed.type !== expectedType) {
    throw new Error(`Unexpected WebAuthn ceremony type: ${parsed.type}`);
  }
  const actualChal = Buffer.from(String(parsed.challenge || ''));
  const targetChal = Buffer.from(expectedChallenge);
  if (actualChal.length !== targetChal.length || !crypto.timingSafeEqual(actualChal, targetChal)) {
    throw new Error('WebAuthn challenge verification failed');
  }
  const actualOrigin = String(parsed.origin || '').replace(/\/$/, '');
  if (actualOrigin !== expectedOrigin.replace(/\/$/, '')) {
    throw new Error(`Origin mismatch: expected ${expectedOrigin}, got ${actualOrigin}`);
  }
  return raw;
}

function assertAuthDataRpAndFlags(authData: Buffer, rpId: string, requireAtFlag = false): { counter: number } {
  if (authData.length < 37) throw new Error('Authenticator data is too short');
  const rpIdHash = authData.subarray(0, 32);
  const expectedRpHash = crypto.createHash('sha256').update(rpId, 'utf8').digest();
  if (!crypto.timingSafeEqual(rpIdHash, expectedRpHash)) {
    throw new Error('WebAuthn RP ID hash verification failed');
  }
  const flags = authData[32];
  const userPresent = (flags & 0x01) !== 0;
  const userVerified = (flags & 0x04) !== 0;
  const hasAttestedCred = (flags & 0x40) !== 0;
  if (!userPresent) throw new Error('Biometric user presence check failed');
  if (!userVerified) throw new Error('Biometric / PIN user verification is required');
  if (requireAtFlag && !hasAttestedCred) throw new Error('Missing attested credential data');
  const counter = authData.readUInt32BE(33);
  return { counter };
}

export function verifyRegistrationResponse(params: {
  clientDataJSON: string;
  attestationObject: string;
  expectedChallenge: string;
  expectedOrigin: string;
  rpId: string;
}): ParsedRegistration {
  verifyClientData(params.clientDataJSON, 'webauthn.create', params.expectedChallenge, params.expectedOrigin);

  const attBuf = Buffer.from(params.attestationObject, 'base64url');
  const { value: decoded } = decodeCborItem(attBuf, 0);
  if (!(decoded instanceof Map)) throw new Error('Invalid attestationObject CBOR');

  const authData = decoded.get('authData') as Buffer;
  if (!Buffer.isBuffer(authData)) throw new Error('Missing authData inside attestationObject');

  const { counter } = assertAuthDataRpAndFlags(authData, params.rpId, true);
  if (authData.length < 55) throw new Error('Attested credential data truncated');

  const aaguid = authData.subarray(37, 53).toString('hex');
  const credIdLen = authData.readUInt16BE(53);
  const credEnd = 55 + credIdLen;
  if (authData.length <= credEnd) throw new Error('Missing COSE public key in authData');

  const credentialId = authData.subarray(55, credEnd).toString('base64url');
  const coseSlice = authData.subarray(credEnd);
  const { value: coseMap } = decodeCborItem(coseSlice, 0);
  if (!(coseMap instanceof Map)) throw new Error('Invalid COSE public key structure');

  const { pem, alg } = coseMapToPublicKeyPem(coseMap);
  return {
    credentialId,
    publicKeyPem: pem,
    coseAlg: alg,
    counter,
    aaguid,
  };
}

export function verifyAuthenticationResponse(params: {
  clientDataJSON: string;
  authenticatorData: string;
  signature: string;
  expectedChallenge: string;
  expectedOrigin: string;
  rpId: string;
  publicKeyPem: string;
  coseAlg: number;
  storedCounter: number;
}): ParsedAuthentication {
  const clientDataRaw = verifyClientData(
    params.clientDataJSON,
    'webauthn.get',
    params.expectedChallenge,
    params.expectedOrigin
  );
  const authDataRaw = Buffer.from(params.authenticatorData, 'base64url');
  const { counter } = assertAuthDataRpAndFlags(authDataRaw, params.rpId, false);

  if (params.storedCounter > 0 && counter > 0 && counter <= params.storedCounter) {
    throw new Error('Passkey signature counter anomaly detected');
  }

  const clientDataHash = crypto.createHash('sha256').update(clientDataRaw).digest();
  const signedPayload = Buffer.concat([authDataRaw, clientDataHash]);
  const signatureRaw = Buffer.from(params.signature, 'base64url');
  const keyObj = crypto.createPublicKey(params.publicKeyPem);

  let ok = false;
  if (params.coseAlg === -7) {
    ok = crypto.verify('sha256', signedPayload, keyObj, signatureRaw);
  } else if (params.coseAlg === -257) {
    ok = crypto.verify('RSA-SHA256', signedPayload, keyObj, signatureRaw);
  } else if (params.coseAlg === -8) {
    ok = crypto.verify(null, signedPayload, keyObj, signatureRaw);
  } else {
    throw new Error(`Unsupported credential algorithm: ${params.coseAlg}`);
  }

  if (!ok) {
    throw new Error('Invalid biometric cryptographic signature');
  }

  return { counter };
}

