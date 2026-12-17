import { sendJson, methodNotAllowed } from '../../lib/http.js';
import { providersStatus } from '../../lib/oauth.js';

// GET /api/auth/providers -> { google: boolean, github: boolean }
// True only when that provider's client id and secret are configured,
// so the frontend never shows a dead OAuth button.
export default async function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  return sendJson(res, 200, providersStatus());
}
