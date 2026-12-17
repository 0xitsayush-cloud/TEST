import { callbackHandler } from '../../../lib/oauth-handler.js';

// GET /api/auth/google/callback -> verify state, exchange code, sign in
export default callbackHandler('google');
