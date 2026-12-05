import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

/**
 * Lazy DB singleton.
 *
 * The connection is created on first use (inside a request handler), NOT at
 * import time — so `next build` and pages that never touch the DB work fine
 * even before Vercel Postgres is provisioned. Once the DATABASE_URL /
 * POSTGRES_URL env var exists, `getDb()` just works.
 */

let _client: ReturnType<typeof postgres> | null = null;
let _db: PostgresJsDatabase<typeof schema> | null = null;

function connectionString(): string {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    '';
  if (!url) {
    throw new Error(
      'Datu bāzes savienojums nav konfigurēts — trūkst DATABASE_URL / POSTGRES_URL. ' +
        'Provizionē Vercel Postgres un pievieno mainīgo.'
    );
  }
  return url;
}

export function getDb(): PostgresJsDatabase<typeof schema> {
  if (_db) return _db;
  // `prepare: false` for PgBouncer / Neon pooled connections; `max: 1`
  // keeps the pool small for serverless functions.
  _client = postgres(connectionString(), { prepare: false, max: 1 });
  _db = drizzle(_client, { schema });
  return _db;
}

/** Whether a DB connection string is available (no connection attempted). */
export function isDbConfigured(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL
  );
}

export { schema };
