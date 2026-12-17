# CodeForge

Learn coding by building. CodeForge is a public, interactive learning platform with real lessons, real saved progress, and real data. No invented stats, no fake testimonials, no simulated accounts.

Live site: https://test-three-woad-19.vercel.app

## What works today

- **36 real lessons across 9 tracks.** Every lesson has a clear explanation, key points, a code example, a hands-on exercise, and a quiz. You must answer the quiz correctly before marking a lesson complete.
- **Guest learning.** Anyone can read every lesson, use the playground, and try exercises without an account.
- **Real accounts.** Email sign up and sign in with scrypt-hashed passwords and httpOnly session cookies. Change password and delete account (with cascade) are in the account dialog.
- **Continue Learning.** Signed-in learners see overall progress, per-track progress, their next lesson, and a recommended next track. Lesson search covers all tracks.
- **Saved progress.** Enrollments, completed lessons, community room membership, plan interest, and certificates are stored in Neon Postgres through Vercel serverless functions.
- **Certificates.** Issued only after completing all 4 lessons in a track. Anyone can verify a certificate code on the site.
- **Real numbers.** The stats bar and community member counts come from `GET /api/stats`, which counts actual database rows.
- **Playground.** Edit HTML, CSS, and JavaScript presets with a live sandboxed preview, or use the JavaScript Console tab to run code and see real console output. Lesson exercises load into the playground as starter code.
- **Code Mentor.** Plain-language explanations plus a static checker that inspects pasted JavaScript for common issues (var, loose equality, TODOs, unbalanced brackets, and more). It is not marketed as AI.
- **Hero editor.** The JavaScript example really executes in a sandboxed iframe. Python and React tabs are labelled previews with explained output, never fake test results.
- **Pricing.** Everything is free during launch. Pro and Teams are future plans; choosing one only records interest. No payment is taken.
- **Accessible and responsive.** Skip link, labelled controls, keyboard support, focus trap in dialogs, reduced-motion support, and layouts from small phones to desktop.

## Google and GitHub sign-in (ready, activate later)

OAuth code is complete but dormant until credentials are added. Buttons only appear when a provider is configured (`GET /api/auth/providers`), so there are never dead buttons. Email sign up works regardless.

Redirect URIs to register:

- Google: `https://test-three-woad-19.vercel.app/api/auth/google/callback`
- GitHub: `https://test-three-woad-19.vercel.app/api/auth/github/callback`

### Google setup

1. Go to Google Cloud Console, create or select a project.
2. APIs and Services, then OAuth consent screen: choose External, add the app name CodeForge, your support email, and save.
3. APIs and Services, then Credentials, then Create Credentials, then OAuth client ID.
4. Application type: Web application. Name: CodeForge.
5. Under Authorized redirect URIs, add the Google redirect URI above. Save.
6. Copy the Client ID and Client secret.
7. In Vercel, open the project, then Settings, then Environment Variables. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Production (and Preview if wanted). Redeploy.

### GitHub setup

1. Go to GitHub, then Settings, then Developer settings, then OAuth Apps, then New OAuth App.
2. Application name: CodeForge. Homepage URL: `https://test-three-woad-19.vercel.app`
3. Authorization callback URL: the GitHub redirect URI above. Register the application.
4. Copy the Client ID, then Generate a new client secret and copy it.
5. In Vercel, open the project, then Settings, then Environment Variables. Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` for Production (and Preview if wanted). Redeploy.

Optional: set `OAUTH_REDIRECT_BASE` (for example `https://your-domain.example`) if the site moves to a custom domain, and register the matching redirect URIs with each provider.

Security notes: state parameter with an httpOnly cookie, PKCE (S256) for Google, verified email required from both providers, account linking by verified email, identities stored in the `identities` table, and the same session cookie as password login. Secrets and provider tokens are never logged or sent to the client.

## Architecture

- `index.html`: the whole frontend in one file (inline CSS and JavaScript, no build step).
- `logo.svg`: the CodeForge logo mark, also used as favicon and social preview image.
- `lib/curriculum.js`: single source of truth for tracks and all 36 lessons. The API imports it for certificate gating and progress validation. After editing lessons, run `node scripts/sync-curriculum.mjs` to refresh the copy embedded in `index.html`.
- `api/index.js`: the single Vercel serverless function for the whole API (plain JavaScript, ES modules). `vercel.json` rewrites every `/api/:path*` request to it with the original sub-path in a `__route` query parameter, and it dispatches to the handler implementations in `lib/handlers/`. One function keeps the deployment inside the Vercel Hobby plan limit of 12 Serverless Functions, while every external URL stays the same.
- `lib/db.js`: Neon Postgres access through `@neondatabase/serverless`, with lazy table creation and migrations.
- `lib/auth.js`: password hashing, sessions.
- `lib/oauth.js` and `lib/oauth-handler.js`: Google and GitHub OAuth.
- `lib/http.js`: shared request and response helpers.

Tables created automatically on first use: `users`, `sessions`, `identities`, `progress`, `enrollments`, `newsletter`, `community_members`, and `certificates`. Deleting a user cascades to all of their rows.

## Environment variables

Set these in the Vercel project settings. Never commit real values.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes, for saving | Neon Postgres connection string, added automatically by Vercel Storage. `POSTGRES_URL` is accepted as a fallback. |
| `GOOGLE_CLIENT_ID` | Later | Enables Continue with Google when paired with the secret. |
| `GOOGLE_CLIENT_SECRET` | Later | Google OAuth client secret. |
| `GITHUB_CLIENT_ID` | Later | Enables Continue with GitHub when paired with the secret. |
| `GITHUB_CLIENT_SECRET` | Later | GitHub OAuth client secret. |
| `OAUTH_REDIRECT_BASE` | No | Public origin for OAuth redirect URIs on a custom domain. |

Without a database, the site still loads and guests can learn. Saving endpoints return `503` with a clear message, and the UI says honestly that nothing was saved.

## API

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | No | Returns `{ ok, db, configured }` without leaking secrets. |
| `GET /api/stats` | No | Real counts: learners, enrollments, lessons completed, certificates, newsletter subscribers, room members, plus track and lesson totals. |
| `POST /api/auth/signup` | No | Create account with `{ name, email, password }`. Sets the session cookie. |
| `POST /api/auth/login` | No | Sign in with `{ email, password }`. Sets the session cookie. |
| `POST /api/auth/logout` | Cookie | Delete the session and clear the cookie. |
| `GET /api/auth/me` | Cookie | Return `{ user }`, or `{ user: null }` when signed out. |
| `DELETE /api/auth/me` | Yes | Delete account. Password accounts send `{ password }`, OAuth-only accounts send `{ confirm: "DELETE" }`. Cascades all user data. |
| `POST /api/auth/password` | Yes | Change password with `{ currentPassword, newPassword }`. OAuth-only accounts get an honest error. |
| `GET /api/auth/providers` | No | Returns `{ google, github }` booleans based on env configuration. |
| `GET /api/auth/google` | No | Redirect to Google OAuth (PKCE), or honest 503 when unconfigured. |
| `GET /api/auth/google/callback` | No | Verify state, exchange code, create or link user, set session, redirect home. |
| `GET /api/auth/github` | No | Redirect to GitHub OAuth, or honest 503 when unconfigured. |
| `GET /api/auth/github/callback` | No | Verify state, exchange code, require verified email, create or link user, set session, redirect home. |
| `POST /api/newsletter` | No | Subscribe `{ email }`. Idempotent. |
| `GET /api/progress` | Yes | List completed lessons and enrollments. |
| `POST /api/progress` | Yes | Set `{ trackId, lessonId, completed }`. Lesson must exist in the curriculum. |
| `POST /api/enroll` | Yes | Enroll in `{ trackId }`. Idempotent. |
| `GET /api/community` | Yes | List rooms the user has joined. |
| `POST /api/community` | Yes | Join or leave with `{ room, join }`. |
| `GET /api/certificates` | Yes | List your claimed certificates so the UI can show claimed state. |
| `POST /api/certificates` | Yes | Issue a certificate for `{ trackId }` only when all lessons in the track are complete. |
| `GET /api/certificates/verify?code=...` | No | Public verification: validity, holder name, track, issue date. |
| `POST /api/plan` | Yes | Record plan interest `{ plan }`. Everything is free during launch, no payment is taken. |

## Local development

```bash
npm install
npx vercel dev
```

Create a local `.env` file (gitignored) with `DATABASE_URL` if you want saving to work locally. See `.env.example`.

Syntax-check the server code with `npm run check`. After editing lessons in `lib/curriculum.js`, run `node scripts/sync-curriculum.mjs`.

## Deployment

Pushing to `main` deploys through Vercel. Vercel serves `index.html` and `logo.svg` as static files and `api/index.js` as the single serverless function behind all `/api/*` routes (see the rewrite in `vercel.json`). No build command is needed.
