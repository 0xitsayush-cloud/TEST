// Shared start and callback handlers for Google and GitHub OAuth.
import { requireDb, sendError, methodNotAllowed } from './http.js';
import {
  providerConfig, beginOAuth, consumeState, exchangeCode, fetchProfile,
  signInWithProfile, redirectHome,
} from './oauth.js';

export function startHandler(provider) {
  return async function handler(req, res) {
    if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
    const cfg = providerConfig(provider);
    if (!cfg.configured) {
      return sendError(
        res, 503,
        `${provider === 'google' ? 'Google' : 'GitHub'} sign-in is not configured yet. Use email sign up, or ask the site owner to add the OAuth environment variables.`,
        'oauth_not_configured',
      );
    }
    const url = beginOAuth(req, res, provider);
    res.statusCode = 302;
    res.setHeader('Location', url);
    res.end();
  };
}

export function callbackHandler(provider) {
  return async function handler(req, res) {
    if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
    const label = provider === 'google' ? 'Google' : 'GitHub';
    const query = req.query || {};
    // Vercel parses req.query; fall back to parsing the URL for local tests.
    let code = query.code;
    let state = query.state;
    let providerError = query.error;
    if (!code && !state && req.url) {
      const u = new URL(req.url, 'http://localhost');
      code = u.searchParams.get('code');
      state = u.searchParams.get('state');
      providerError = u.searchParams.get('error');
    }

    const { ok: stateOk, verifier } = consumeState(req, res, state || '');
    if (providerError) {
      return redirectHome(res, { auth_error: `${label} sign-in was cancelled or denied. You can try again or use email sign up.` });
    }
    if (!stateOk) {
      return redirectHome(res, { auth_error: 'That sign-in link expired or did not match. Please try signing in again.' });
    }
    if (!code) {
      return redirectHome(res, { auth_error: `${label} did not return a sign-in code. Please try again.` });
    }

    const sql = await requireDb(res);
    if (!sql) return; // 503 JSON already sent
    try {
      const accessToken = await exchangeCode(req, provider, code, verifier);
      const profile = await fetchProfile(provider, accessToken);
      await signInWithProfile(sql, res, provider, profile);
      return redirectHome(res, { signed_in: provider });
    } catch (err) {
      console.error(`${label} OAuth callback failed:`, err?.message || err);
      const friendly = /verified|no verified/.test(err?.message || '')
        ? err.message
        : `${label} sign-in could not be completed. Please try again or use email sign up.`;
      return redirectHome(res, { auth_error: friendly });
    }
  };
}
