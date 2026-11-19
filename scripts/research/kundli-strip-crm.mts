/**
 * Remediation plan Phase 7 (19 Nov 2026): the Dock Radar-format Kundlis saved on 10 Nov 2026 by kundli-save.mts carry a
 * "2. Internal History (Secura CRM)" section filled from Argus and warm paths, and a few CRM remarks elsewhere. CRM data
 * never belongs in a Kundli (owner decisions 3, 8). For each account whose newest Kundli has CRM lines, this saves a new
 * version without them through save_kundli_doc (audited, signed in as the delegated test approver like kundli-save.mts).
 * Nothing is deleted: the older version stays in the account's Kundli history, and the search index never holds its CRM
 * lines (the indexer strips them from every version). The section keeps its heading with a note.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-strip-crm.mts [--write]
 * Without --write it only lists what would change.
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { stripCrmLines } from "@/modules/extraction";

const write = process.argv.includes("--write");
const NOTE = "Not kept in the Kundli: Secura's CRM links and warm paths are shown live on the account page (owner decision 8).";
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (e) throw e;

const { data, error } = await db.from("kundli_doc").select("id, account_id, version, body_md, source_item_ids, playbook, model, prompt_version").order("version", { ascending: false });
if (error) throw error;
const newest = new Map<string, NonNullable<typeof data>[number]>();
for (const d of data ?? []) if (!newest.has(d.account_id)) newest.set(d.account_id, d);
let changed = 0;
for (const d of newest.values()) {
  const s = stripCrmLines(d.body_md, { note: NOTE });
  if (s.removedLines === 0 && s.removedSections === 0) continue;
  changed += 1;
  const what = `${s.removedSections} section(s), ${s.removedLines} line(s)`;
  if (!write) {
    console.log(`WOULD SAVE account ${d.account_id}: v${d.version} → v${d.version + 1} without ${what}`);
    continue;
  }
  const { data: id, error: se } = await db.rpc("save_kundli_doc", {
    p_account_id: d.account_id,
    p_body_md: s.markdown,
    p_source_item_ids: d.source_item_ids,
    p_playbook: d.playbook,
    ...(d.model ? { p_model: d.model } : {}),
    p_prompt_version: `${d.prompt_version ?? d.playbook} · CRM lines removed 19 Nov 2026 (owner decision 8)`,
  });
  console.log(se ? `FAILED account ${d.account_id}: ${se.message}` : `SAVED account ${d.account_id}: kundli_doc ${id} (v${d.version + 1}) without ${what}; v${d.version} kept`);
}
console.log(`${changed} of ${newest.size} accounts' newest Kundli had CRM lines${write ? "" : " (dry run; add --write)"}.`);
process.exit(0);
