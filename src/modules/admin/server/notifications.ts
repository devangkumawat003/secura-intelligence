import "server-only";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

// S-local-36: the signed-in person's watches (RLS: own rows only).

/** True when the signed-in person watches this account. */
export async function isWatching(accountId: string): Promise<boolean> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("account_watch").select("id").eq("user_id", user.id).eq("account_id", accountId).maybeSingle();
  if (error) throw new Error(`Watch could not be loaded: ${error.message}`);
  return !!data;
}
