// Single serverless function for the whole API.
//
// The Vercel Hobby plan allows at most 12 Serverless Functions per
// deployment, so every route lives behind this one function instead of
// one file per route. vercel.json rewrites /api/:path* to this file with
// the original sub-path in the __route query parameter, and this router
// dispatches to the handler implementations in lib/handlers/.
//
// External URLs, methods, status codes, JSON shapes, cookies, and
// redirects are unchanged from the previous one-file-per-route layout.
import health from '../lib/handlers/health.js';
import stats from '../lib/handlers/stats.js';
import newsletter from '../lib/handlers/newsletter.js';
import progress from '../lib/handlers/progress.js';
import enroll from '../lib/handlers/enroll.js';
import community from '../lib/handlers/community.js';
import plan from '../lib/handlers/plan.js';
import certificates from '../lib/handlers/certificates.js';
import certificatesVerify from '../lib/handlers/certificates-verify.js';
import authSignup from '../lib/handlers/auth-signup.js';
import authLogin from '../lib/handlers/auth-login.js';
import authLogout from '../lib/handlers/auth-logout.js';
import authMe from '../lib/handlers/auth-me.js';
import authPassword from '../lib/handlers/auth-password.js';
import authProviders from '../lib/handlers/auth-providers.js';
import { startHandler, callbackHandler } from '../lib/oauth-handler.js';
import { sendError, methodNotAllowed } from '../lib/http.js';

// Route table: sub-path after /api/ -> handler plus allowed methods.
// The method list mirrors each handler's own check so wrong methods get
// the same 405 response (with Allow header) as before.
const ROUTES = new Map([
  ['health', { handler: health, methods: ['GET'] }],
  ['stats', { handler: stats, methods: ['GET'] }],
  ['newsletter', { handler: newsletter, methods: ['POST'] }],
  ['progress', { handler: progress, methods: ['GET', 'POST'] }],
  ['enroll', { handler: enroll, methods: ['POST'] }],
  ['community', { handler: community, methods: ['GET', 'POST'] }],
  ['plan', { handler: plan, methods: ['POST'] }],
  ['certificates', { handler: certificates, methods: ['GET', 'POST'] }],
  ['certificates/verify', { handler: certificatesVerify, methods: ['GET'] }],
  ['auth/signup', { handler: authSignup, methods: ['POST'] }],
  ['auth/login', { handler: authLogin, methods: ['POST'] }],
  ['auth/logout', { handler: authLogout, methods: ['POST'] }],
  ['auth/me', { handler: authMe, methods: ['GET', 'DELETE'] }],
  ['auth/password', { handler: authPassword, methods: ['POST'] }],
  ['auth/providers', { handler: authProviders, methods: ['GET'] }],
  ['auth/google', { handler: startHandler('google'), methods: ['GET'] }],
  ['auth/google/callback', { handler: callbackHandler('google'), methods: ['GET'] }],
  ['auth/github', { handler: startHandler('github'), methods: ['GET'] }],
  ['auth/github/callback', { handler: callbackHandler('github'), methods: ['GET'] }],
]);

function normalizeRoute(raw) {
  if (Array.isArray(raw)) raw = raw.join('/');
  if (typeof raw !== 'string') return '';
  let route = raw.trim();
  try {
    route = decodeURIComponent(route);
  } catch {
    // Keep the raw value; it simply will not match a known route.
  }
  return route.replace(/^\/+/, '').replace(/\/+$/, '');
}

/**
 * Work out which route was requested and restore req.query / req.url to
 * the original external request, so handlers that read query parameters
 * (certificate verify, OAuth callbacks) behave exactly as they did when
 * each route was its own function file.
 */
function resolveRoute(req) {
  const url = new URL(req.url || '/', 'http://localhost');
  const query = {};
  for (const [key, value] of url.searchParams) query[key] = value;
  // Vercel also exposes parsed query parameters on req.query, including
  // the original parameters merged with the rewrite destination.
  if (req.query && typeof req.query === 'object') {
    for (const [key, value] of Object.entries(req.query)) query[key] = value;
  }

  let route = normalizeRoute(query.__route);
  if (!route && url.pathname.startsWith('/api/')) {
    // Direct invocation without the rewrite (local tests, or a request
    // that reached this file with its original path intact).
    const fromPath = normalizeRoute(url.pathname.slice('/api/'.length));
    if (fromPath !== 'index' && fromPath !== 'index.js') route = fromPath;
  }

  delete query.__route;
  req.query = query;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) value.forEach((v) => params.append(key, v));
    else if (value != null) params.set(key, value);
  }
  const qs = params.toString();
  req.url = `/api/${route}${qs ? `?${qs}` : ''}`;
  return route;
}

export default async function handler(req, res) {
  const route = resolveRoute(req);
  const entry = ROUTES.get(route);
  if (!entry) {
    return sendError(res, 404, 'That API route does not exist.', 'not_found');
  }
  if (!entry.methods.includes(req.method)) {
    return methodNotAllowed(res, entry.methods);
  }
  return entry.handler(req, res);
}
