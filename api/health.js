import { getSql, hasDatabase, ensureSchema } from '../lib/db.js';
import { sendJson, methodNotAllowed } from '../lib/http.js';

// GET /api/health -> { ok, db, configured }
// Never leaks the connection string or any other secret.
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!hasDatabase()) {
    return sendJson(res, 200, { ok: true, db: false, configured: false });
  }
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await sql`SELECT 1 AS ok`;
    return sendJson(res, 200, { ok: true, db: true, configured: true });
  } catch (err) {
    console.error('Health check DB probe failed:', err?.message || err);
    return sendJson(res, 503, { ok: false, db: false, configured: true });
  }
}
