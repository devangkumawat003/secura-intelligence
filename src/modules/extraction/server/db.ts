import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

/** The user's client (an action) or the service role (a job): both call the same RPCs. */
export type Db = SupabaseClient<Database>;

export const SNAPSHOT_BUCKET = "snapshots";

/** The saved text of a page, read from Storage (null when it has none). */
export async function readSnapshot(db: Db, snapshotPath: string | null): Promise<string | null> {
  if (!snapshotPath) return null;
  const { data, error } = await db.storage.from(SNAPSHOT_BUCKET).download(snapshotPath);
  if (error || !data) return null;
  return data.text();
}
