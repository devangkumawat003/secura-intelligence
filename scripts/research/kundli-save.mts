/**
 * Save Dock Radar-format Kundlis (docs/research/eu/kundli/<slug>.md) into the app as kundli_doc versions, through the
 * save_kundli_doc RPC ("a person pasting a document"), signed in as the delegated test approver (owner, 10 Nov 2026).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-save.mts <tsv: accountId<TAB>slug> [--dry]
 * Never a fact: the Kundli is a dated document (owner decision 3).
 *
 * Remediation plan Phase 7 (19 Nov 2026):
 *  - CRM data is never pasted into a Kundli (owner decisions 3, 8): the "Internal History (Secura CRM)" section and any
 *    other CRM line are removed (`stripCrmLines`); the account page shows Secura's CRM links live. (Before, this script
 *    filled the section from crm_link and warm_path, and the saved Kundlis were indexed for the Researcher.)
 *  - The same check as the research agent's Kundli writer (`checkKundliDoc`): every [page:<id>] citation must be a saved
 *    page the document cites, and every quoted passage of 4+ words must be on the page its line cites (by
 *    [page:<id>], a bare page id, or a link to the page's address); a line without a citation must quote words found on
 *    one of the cited pages. Failing lines are left out and listed.
 * The file on disk is never changed.
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { checkKundliDoc, stripCrmLines } from "@/modules/extraction";
import { readSnapshot } from "@/modules/extraction/server";
import { createAdminClient } from "@/shared/supabase/admin";

const [file = ""] = process.argv.slice(2);
const dry = process.argv.includes("--dry");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (e) throw e;
// Page text for the quote check: read-only, the snapshot bucket.
const admin = createAdminClient();
const CRM_NOTE = "Not kept in the Kundli: Secura's CRM links and warm paths are shown live on the account page (owner decision 8).";

for (const line of fs.readFileSync(file, "utf8").split("\n").filter((l) => /^[0-9a-f-]{36}\t/.test(l))) {
  const [accountId = "", slug = ""] = line.split("\t");
  const path = `docs/research/eu/kundli/${slug}.md`;
  if (!fs.existsSync(path)) {
    console.log(`MISSING ${path}`);
    continue;
  }
  const crm = stripCrmLines(fs.readFileSync(path, "utf8"), { note: CRM_NOTE });
  const ids = [...new Set([...crm.markdown.matchAll(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)].map((m) => m[0].toLowerCase()))];
  const pages: { id: string; url: string; text: string | null }[] = [];
  for (let i = 0; i < ids.length; i += 150) {
    const { data, error } = await admin.from("source_item").select("id, url, snapshot_path, capture_kind").in("id", ids.slice(i, i + 150));
    if (error) throw error;
    for (const r of data ?? []) {
      // A CRM record is never cited by a Kundli.
      if (["crm", "crm_call", "crm_note"].includes(r.capture_kind)) continue;
      pages.push({ id: r.id, url: r.url, text: await readSnapshot(admin, r.snapshot_path) });
    }
  }
  const checked = checkKundliDoc(crm.markdown, pages.map((p) => ({ id: p.id, url: p.url, text: p.text })));
  const pageIds = pages.map((p) => p.id);
  const report = `${pageIds.length} saved pages cited (${ids.length - pageIds.length} other ids skipped), CRM: ${crm.removedSections} section(s) and ${crm.removedLines} line(s) left out, check: ${checked.droppedLines} line(s) left out, ${checked.quotesOnPage}/${checked.quotes} quotes on their page`;
  for (const d of checked.dropped) console.log(`  left out (${d.reason}): ${d.line.slice(0, 160)}`);
  if (dry) {
    console.log(`DRY ${slug}: ${report}, ${checked.markdown.length} chars`);
    continue;
  }
  const { data, error } = await db.rpc("save_kundli_doc", { p_account_id: accountId, p_body_md: checked.markdown, p_source_item_ids: pageIds, p_playbook: "kundli-dockradar", p_prompt_version: "docs/research/eu/kundli/_brief.md (10 Nov 2026), checked 19 Nov 2026" });
  console.log(error ? `FAILED ${slug}: ${error.message}` : `SAVED ${slug}: kundli_doc ${data} · ${report}`);
}
process.exit(0);
