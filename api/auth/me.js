import { getSessionUser } from '../../lib/auth.js';
import { requireDb, sendJson, methodNotAllowed, serverError } from '../../lib/http.js';

// GET /api/auth/me -> 200 { user } or 200 { user: null } when signed out.
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    return sendJson(res, 200, { user });
  } catch (err) {
    return serverError(res, err, 'GET /api/auth/me');
  }
}
