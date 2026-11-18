import "server-only";
import { unstable_rethrow } from "next/navigation";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { isDataCheckKey, parseSample, type DataCheckHit, type DataCheckKey, type DataCheckNode } from "../rules/catalog";

export type DataCheckRow = {
  key: DataCheckKey;
  node: DataCheckNode;
  lastRunAt: string | null;
  rowCount: number | null;
  error: string | null;
  sample: DataCheckHit[];
};

/** Every data check with its last result (S-local-65), in catalog order. Read with the person's client (RLS). */
export async function listDataChecks(): Promise<DataCheckRow[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("data_check").select("key, node, last_run_at, row_count, error, sample").order("key");
  if (error) throw new Error(`Could not load the data checks: ${error.message}`);
  return (data ?? []).flatMap((r) =>
    isDataCheckKey(r.key)
      ? [{ key: r.key, node: r.node as DataCheckNode, lastRunAt: r.last_run_at, rowCount: r.row_count, error: r.error, sample: parseSample(r.sample) }]
      : [],
  );
}

/** Checks that found something or failed on their last run (the Review queue tab count). 0 when the read fails. */
export async function countDataCheckIssues(): Promise<number> {
  try {
    const rows = await listDataChecks();
    return rows.filter((r) => (r.rowCount ?? 0) > 0 || r.error).length;
  } catch (err) {
    unstable_rethrow(err);
    return 0;
  }
}
