import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

let pool: pg.Pool | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;


function getDatabaseUrlOrNull(): string | null {
  const url = process.env.DATABASE_URL;
  return url ?? null;
}

export function hasDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function requireDatabaseUrl(): string {
  const url = getDatabaseUrlOrNull();
  if (!url) {
    throw new Error(
      "Database not configured (DATABASE_URL missing). DB-backed endpoints (watchlist/share) require a PostgreSQL connection (e.g., Supabase).",
    );
  }
  return url;
}

export function getPool(): pg.Pool {
  if (pool) return pool;

  // Lazy initialization: don't fail app startup if DATABASE_URL is missing.
  pool = new Pool({ connectionString: requireDatabaseUrl() });
  return pool;
}

export function getDb() {
  if (dbInstance) return dbInstance;
  dbInstance = drizzle(getPool(), { schema });
  return dbInstance;
}


export * from "./schema";


