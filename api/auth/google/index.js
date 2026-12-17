import { startHandler } from '../../../lib/oauth-handler.js';

// GET /api/auth/google -> redirect to Google (openid email profile, PKCE)
export default startHandler('google');
