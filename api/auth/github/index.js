import { startHandler } from '../../../lib/oauth-handler.js';

// GET /api/auth/github -> redirect to GitHub (read:user user:email)
export default startHandler('github');
