import { requireDb, sendJson, methodNotAllowed, serverError } from '../lib/http.js';
import { TRACKS, TOTAL_LESSONS } from '../lib/curriculum.js';

// GET /api/stats -> real counts from the database plus real curriculum size.
// No invented numbers: every count is a COUNT over actual rows.
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const rows = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM users) AS learners,
        (SELECT COUNT(*)::int FROM enrollments) AS enrollments,
        (SELECT COUNT(*)::int FROM progress) AS lessons_completed,
        (SELECT COUNT(*)::int FROM certificates) AS certificates_issued,
        (SELECT COUNT(*)::int FROM newsletter) AS newsletter_subscribers
    `;
    const roomRows = await sql`
      SELECT room, COUNT(*)::int AS members
      FROM community_members GROUP BY room
    `;
    const rooms = {};
    for (const r of roomRows) rooms[r.room] = Number(r.members);
    const row = rows[0] || {};
    return sendJson(res, 200, {
      learners: Number(row.learners || 0),
      enrollments: Number(row.enrollments || 0),
      lessonsCompleted: Number(row.lessons_completed || 0),
      certificatesIssued: Number(row.certificates_issued || 0),
      newsletterSubscribers: Number(row.newsletter_subscribers || 0),
      tracks: TRACKS.length,
      lessons: TOTAL_LESSONS,
      rooms,
    });
  } catch (err) {
    return serverError(res, err, 'GET /api/stats');
  }
}
