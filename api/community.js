import { getSessionUser } from '../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  ROOMS, serverError,
} from '../lib/http.js';

async function loadRooms(sql, userId) {
  const rows = await sql`
    SELECT room FROM community_members WHERE user_id = ${userId} ORDER BY joined_at ASC
  `;
  return rows.map((r) => r.room);
}

// GET  /api/community -> { rooms: [...] }                 (auth)
// POST /api/community { room, join } -> { ok, rooms }     (auth)
export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return methodNotAllowed(res, ['GET', 'POST']);
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to join community rooms.', 'unauthenticated');

    if (req.method === 'POST') {
      const body = await readBody(req);
      if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
      if (!ROOMS.has(body.room)) {
        return sendError(res, 400, 'Unknown community room.', 'invalid_room');
      }
      if (typeof body.join !== 'boolean') {
        return sendError(res, 400, 'join must be true or false.', 'invalid_join');
      }
      if (body.join) {
        await sql`
          INSERT INTO community_members (user_id, room)
          VALUES (${user.id}, ${body.room})
          ON CONFLICT (user_id, room) DO NOTHING
        `;
      } else {
        await sql`
          DELETE FROM community_members WHERE user_id = ${user.id} AND room = ${body.room}
        `;
      }
    }
    return sendJson(res, 200, { ok: true, rooms: await loadRooms(sql, user.id) });
  } catch (err) {
    return serverError(res, err, `${req.method} /api/community`);
  }
}
