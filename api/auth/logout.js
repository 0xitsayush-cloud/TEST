import { destroySession, clearSessionCookie } from '../../lib/auth.js';
import { getSql, ensureSchema } from '../../lib/db.js';
import { sendJson, sendError, methodNotAllowed, serverError } from '../../lib/http.js';

// POST /api/auth/logout -> 200 { ok: true }; clears the session cookie.
// Without a database there is no server session to delete, so this still
// clears the cookie but reports 503 honestly instead of faking success.
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const sql = getSql();
  if (!sql) {
    clearSessionCookie(res);
    return sendError(res, 503, 'The database is not configured yet, so no server session could be deleted. Your browser cookie was cleared.', 'database_unavailable');
  }
  try {
    await ensureSchema(sql);
    await destroySession(sql, req, res);
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    clearSessionCookie(res);
    return serverError(res, err, 'POST /api/auth/logout');
  }
}
