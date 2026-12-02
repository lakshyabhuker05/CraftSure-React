import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { readCollection } from '@/lib/storage/jsonDb';

const SESSION_COOKIE_NAME = 'craftsure_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret() {
  return (
    process.env.SESSION_SECRET ||
    'craftsure-ai-odop-local-development-secret-key-2026'
  );
}

export function hashPassword(plainPassword) {
  const salt = bcrypt.genSaltSync(10);
  return bcrypt.hashSync(plainPassword, salt);
}

export function verifyPassword(plainPassword, passwordHash) {
  if (!plainPassword || !passwordHash) return false;
  return bcrypt.compareSync(plainPassword, passwordHash);
}

export function signSessionToken(payload) {
  const data = {
    ...payload,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(data), 'utf-8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [encoded, providedSig] = token.split('.');
  if (!encoded || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBufA = Buffer.from(providedSig);
  const sigBufB = Buffer.from(expectedSig);
  if (sigBufA.length !== sigBufB.length) return null;
  if (!crypto.timingSafeEqual(sigBufA, sigBufB)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

/**
 * Reads the current authenticated user from the HTTP-only cookie.
 * Returns null if unauthenticated, expired, or suspended.
 */
export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = verifySessionToken(token);
    if (!payload?.userId) return null;

    const users = readCollection('users');
    const user = users.find((u) => u.id === payload.userId);
    if (!user || user.status === 'suspended') return null;

    return sanitizeUser(user);
  } catch {
    return null;
  }
}

/**
 * Verifies role-based access in server API routes.
 */
export async function requireAuth(allowedRoles = null) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Authentication required. Please sign in.', status: 401, user: null };
  }
  if (Array.isArray(allowedRoles) && !allowedRoles.includes(user.role)) {
    return {
      error: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      status: 403,
      user: null,
    };
  }
  return { error: null, status: 200, user };
}

export { SESSION_COOKIE_NAME, SESSION_TTL_MS };
