import { requireDb, sendJson, sendError, methodNotAllowed, serverError } from '../../lib/http.js';

// GET /api/certificates/verify?code=CF-2026-XXXX-XXXX  (public)
// -> 200 { valid: true, code, trackId, track, issuedAt, holderName }
// -> 404 { valid: false, error } for unknown codes.
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  const rawCode = req.query?.code
    || new URL(req.url || '/', 'http://localhost').searchParams.get('code')
    || '';
  const code = String(rawCode).trim().toUpperCase();
  if (!code || code.length > 64) {
    return sendError(res, 400, 'Provide a certificate code to verify.', 'invalid_code');
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const rows = await sql`
      SELECT c.code, c.track_id, c.issued_at, u.name AS holder_name
      FROM certificates c
      JOIN users u ON u.id = c.user_id
      WHERE c.code = ${code}
      LIMIT 1
    `;
    const row = rows[0];
    if (!row) {
      return sendJson(res, 404, {
        valid: false,
        error: 'No certificate with that code was found.',
        code: 'not_found',
      });
    }
    return sendJson(res, 200, {
      valid: true,
      code: row.code,
      trackId: row.track_id,
      track: row.track_id,
      issuedAt: row.issued_at ? new Date(row.issued_at).toISOString() : null,
      holderName: row.holder_name,
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/certificates/verify');
  }
}
