// OAuth sign-in with Google and GitHub.
//
// Ready to activate through environment variables only:
//   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
//   GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET
//   OAUTH_REDIRECT_BASE (optional, for example https://example.com)
//
// When a provider is not configured its start endpoint returns an honest
// 503 and the frontend hides its button (see GET /api/auth/providers).
// No secrets or provider tokens are logged or sent to the client.
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { createSession, publicUser, parseCookies } from './auth.js';

export const PROVIDERS = {
  google: {
    idEnv: 'GOOGLE_CLIENT_ID',
    secretEnv: 'GOOGLE_CLIENT_SECRET',
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'openid email profile',
    pkce: true,
  },
  github: {
    idEnv: 'GITHUB_CLIENT_ID',
    secretEnv: 'GITHUB_CLIENT_SECRET',
    authorizeUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    scope: 'read:user user:email',
    pkce: false,
  },
};

export function providerConfig(name) {
  const p = PROVIDERS[name];
  if (!p) return null;
  const clientId = process.env[p.idEnv] || '';
  const clientSecret = process.env[p.secretEnv] || '';
  return { ...p, name, clientId, clientSecret, configured: Boolean(clientId && clientSecret) };
}

export function providersStatus() {
  return {
    google: providerConfig('google').configured,
    github: providerConfig('github').configured,
  };
}

/** Public origin of this deployment, for building redirect URIs. */
export function requestOrigin(req) {
  const base = (process.env.OAUTH_REDIRECT_BASE || '').trim().replace(/\/+$/, '');
  if (base) return base;
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
  const proto = req.headers?.['x-forwarded-proto'] || 'https';
  return host ? `${proto}://${host}` : '';
}

export function redirectUri(req, provider) {
  return `${requestOrigin(req)}/api/auth/${provider}/callback`;
}

const STATE_COOKIE = 'codeforge_oauth_state';
const VERIFIER_COOKIE = 'codeforge_oauth_verifier';

function cookie(name, value, maxAge) {
  return `${name}=${value}; Path=/api/auth; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function base64url(buf) {
  return buf.toString('base64url');
}

/**
 * Builds the provider authorize URL and sets the state (and PKCE verifier)
 * cookies. Returns the URL, or null when the provider is not configured.
 */
export function beginOAuth(req, res, provider) {
  const cfg = providerConfig(provider);
  if (!cfg || !cfg.configured) return null;
  const state = base64url(randomBytes(24));
  const params = new URLSearchParams({
    client_id: cfg.clientId,
    redirect_uri: redirectUri(req, provider),
    response_type: 'code',
    scope: cfg.scope,
    state,
  });
  const cookies = [cookie(STATE_COOKIE, state, 600)];
  if (cfg.pkce) {
    const verifier = base64url(randomBytes(32));
    const challenge = base64url(createHash('sha256').update(verifier).digest());
    params.set('code_challenge', challenge);
    params.set('code_challenge_method', 'S256');
    params.set('access_type', 'online');
    params.set('prompt', 'select_account');
    cookies.push(cookie(VERIFIER_COOKIE, verifier, 600));
  }
  res.setHeader('Set-Cookie', cookies);
  return `${cfg.authorizeUrl}?${params.toString()}`;
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a || ''));
  const bb = Buffer.from(String(b || ''));
  return ba.length === bb.length && ba.length > 0 && timingSafeEqual(ba, bb);
}

/** Validates the state query param against the cookie. Clears both cookies. */
export function consumeState(req, res, state) {
  const cookies = parseCookies(req);
  res.setHeader('Set-Cookie', [cookie(STATE_COOKIE, '', 0), cookie(VERIFIER_COOKIE, '', 0)]);
  return {
    ok: safeEqual(state, cookies[STATE_COOKIE]),
    verifier: cookies[VERIFIER_COOKIE] || '',
  };
}

async function fetchJson(url, options) {
  const r = await fetch(url, options);
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!r.ok) {
    const err = new Error(`Provider request failed (${r.status}).`);
    err.status = r.status;
    throw err;
  }
  return data;
}

/** Exchanges the authorization code for an access token. Never logged. */
export async function exchangeCode(req, provider, code, verifier) {
  const cfg = providerConfig(provider);
  const body = new URLSearchParams({
    client_id: cfg.clientId,
    client_secret: cfg.clientSecret,
    code,
    redirect_uri: redirectUri(req, provider),
    grant_type: 'authorization_code',
  });
  if (cfg.pkce && verifier) body.set('code_verifier', verifier);
  const data = await fetchJson(cfg.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: body.toString(),
  });
  if (!data || !data.access_token) throw new Error('Provider did not return an access token.');
  return data.access_token;
}

/**
 * Fetches the provider profile. Returns { providerUserId, email, name }
 * with a verified email only, or throws with a user-safe message.
 */
export async function fetchProfile(provider, accessToken) {
  const auth = { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' };
  if (provider === 'google') {
    const me = await fetchJson('https://openidconnect.googleapis.com/v1/userinfo', { headers: auth });
    if (!me || !me.sub) throw new Error('Google did not return a profile.');
    if (!me.email || me.email_verified !== true) {
      throw new Error('Your Google account email is not verified, so we cannot sign you in with it. Verify it with Google or use email sign up.');
    }
    return { providerUserId: String(me.sub), email: String(me.email).toLowerCase(), name: me.name || '' };
  }
  if (provider === 'github') {
    const headers = { ...auth, 'User-Agent': 'CodeForge' };
    const me = await fetchJson('https://api.github.com/user', { headers });
    if (!me || !me.id) throw new Error('GitHub did not return a profile.');
    const emails = await fetchJson('https://api.github.com/user/emails', { headers });
    const primary = Array.isArray(emails)
      ? emails.find((e) => e.primary && e.verified) || emails.find((e) => e.verified)
      : null;
    if (!primary || !primary.email) {
      throw new Error('Your GitHub account has no verified email address, so we cannot sign you in with it. Add and verify an email on GitHub or use email sign up.');
    }
    return {
      providerUserId: String(me.id),
      email: String(primary.email).toLowerCase(),
      name: me.name || me.login || '',
    };
  }
  throw new Error('Unknown provider.');
}

/**
 * Creates or links the local user for a verified provider profile, then
 * creates a session. Linking rule: a known identity wins, otherwise an
 * existing account with the same verified email is linked, otherwise a
 * new passwordless account is created.
 */
export async function signInWithProfile(sql, res, provider, profile) {
  const byIdentity = await sql`
    SELECT u.id, u.email, u.name, u.plan, u.created_at
    FROM identities i JOIN users u ON u.id = i.user_id
    WHERE i.provider = ${provider} AND i.provider_user_id = ${profile.providerUserId}
    LIMIT 1
  `;
  let user = byIdentity[0] || null;

  if (!user) {
    const byEmail = await sql`
      SELECT id, email, name, plan, created_at FROM users WHERE email = ${profile.email} LIMIT 1
    `;
    user = byEmail[0] || null;
    if (!user) {
      const name = (profile.name || profile.email.split('@')[0]).slice(0, 80);
      const inserted = await sql`
        INSERT INTO users (email, name, password_hash, plan)
        VALUES (${profile.email}, ${name}, NULL, 'free')
        RETURNING id, email, name, plan, created_at
      `;
      user = inserted[0];
    }
    await sql`
      INSERT INTO identities (user_id, provider, provider_user_id)
      VALUES (${user.id}, ${provider}, ${profile.providerUserId})
      ON CONFLICT (provider, provider_user_id) DO NOTHING
    `;
  }

  await createSession(sql, res, user.id);
  return publicUser(user);
}

/** Redirects back to the site with an honest, human readable outcome. */
export function redirectHome(res, params) {
  const qs = new URLSearchParams(params).toString();
  res.statusCode = 302;
  res.setHeader('Location', `/${qs ? `?${qs}` : ''}`);
  res.end();
}
