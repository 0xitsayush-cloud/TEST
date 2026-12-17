import { randomBytes } from 'node:crypto';
import { getSessionUser } from '../auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  TRACK_IDS, serverError,
} from '../http.js';
import { lessonIds } from '../curriculum.js';

function newCertificateCode() {
  // e.g. CF-2026-9F3A-7C21, readable, unguessable enough for a public lookup.
  const hex = randomBytes(4).toString('hex').toUpperCase();
  return `CF-${new Date().getUTCFullYear()}-${hex.slice(0, 4)}-${hex.slice(4)}`;
}

function shape(row) {
  return {
    code: row.code,
    trackId: row.track_id,
    issuedAt: row.issued_at ? new Date(row.issued_at).toISOString() : null,
  };
}

// GET /api/certificates -> { ok, certificates: [...] } (auth, own certificates)
// POST /api/certificates { trackId } -> { ok, certificate, alreadyIssued } (auth)
// Issued only when the user has completed EVERY lesson in that track,
// checked against the shared curriculum in lib/curriculum.js.
// Idempotent per user+track: re-asking returns the existing certificate.
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const sql = await requireDb(res);
    if (!sql) return;
    try {
      const user = await getSessionUser(sql, req);
      if (!user) return sendError(res, 401, 'Sign in to see your certificates.', 'unauthenticated');
      const rows = await sql`
        SELECT code, track_id, issued_at FROM certificates
        WHERE user_id = ${user.id}
        ORDER BY issued_at ASC
      `;
      return sendJson(res, 200, { ok: true, certificates: rows.map(shape) });
    } catch (err) {
      return serverError(res, err, 'GET /api/certificates');
    }
  }
  if (req.method !== 'POST') return methodNotAllowed(res, ['GET', 'POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
  if (!TRACK_IDS.has(body.trackId)) {
    return sendError(res, 400, 'Unknown track.', 'invalid_track');
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to claim a certificate.', 'unauthenticated');

    const existing = await sql`
      SELECT code, track_id, issued_at FROM certificates
      WHERE user_id = ${user.id} AND track_id = ${body.trackId} LIMIT 1
    `;
    if (existing[0]) {
      return sendJson(res, 200, { ok: true, alreadyIssued: true, certificate: shape(existing[0]) });
    }

    const progressRows = await sql`
      SELECT lesson_id FROM progress
      WHERE user_id = ${user.id} AND track_id = ${body.trackId}
    `;
    const done = new Set(progressRows.map((r) => r.lesson_id));
    const required = lessonIds(body.trackId);
    const completed = required.filter((id) => done.has(id)).length;
    if (completed < required.length) {
      return sendError(
        res, 403,
        `Complete all ${required.length} lessons in this track to claim its certificate. You have completed ${completed} of ${required.length}.`,
        'track_incomplete',
      );
    }

    // Retry a couple of times in the unlikely event of a code collision.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const rows = await sql`
          INSERT INTO certificates (code, user_id, track_id)
          VALUES (${newCertificateCode()}, ${user.id}, ${body.trackId})
          RETURNING code, track_id, issued_at
        `;
        return sendJson(res, 201, { ok: true, alreadyIssued: false, certificate: shape(rows[0]) });
      } catch (err) {
        if (err?.code !== '23505' || attempt === 2) throw err;
      }
    }
    return sendError(res, 500, 'Could not issue the certificate. Please try again.', 'internal_error');
  } catch (err) {
    return serverError(res, err, 'POST /api/certificates');
  }
}
