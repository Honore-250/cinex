import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import * as schema from "./schema";

export * from "./schema";

let supabase: SupabaseClient | null = null;

export function hasDatabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabase(): SupabaseClient {
  if (supabase) return supabase;
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "Supabase not configured. Provide SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.",
    );
  }
  supabase = createClient(url, serviceRoleKey);
  return supabase;
}

export function getDb(): SupabaseClient {
  return getSupabase();
}

export { schema };
