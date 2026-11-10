/**
 * Universe import look-alikes, decided New with a written reason, as on screen (decideImportRowAction), signed in as the
 * delegated test approver. Input: a TSV of batchId<TAB>rowNumber<TAB>name<TAB>match (from import-universe.mts output).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/decide-lookalikes.mts <tsv>
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { decideImportRowAction } = await import("@/modules/imports/server/actions");
const lines = fs.readFileSync(process.argv[2]!, "utf8").trim().split("\n");
for (const l of lines) {
  const [batchId, rowNumber, name, match] = l.split("\t");
  const { data } = await db.from("v_import_row").select("id, decided_at").eq("batch_id", batchId!).eq("row_number", Number(rowNumber)).single();
  if (!data || data.decided_at) { console.log(`${name}: skipped (already decided or missing)`); continue; }
  const m = (match ?? "").replace(/ \(.*$/, "");
  const reason = /Safety|Police$|Netherlands Police/.test(m) && !/Police Regional/.test(m)
    ? `Different body: ${name} is listed in its own official source (register or Staatscourant designation), not the same body as ${m}; only the place name or a generic word is shared.`
    : `Sister unit from the same official list (Register van Overheidsorganisaties / Staatscourant): ${name} and ${m} are separate bodies with their own register rows; names differ.`;
  const res = await decideImportRowAction({ rowId: data.id, decision: "new", reason });
  console.log(`${name}: ${res.message}`);
}
