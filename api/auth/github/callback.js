import { callbackHandler } from '../../../lib/oauth-handler.js';

// GET /api/auth/github/callback -> verify state, exchange code, sign in
export default callbackHandler('github');
