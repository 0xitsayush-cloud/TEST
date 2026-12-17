// Small shared helpers for the API handlers (Vercel Node functions).
import { getSql, ensureSchema } from './db.js';

export function sendJson(res, status, body) {
  res.status(status).json(body);
}

export function sendError(res, status, message, code) {
  sendJson(res, status, { error: message, ...(code ? { code } : {}) });
}

export function methodNotAllowed(res, allowed) {
  res.setHeader('Allow', allowed.join(', '));
  sendError(res, 405, `Method not allowed. Use ${allowed.join(' or ')}.`, 'method_not_allowed');
}

/** Reads a JSON body whether Vercel pre-parsed it or left a raw stream. */
export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try { return JSON.parse(req.body); } catch { return null; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
}

/**
 * Returns a ready-to-use SQL client (schema ensured), or sends a 503 and
 * returns null when no database is configured / reachable. Callers must
 * stop when this returns null, never fake success without storage.
 */
export async function requireDb(res) {
  const sql = getSql();
  if (!sql) {
    sendError(
      res,
      503,
      'The database is not configured yet, so this cannot be saved. Set DATABASE_URL (Neon Postgres) in the Vercel project settings and redeploy.',
      'database_unavailable',
    );
    return null;
  }
  try {
    await ensureSchema(sql);
  } catch (err) {
    console.error('Database schema/init failed:', err?.message || err);
    sendError(res, 503, 'The database is temporarily unavailable. Please try again shortly.', 'database_unavailable');
    return null;
  }
  return sql;
}

export function serverError(res, err, context) {
  console.error(`${context} failed:`, err?.message || err);
  if (!res.writableEnded) {
    sendError(res, 500, 'Something went wrong on our side. Please try again.', 'internal_error');
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  return email.length <= 254 && EMAIL_RE.test(email);
}

/** Track ids that exist in the frontend catalogue. */
export const TRACK_IDS = new Set([
  'foundations', 'javascript', 'react', 'node', 'fastapi',
  'studio', 'saas', 'ai-eng', 'data',
]);

export const ROOMS = new Set([
  'build-in-public', 'code-reviews', 'interview-prep', 'ai-engineering',
]);

export const PLANS = new Set(['free', 'pro', 'teams']);
