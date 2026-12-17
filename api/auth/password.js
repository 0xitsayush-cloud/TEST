import { getSessionUser, verifyPassword, hashPassword } from '../../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed, serverError,
} from '../../lib/http.js';

// POST /api/auth/password { currentPassword, newPassword } (auth)
// OAuth-only accounts have no password to change; they get an honest
// message instead of a fake success.
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to change your password.', 'unauthenticated');
    const rows = await sql`SELECT password_hash FROM users WHERE id = ${user.id} LIMIT 1`;
    const passwordHash = rows[0]?.password_hash || null;
    if (!passwordHash) {
      return sendError(
        res, 400,
        'This account signs in with Google or GitHub, so it has no CodeForge password to change.',
        'oauth_only_account',
      );
    }
    const current = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const next = typeof body.newPassword === 'string' ? body.newPassword : '';
    if (!(await verifyPassword(current, passwordHash))) {
      return sendError(res, 403, 'Your current password is incorrect.', 'invalid_password');
    }
    if (next.length < 8 || next.length > 128) {
      return sendError(res, 400, 'New password must be between 8 and 128 characters.', 'invalid_password');
    }
    const nextHash = await hashPassword(next);
    await sql`UPDATE users SET password_hash = ${nextHash} WHERE id = ${user.id}`;
    return sendJson(res, 200, { ok: true, message: 'Password changed.' });
  } catch (err) {
    return serverError(res, err, 'POST /api/auth/password');
  }
}
