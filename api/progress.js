import { getSessionUser } from '../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  TRACK_IDS, serverError,
} from '../lib/http.js';
import { isLesson } from '../lib/curriculum.js';

const LESSON_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/i;

async function loadProgress(sql, userId) {
  const rows = await sql`
    SELECT track_id, lesson_id, completed_at
    FROM progress WHERE user_id = ${userId}
    ORDER BY completed_at ASC
  `;
  return rows.map((r) => ({
    trackId: r.track_id,
    lessonId: r.lesson_id,
    completedAt: r.completed_at ? new Date(r.completed_at).toISOString() : null,
  }));
}

async function loadEnrollments(sql, userId) {
  const rows = await sql`
    SELECT track_id FROM enrollments WHERE user_id = ${userId} ORDER BY created_at ASC
  `;
  return rows.map((r) => r.track_id);
}

// GET  /api/progress -> { progress: [...], enrollments: [...] }   (auth)
// POST /api/progress { trackId, lessonId, completed } -> same shape (auth)
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return methodNotAllowed(res, ['GET', 'POST']);
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to save and view your progress.', 'unauthenticated');

    if (req.method === 'POST') {
      const body = await readBody(req);
      if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
      const { trackId, lessonId, completed } = body;
      if (!TRACK_IDS.has(trackId)) {
        return sendError(res, 400, 'Unknown track.', 'invalid_track');
      }
      if (typeof lessonId !== 'string' || !LESSON_ID_RE.test(lessonId) || !isLesson(trackId, lessonId)) {
        return sendError(res, 400, 'That lesson does not exist in this track.', 'invalid_lesson');
      }
      if (typeof completed !== 'boolean') {
        return sendError(res, 400, 'completed must be true or false.', 'invalid_completed');
      }
      if (completed) {
        await sql`
          INSERT INTO progress (user_id, track_id, lesson_id)
          VALUES (${user.id}, ${trackId}, ${lessonId})
          ON CONFLICT (user_id, track_id, lesson_id) DO NOTHING
        `;
        // Completing a lesson implies enrollment in that track.
        await sql`
          INSERT INTO enrollments (user_id, track_id)
          VALUES (${user.id}, ${trackId})
          ON CONFLICT (user_id, track_id) DO NOTHING
        `;
      } else {
        await sql`
          DELETE FROM progress
          WHERE user_id = ${user.id} AND track_id = ${trackId} AND lesson_id = ${lessonId}
        `;
      }
    }

    const [progress, enrollments] = await Promise.all([
      loadProgress(sql, user.id),
      loadEnrollments(sql, user.id),
    ]);
    return sendJson(res, 200, { progress, enrollments });
  } catch (err) {
    return serverError(res, err, `${req.method} /api/progress`);
  }
}
