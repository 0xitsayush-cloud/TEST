# CodeForge

An interactive web platform for learning coding. Master coding by building real-world systems.

Live site: https://test-three-woad-19.vercel.app

## What works

- Browse everything as a guest: courses, roadmaps, the live playground, and lesson previews need no account.
- Real accounts: sign up and sign in with name, email, and password. Passwords are hashed with scrypt and a per-user salt. Sessions use a random token in an httpOnly cookie, and only the token hash is stored.
- Saved progress: enroll in tracks and mark lessons complete. Progress is stored in Postgres and restored when you sign in again.
- Community rooms: join or leave rooms, saved to your account.
- Certificates: claim a certificate for a track after completing lessons in it. Anyone can verify the certificate code on the site.
- Newsletter: email addresses are stored in Postgres. Subscribing twice is safe.
- Plans: choosing Free, Pro, or Teams saves the plan to your account. Payment checkout is not connected yet, so no payment is taken.
- Accessible and responsive: skip link, labelled controls, keyboard support, focus trap in dialogs, reduced-motion support, and layouts that work from small phones to desktop.

## Architecture

- `index.html`: the whole frontend in one file (inline CSS and JavaScript, no build step).
- `api/`: Vercel serverless functions (plain JavaScript, ES modules).
- `lib/db.js`: Neon Postgres access through `@neondatabase/serverless`, with lazy table creation.
- `lib/auth.js`: password hashing, session creation, and session lookup.
- `lib/http.js`: shared request and response helpers plus validation lists.
- `package.json`: declares the single dependency, `@neondatabase/serverless`.

Tables created automatically on first use: `users`, `sessions`, `progress`, `enrollments`, `newsletter`, `community_members`, and `certificates`.

## Environment variables

Set these in the Vercel project settings. Never commit a real connection string.

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes, for saving | Neon Postgres connection string. Connected automatically when Neon is added through Vercel Storage. |
| `POSTGRES_URL` | No | Accepted as a fallback if `DATABASE_URL` is not set. |

Without a database, the site still loads and guests can browse. Saving endpoints return `503` with a clear message, and the UI says honestly that nothing was saved.

## API

| Method and path | Auth | Purpose |
| --- | --- | --- |
| `GET /api/health` | No | Returns `{ ok, db, configured }` without leaking secrets. |
| `POST /api/auth/signup` | No | Create account with `{ name, email, password }`. Sets the session cookie. |
| `POST /api/auth/login` | No | Sign in with `{ email, password }`. Sets the session cookie. |
| `POST /api/auth/logout` | Cookie | Delete the session and clear the cookie. |
| `GET /api/auth/me` | Cookie | Return `{ user }`, or `{ user: null }` when signed out. |
| `POST /api/newsletter` | No | Subscribe `{ email }`. Idempotent. |
| `GET /api/progress` | Yes | List completed lessons and enrollments. |
| `POST /api/progress` | Yes | Set `{ trackId, lessonId, completed }`. |
| `POST /api/enroll` | Yes | Enroll in `{ trackId }`. Idempotent. |
| `GET /api/community` | Yes | List rooms the user has joined. |
| `POST /api/community` | Yes | Join or leave with `{ room, join }`. |
| `POST /api/certificates` | Yes | Issue a certificate for `{ trackId }` if the user has progress in it. |
| `GET /api/certificates/verify?code=...` | No | Public verification. Returns validity, holder name, track, and issue date. |
| `POST /api/plan` | Yes | Save the chosen `{ plan }`. No payment is taken. |

Errors are JSON, for example `{ "error": "Invalid email or password.", "code": "invalid_credentials" }`.

## Local development

The frontend alone can be opened as a file, but the API needs Vercel's runtime:

```bash
npm install
npx vercel dev
```

Create a local `.env` file (gitignored) with `DATABASE_URL` pointing at a Neon database if you want saving to work locally. See `.env.example`.

Syntax-check the server code with:

```bash
npm run check
```

## Deployment

Pushing to `main` deploys through Vercel. Vercel serves `index.html` as a static page and each file under `api/` as a serverless function. No build command is needed.
