import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import * as schema from "./schema";

let supabase: SupabaseClient | null = null;

function getSupabaseUrlOrNull(): string | null {
  return process.env.SUPABASE_URL ?? null;
}

function getSupabaseServiceRoleKeyOrNull(): string | null {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? null;
}

function requireSupabaseConfig(): { url: string; serviceRoleKey: string } {
  const url = getSupabaseUrlOrNull();
  const serviceRoleKey = getSupabaseServiceRoleKeyOrNull();

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase not configured. Provide SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. (Or add SUPABASE_ANON_KEY support if needed.)",
    );
  }

  return { url, serviceRoleKey };
}

export function hasDatabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;
  const { url, serviceRoleKey } = requireSupabaseConfig();
  supabase = createClient(url, serviceRoleKey);
  return supabase;
}

// NOTE: keep `getDb()` for compatibility, but now it returns the Supabase client.
// Routes should be updated to use Supabase querying APIs, but this keeps imports from breaking.
export function getDb(): SupabaseClient {
  return getSupabase();
}

export * from "./schema";
