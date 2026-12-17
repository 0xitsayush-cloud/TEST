import { hashPassword, createSession, publicUser } from '../../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  normalizeEmail, isValidEmail, serverError,
} from '../../lib/http.js';

// POST /api/auth/signup { name, email, password } -> 201 { user } + session cookie
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || name.length > 80) {
    return sendError(res, 400, 'Enter your name (up to 80 characters).', 'invalid_name');
  }
  if (!isValidEmail(email)) {
    return sendError(res, 400, 'Enter a valid email address.', 'invalid_email');
  }
  if (password.length < 8 || password.length > 128) {
    return sendError(res, 400, 'Password must be between 8 and 128 characters.', 'invalid_password');
  }

  const sql = await requireDb(res);
  if (!sql) return;

  try {
    const passwordHash = await hashPassword(password);
    let rows;
    try {
      rows = await sql`
        INSERT INTO users (email, name, password_hash, plan)
        VALUES (${email}, ${name}, ${passwordHash}, 'free')
        RETURNING id, email, name, plan, created_at
      `;
    } catch (err) {
      if (err?.code === '23505') {
        return sendError(res, 409, 'An account with this email already exists. Try signing in instead.', 'email_taken');
      }
      throw err;
    }
    const user = rows[0];
    await createSession(sql, res, user.id);
    return sendJson(res, 201, { user: publicUser(user) });
  } catch (err) {
    return serverError(res, err, 'POST /api/auth/signup');
  }
}
