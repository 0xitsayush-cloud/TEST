import { getSessionUser, verifyPassword, clearSessionCookie } from '../../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed, serverError,
} from '../../lib/http.js';

// GET    /api/auth/me -> 200 { user } or 200 { user: null } when signed out.
// DELETE /api/auth/me { password?, confirm } -> deletes the account and,
//   through ON DELETE CASCADE, its sessions, progress, enrollments,
//   community memberships, certificates, and OAuth identities.
//   Password accounts must confirm with their password. OAuth-only
//   accounts (no password) must send { confirm: "DELETE" }.
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'DELETE') {
    return methodNotAllowed(res, ['GET', 'DELETE']);
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (req.method === 'GET') return sendJson(res, 200, { user });

    if (!user) return sendError(res, 401, 'Sign in to delete your account.', 'unauthenticated');
    const body = await readBody(req);
    if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');

    const rows = await sql`SELECT password_hash FROM users WHERE id = ${user.id} LIMIT 1`;
    const passwordHash = rows[0]?.password_hash || null;
    if (passwordHash) {
      const ok = typeof body.password === 'string'
        && await verifyPassword(body.password, passwordHash);
      if (!ok) {
        return sendError(res, 403, 'Enter your current password to delete your account.', 'password_required');
      }
    } else if (body.confirm !== 'DELETE') {
      return sendError(
        res, 403,
        'This account signs in with Google or GitHub and has no password. Type DELETE to confirm deleting it.',
        'confirm_required',
      );
    }

    await sql`DELETE FROM users WHERE id = ${user.id}`;
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true, deleted: true });
  } catch (err) {
    return serverError(res, err, `${req.method} /api/auth/me`);
  }
}
