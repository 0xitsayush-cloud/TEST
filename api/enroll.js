import { getSessionUser } from '../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  TRACK_IDS, serverError,
} from '../lib/http.js';

// POST /api/enroll { trackId } -> 200 { ok, enrollments } (auth, idempotent)
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
  if (!TRACK_IDS.has(body.trackId)) {
    return sendError(res, 400, 'Unknown track.', 'invalid_track');
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to enroll in a track.', 'unauthenticated');
    const inserted = await sql`
      INSERT INTO enrollments (user_id, track_id)
      VALUES (${user.id}, ${body.trackId})
      ON CONFLICT (user_id, track_id) DO NOTHING
      RETURNING track_id
    `;
    const rows = await sql`
      SELECT track_id FROM enrollments WHERE user_id = ${user.id} ORDER BY created_at ASC
    `;
    return sendJson(res, 200, {
      ok: true,
      alreadyEnrolled: inserted.length === 0,
      enrollments: rows.map((r) => r.track_id),
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/enroll');
  }
}
