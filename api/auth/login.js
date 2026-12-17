import { verifyPassword, dummyHash, createSession, publicUser } from '../../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  normalizeEmail, isValidEmail, serverError,
} from '../../lib/http.js';

// POST /api/auth/login { email, password } -> 200 { user } + session cookie
// Unknown email and wrong password return the identical 401 (no enumeration).
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');

  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (!isValidEmail(email) || !password) {
    return sendError(res, 400, 'Enter your email and password.', 'invalid_credentials_format');
  }

  const sql = await requireDb(res);
  if (!sql) return;

  try {
    const rows = await sql`
      SELECT id, email, name, plan, created_at, password_hash
      FROM users WHERE email = ${email} LIMIT 1
    `;
    const user = rows[0];
    // OAuth-only accounts have no password hash; check the dummy hash so
    // timing and the error message stay identical for every failure.
    const hashToCheck = (user && user.password_hash) || await dummyHash();
    const ok = await verifyPassword(password, hashToCheck);
    if (!user || !ok) {
      return sendError(res, 401, 'Invalid email or password.', 'invalid_credentials');
    }
    await createSession(sql, res, user.id);
    return sendJson(res, 200, { user: publicUser(user) });
  } catch (err) {
    return serverError(res, err, 'POST /api/auth/login');
  }
}
