import { getSessionUser, publicUser } from '../lib/auth.js';
import {
  readBody, requireDb, sendJson, sendError, methodNotAllowed,
  PLANS, serverError,
} from '../lib/http.js';

// POST /api/plan { plan } -> 200 { ok, user, checkoutConnected: false } (auth)
//
// Records the plan the user chose. There is deliberately NO payment here:
// checkout is not connected yet, so choosing Pro/Teams saves the selection
// but takes no money and must be presented that way in the UI.
export default async function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  const body = await readBody(req);
  if (!body) return sendError(res, 400, 'Request body must be valid JSON.', 'invalid_json');
  if (!PLANS.has(body.plan)) {
    return sendError(res, 400, 'Unknown plan.', 'invalid_plan');
  }
  const sql = await requireDb(res);
  if (!sql) return;
  try {
    const user = await getSessionUser(sql, req);
    if (!user) return sendError(res, 401, 'Sign in to choose a plan.', 'unauthenticated');
    const rows = await sql`
      UPDATE users SET plan = ${body.plan} WHERE id = ${user.id}
      RETURNING id, email, name, plan, created_at
    `;
    return sendJson(res, 200, {
      ok: true,
      user: publicUser(rows[0]),
      checkoutConnected: false,
      message: body.plan === 'free'
        ? 'Free plan saved. Everything is free during launch.'
        : 'Interest saved. Everything is free during launch and no payment was taken. We will email you before any paid plan starts.',
    });
  } catch (err) {
    return serverError(res, err, 'POST /api/plan');
  }
}
