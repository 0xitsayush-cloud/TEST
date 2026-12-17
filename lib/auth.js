// Authentication: scrypt password hashing + opaque session tokens.
//
// Passwords are hashed with scrypt and a per-user random salt; the stored
// format is `scrypt$N$r$p$saltBase64$hashBase64` so parameters can be
// raised later without invalidating existing hashes.
//
// Sessions: the browser gets a random 32-byte token in an httpOnly cookie.
// Only the token's SHA-256 hash is stored in the database, so a database
// leak does not leak usable session tokens.
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;

export const SESSION_COOKIE = 'codeforge_session';
export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P,
  });
  return [
    'scrypt', SCRYPT_N, SCRYPT_R, SCRYPT_P,
    salt.toString('base64'), derived.toString('base64'),
  ].join('$');
}

export async function verifyPassword(password, stored) {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = String(stored || '').split('$');
    if (scheme !== 'scrypt' || !saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, 'base64');
    const derived = await scryptAsync(password, Buffer.from(saltB64, 'base64'), expected.length, {
      N: Number(n), r: Number(r), p: Number(p),
    });
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

// A real scrypt hash of a throwaway password, verified against when the
// email does not exist so login timing does not reveal registered emails.
// Computed lazily once per instance.
let dummyHashPromise = null;
export function dummyHash() {
  if (!dummyHashPromise) dummyHashPromise = hashPassword(randomBytes(24).toString('hex'));
  return dummyHashPromise;
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function sessionCookie(token, maxAgeSeconds) {
  return [
    `${SESSION_COOKIE}=${token}`,
    'Path=/',
    'HttpOnly',
    'Secure',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ].join('; ');
}

/** Creates a session row and sets the cookie. Returns the raw token. */
export async function createSession(sql, res, userId) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);
  await sql`
    INSERT INTO sessions (token_hash, user_id, expires_at)
    VALUES (${hashToken(token)}, ${userId}, ${expiresAt.toISOString()})
  `;
  res.setHeader('Set-Cookie', sessionCookie(token, SESSION_MAX_AGE_SECONDS));
  return token;
}

export function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', sessionCookie('', 0));
}

export function parseCookies(req) {
  const header = req.headers?.cookie || '';
  const cookies = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    cookies[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return cookies;
}

export function publicUser(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    name: row.name,
    email: row.email,
    plan: row.plan || 'free',
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : null,
  };
}

/**
 * Resolves the signed-in user from the session cookie, or null.
 * Expired sessions are treated as signed out (and cleaned up best-effort).
 */
export async function getSessionUser(sql, req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = hashToken(token);
  const rows = await sql`
    SELECT u.id, u.email, u.name, u.plan, u.created_at, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${tokenHash}
    LIMIT 1
  `;
  const row = rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    try { await sql`DELETE FROM sessions WHERE token_hash = ${tokenHash}`; } catch { /* best effort */ }
    return null;
  }
  return publicUser(row);
}

/** Deletes the current session row (if any) and clears the cookie. */
export async function destroySession(sql, req, res) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (token && sql) {
    await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(token)}`;
  }
  clearSessionCookie(res);
}
