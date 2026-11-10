/**
 * Save Dock Radar-format Kundlis (docs/research/eu/kundli/<slug>.md) into the app as kundli_doc versions, through the
 * save_kundli_doc RPC ("a person pasting a document"), signed in as the delegated test approver (owner, 10 Nov 2026).
 * First fills §2 "Internal History (Secura CRM)" from Secura's CRM link table (crm_link) and warm paths (warm_path),
 * read-only, in the file itself; then saves the file's text with every saved page id it cites (full UUIDs).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-save.mts <tsv: accountId<TAB>slug> [--dry]
 * Never a fact: the Kundli is a dated document (owner decision 3). CRM data stays in the document, never in an AI prompt.
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const [file = ""] = process.argv.slice(2);
const dry = process.argv.includes("--dry");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (e) throw e;
const PLACEHOLDER = "To be filled from Secura's CRM link table by the main session.";
const today = new Date().toISOString().slice(0, 10);
for (const line of fs.readFileSync(file, "utf8").split("\n").filter((l) => /^[0-9a-f-]{36}\t/.test(l))) {
  const [accountId = "", slug = ""] = line.split("\t");
  const path = `docs/research/eu/kundli/${slug}.md`;
  if (!fs.existsSync(path)) { console.log(`MISSING ${path}`); continue; }
  let md = fs.readFileSync(path, "utf8");
  if (md.includes(PLACEHOLDER)) {
    const { data: links, error: le } = await db.from("crm_link").select("kind, crm_name, crm_status, account_manager, last_synced_at").eq("account_id", accountId);
    if (le) throw le;
    const { data: paths, error: pe } = await db.from("warm_path").select("link_type, strength, words, status").eq("target_account_id", accountId).neq("status", "gone");
    if (pe) throw pe;
    const L: string[] = [`Read from Secura's CRM link table (Argus, read-only) on ${today}.`, ""];
    if (!links?.length) L.push("- Argus: no record linked to this agency (not a customer, partner, prospect or contact on file).");
    for (const l of links ?? []) L.push(`- Argus ${l.kind}: ${l.crm_name} · status ${l.crm_status}${l.account_manager ? ` · account manager ${l.account_manager}` : ""} · last synced ${String(l.last_synced_at).slice(0, 10)}`);
    L.push("- FlytForce: not in FlytForce (checked by the Europe report on 10 Nov 2026; that is why this agency is in the top leads).");
    if (!paths?.length) L.push("- Warm paths: none suggested by the app.");
    for (const p of paths ?? []) L.push(`- Warm path (${p.link_type}, ${p.strength}, ${p.status}): ${p.words}`);
    md = md.replace(PLACEHOLDER, L.join("\n"));
    if (!dry) fs.writeFileSync(path, md);
  }
  const ids = [...new Set([...md.matchAll(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi)].map((m) => m[0].toLowerCase()))];
  const known = new Set<string>();
  for (let i = 0; i < ids.length; i += 150) { const { data } = await db.from("source_item").select("id").in("id", ids.slice(i, i + 150)); (data ?? []).forEach((r) => known.add(r.id)); }
  const pageIds = ids.filter((x) => known.has(x));
  if (dry) { console.log(`DRY ${slug}: ${pageIds.length} saved pages cited (${ids.length - pageIds.length} other ids skipped), ${md.length} chars`); continue; }
  const { data, error } = await db.rpc("save_kundli_doc", { p_account_id: accountId, p_body_md: md, p_source_item_ids: pageIds, p_playbook: "kundli-dockradar", p_prompt_version: "docs/research/eu/kundli/_brief.md (10 Nov 2026)" });
  console.log(error ? `FAILED ${slug}: ${error.message}` : `SAVED ${slug}: kundli_doc ${data} · ${pageIds.length} pages`);
}
