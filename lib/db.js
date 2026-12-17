// Database access for CodeForge.
//
// Uses Neon's serverless driver over HTTP, which suits Vercel functions
// (no connection pool to manage). The connection string comes from the
// environment only, never hard-code it here.
import { neon } from '@neondatabase/serverless';

let sqlClient = null;
let schemaPromise = null;

export function connectionString() {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
}

export function hasDatabase() {
  return Boolean(connectionString());
}

/** Returns the tagged-template SQL client, or null when no DB is configured. */
export function getSql() {
  if (sqlClient) return sqlClient;
  const url = connectionString();
  if (!url) return null;
  sqlClient = neon(url);
  return sqlClient;
}

/** Test hook: inject a mock SQL client (used by the local harness only). */
export function __setSqlForTests(client) {
  sqlClient = client;
  schemaPromise = null;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
     id BIGSERIAL PRIMARY KEY,
     email TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     password_hash TEXT,
     plan TEXT NOT NULL DEFAULT 'free',
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS sessions (
     token_hash TEXT PRIMARY KEY,
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     expires_at TIMESTAMPTZ NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS progress (
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     track_id TEXT NOT NULL,
     lesson_id TEXT NOT NULL,
     completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     PRIMARY KEY (user_id, track_id, lesson_id)
   )`,
  `CREATE TABLE IF NOT EXISTS enrollments (
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     track_id TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     PRIMARY KEY (user_id, track_id)
   )`,
  `CREATE TABLE IF NOT EXISTS newsletter (
     email TEXT PRIMARY KEY,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   )`,
  `CREATE TABLE IF NOT EXISTS community_members (
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     room TEXT NOT NULL,
     joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     PRIMARY KEY (user_id, room)
   )`,
  // OAuth identities: one row per linked Google/GitHub account.
  `CREATE TABLE IF NOT EXISTS identities (
     id BIGSERIAL PRIMARY KEY,
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     provider TEXT NOT NULL,
     provider_user_id TEXT NOT NULL,
     created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     UNIQUE (provider, provider_user_id),
     UNIQUE (user_id, provider)
   )`,
  // Migration for databases created in phase 1: OAuth users have no
  // password, so the column must allow NULL. Safe to run repeatedly.
  `ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL`,
  `CREATE TABLE IF NOT EXISTS certificates (
     id BIGSERIAL PRIMARY KEY,
     code TEXT NOT NULL UNIQUE,
     user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     track_id TEXT NOT NULL,
     issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
     UNIQUE (user_id, track_id)
   )`,
];

/**
 * Lazily creates tables on first use. Cached per warm function instance;
 * if it fails, the cache is cleared so the next request retries.
 */
export async function ensureSchema(sql) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      for (const statement of SCHEMA_STATEMENTS) {
        // Statements are static DDL from the list above (no user input).
        await sql.query(statement);
      }
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}
