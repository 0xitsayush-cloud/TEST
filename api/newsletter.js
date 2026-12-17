import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  normalizeEmail, isValidEmail, serverError,
} from '../lib/http.js';

// POST /api/newsletter { email } -> 200 { ok, subscribed, alreadySubscribed }
// Idempotent: subscribing twice with the same email succeeds both times.
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) {
    return sendError(res, 400, 'Enter a valid email address.', 'invalid_email');
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const existing = await sql`SELECT email FROM newsletter WHERE email = ${email} LIMIT 1`;
    const rows = existing.length ? [] : await sql`
      INSERT INTO newsletter (email) VALUES (${email})
      ON CONFLICT (email) DO NOTHING
      RETURNING email
    `;
    return sendJson(res, 200, {
      ok: true,
      subscribed: true,
      alreadySubscribed: rows.length === 0,
      email,
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/newsletter');
  }
}
