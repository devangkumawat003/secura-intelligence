/**
 * Seed-only stand-in for `@/shared/supabase/server`: the app's server actions
 * run unchanged, but their Supabase client is the signed-in seed-bot instead
 * of a browser cookie. RLS, RPCs and audit apply exactly as in the app.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

const g = globalThis as { __SEED_CLIENT__?: SupabaseClient<Database> };

export async function createClient(): Promise<SupabaseClient<Database>> {
  if (!g.__SEED_CLIENT__) throw new Error("seed: sign in before calling app actions");
  return g.__SEED_CLIENT__;
}
