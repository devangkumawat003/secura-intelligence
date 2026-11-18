/**
 * Universe CSVs through the app's own import (the /imports/universe server actions), signed in as the delegated test
 * approver, so RLS, matching, audit and parent linking run exactly as on screen (owner, 3 Nov 2026: "run it thru the
 * app pipeline").
 *   upload  <csv> [<csv> …]        upload + check each file, print every row's match result (no account is created)
 *   approve <batchId> [<batchId> …]  add only rows that came back New with no look-alike; Matches and review rows are
 *                                    listed and left for a person
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/import-universe.mts <cmd> …
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const [cmd = "", ...args] = process.argv.slice(2);
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { uploadUniverseAction, approveImportRowsAction } = await import("@/modules/imports/server/actions");

async function rows(batchId: string) {
  const { data, error } = await db
    .from("v_import_row")
    .select("id, row_number, status, error, name, match_name, match_score, match_kind, decided_at, account_name")
    .eq("batch_id", batchId)
    .order("row_number");
  if (error) throw error;
  return data ?? [];
}

function show(r: Awaited<ReturnType<typeof rows>>[number]) {
  const m = r.match_name ? ` ~ ${r.match_name} (${r.match_kind ?? "?"}, ${r.match_score ?? "?"})` : "";
  console.log(`  ${String(r.row_number).padStart(2)} ${r.status.padEnd(8)} ${r.name}${m}${r.error ? ` ! ${r.error}` : ""}${r.decided_at ? ` → ${r.account_name}` : ""}`);
}

if (cmd === "upload") {
  for (const f of args) {
    const fd = new FormData();
    fd.set("file", new File([fs.readFileSync(f)], path.basename(f), { type: "text/csv" }));
    const res = await uploadUniverseAction(fd);
    console.log(`${path.basename(f)}: ${res.message}${res.ok ? ` batch ${res.batchId}` : ""}`);
    if (res.ok && res.batchId) for (const r of await rows(res.batchId)) show(r);
  }
} else if (cmd === "approve") {
  for (const batchId of args) {
    const all = await rows(batchId);
    const clean = all.filter((r) => r.status === "new" && !r.decided_at && !r.match_name).map((r) => r.id);
    // The action takes at most one screen page (100 rows) per call, as on screen.
    for (let i = 0; i < clean.length; i += 100) {
      const res = await approveImportRowsAction({ batchId, rowIds: clean.slice(i, i + 100) });
      console.log(`${batchId}: ${res.message}`);
    }
    if (!clean.length) console.log(`${batchId}: nothing to add`);
    for (const r of await rows(batchId)) show(r);
  }
} else if (cmd === "decide") {
  // decide <batchId> <rowNumber> new|match|skip "<reason>" [<accountId>]  — one row, as on screen
  const [batchId = "", rowNumber = "", decision = "", reason = "", accountId] = args;
  const row = (await rows(batchId)).find((r) => String(r.row_number) === rowNumber);
  if (!row) throw new Error(`row ${rowNumber} not in ${batchId}`);
  const { decideImportRowAction } = await import("@/modules/imports/server/actions");
  const res = await decideImportRowAction({ rowId: row.id, decision: decision as "new" | "match" | "skip", reason, accountId });
  console.log(`${row.name}: ${res.message}`);
} else if (cmd === "decide-review") {
  // decide-review <batchId> new "<reason>" [rowNumber,…] — every undecided look-alike row (or only the listed ones) as New, one at a time as on screen
  const [batchId = "", decision = "", reason = "", only = ""] = args;
  const wanted = only ? new Set(only.split(",")) : null;
  const { decideImportRowAction } = await import("@/modules/imports/server/actions");
  for (const row of await rows(batchId)) {
    // ALSO_MATCHED=1 also takes look-alike rows the import marked "matched" (similar name, never exact), listed by row number.
    const statuses = process.env.ALSO_MATCHED === "1" ? ["review", "matched"] : ["review"];
    if (row.decided_at || !statuses.includes(row.status) || (wanted && !wanted.has(String(row.row_number)))) continue;
    const res = await decideImportRowAction({ rowId: row.id, decision: decision as "new" | "match" | "skip", reason: reason.replace("{match}", row.match_name ?? "") });
    console.log(`${row.row_number} ${row.name}: ${res.message}`);
  }
} else {
  console.error("upload <csv…> | approve <batchId…> | decide <batchId> <row> new|match|skip <reason> [accountId]");
  process.exit(1);
}
