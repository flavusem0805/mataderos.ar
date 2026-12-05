import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import type { SumateDesiredPlan, SumateMode } from './slugs';

export const ADMIN_SESSION_COOKIE_NAME = 'mataderos_admin_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ONBOARDING_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function getMasterPassword(): string | null {
  const raw = (process.env.ADMIN_PASSWORD ?? '').trim();
  return raw.length >= 4 ? raw : null;
}

function getTokenSigningSecret(): string {
  return (
    getMasterPassword() ||
    (process.env.SUPABASE_SECRET_KEY ?? '').trim() ||
    (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim() ||
    'mataderos-ar-local-onboarding-key'
  );
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function signHmac(data: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(data, 'utf8').digest('base64url');
}

export function isAdminPasswordConfigured(): boolean {
  return getMasterPassword() !== null;
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getMasterPassword();
  const candidate = String(input ?? '').trim();
  if (!expected || !candidate) return false;
  return crypto.timingSafeEqual(sha256Buffer(expected), sha256Buffer(candidate));
}

export function createAdminSessionCookieValue(): string | null {
  const secret = getMasterPassword();
  if (!secret) return null;
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + SESSION_TTL_MS
    }),
    'utf8'
  ).toString('base64url');
  const sig = signHmac(payload, secret);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionCookie(cookieValue?: string | null): boolean {
  const secret = getMasterPassword();
  if (!secret || !cookieValue) return false;
  const parts = cookieValue.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = signHmac(payload, secret);
  if (!crypto.timingSafeEqual(sha256Buffer(sig), sha256Buffer(expectedSig))) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export async function isRequestAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const value = cookieStore.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionCookie(value);
}

export function generateShortOnboardingToken(): string {
  return `mat_${crypto.randomBytes(6).toString('hex')}`;
}

export interface SignedOnboardingPayload {
  id?: string;
  mode: SumateMode;
  desiredPlan?: SumateDesiredPlan | string;
  displayName: string;
  slug: string;
  category: string;
  zoneOrFeria: string;
  addressOrPuesto?: string;
  hoursSummary?: string;
  tagline?: string;
  whatsapp: string;
  instagram?: string;
  clientNotes?: string;
  exp: number;
}

export function createSignedOnboardingToken(
  data: Omit<SignedOnboardingPayload, 'exp'>
): string {
  const payloadObj: SignedOnboardingPayload = {
    ...data,
    exp: Date.now() + ONBOARDING_TTL_MS
  };
  const encoded = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = signHmac(encoded, getTokenSigningSecret()).slice(0, 22);
  return `s1.${encoded}.${sig}`;
}

export function verifySignedOnboardingToken(
  token: string
): SignedOnboardingPayload | null {
  if (!token.startsWith('s1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = signHmac(encoded, getTokenSigningSecret()).slice(0, 22);
  if (!crypto.timingSafeEqual(sha256Buffer(sig), sha256Buffer(expectedSig))) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SignedOnboardingPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
