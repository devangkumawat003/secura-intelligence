import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { publicEnv } from "@/shared/env";
import { serverEnv } from "@/shared/server-env";

/**
 * Service-role client: bypasses RLS. Only for server jobs and the webhook
 * (NFR-9). Never use it to serve a user's request.
 */
export function createAdminClient() {
  return createClient<Database>(
    publicEnv.NEXT_PUBLIC_SUPABASE_URL,
    serverEnv.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
