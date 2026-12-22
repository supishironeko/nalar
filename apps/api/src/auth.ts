import { createRemoteJWKSet, jwtVerify } from 'jose';

export type VerifiedIdentity = {
  sub: string;
};

export type IdentityVerifier = (credential: string, expectedNonce: string) => Promise<VerifiedIdentity | null>;

const GOOGLE_JWKS_URL = new URL('https://www.googleapis.com/oauth2/v3/certs');
const GOOGLE_ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

/**
 * Production Google ID Token verifier using `jose` WebCrypto JWKS verification.
 * Verifies cryptographic signature, issuer, audience, expiry, and single-use nonce.
 * Never calls tokeninfo debugging endpoints and never retains the ID token.
 */
export function createGoogleIdentityVerifier(googleClientId: string): IdentityVerifier {
  const jwks = createRemoteJWKSet(GOOGLE_JWKS_URL);

  return async (credential: string, expectedNonce: string): Promise<VerifiedIdentity | null> => {
    try {
      const { payload } = await jwtVerify(credential, jwks, {
        issuer: GOOGLE_ISSUERS,
        audience: googleClientId,
      });
      if (typeof payload.sub !== 'string' || payload.sub.length < 4) return null;
      if (typeof payload.nonce !== 'string' || payload.nonce !== expectedNonce) return null;
      return { sub: payload.sub };
    } catch {
      return null;
    }
  };
}

/**
 * Test-only identity verifier for local contract and E2E testing without real Google credentials.
 * Hard-refuses activation in production environments.
 */
export function createTestIdentityVerifier(
  environment: string,
  nowMs: () => number = () => Date.now(),
): IdentityVerifier {
  if (environment !== 'development' && environment !== 'test') {
    throw new Error('Test identity verifier is only allowed in development or test environments');
  }
  return async (credential: string, expectedNonce: string): Promise<VerifiedIdentity | null> => {
    const parts = credential.split('.');
    if (parts.length !== 3 || parts[2] !== 'test-sig') return null;
    try {
      const decoded = JSON.parse(atob(parts[1]!.replace(/-/g, '+').replace(/_/g, '/'))) as Record<string, unknown>;
      if (decoded.iss !== 'https://accounts.google.com') return null;
      if (typeof decoded.sub !== 'string' || decoded.sub.length < 2) return null;
      if (decoded.nonce !== expectedNonce) return null;
      if (typeof decoded.exp === 'number' && decoded.exp * 1000 <= nowMs()) return null;
      return { sub: decoded.sub };
    } catch {
      return null;
    }
  };
}

export async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function generateOpaqueToken(bytes = 32): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  let bin = '';
  for (const b of buf) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
