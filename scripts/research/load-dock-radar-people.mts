/**
 * Contacts from Dock Radar's database for our agency and security-firm accounts (owner, 22 Nov 2026: "yes to all …
 * start loading them"). Dock Radar got them from Apollo.io, Hunter, Clay and the IMO GISIS port-security list; we keep
 * names and job titles only, no contact details (same rules as the Apollo loader this is copied from). Mentions before records:
 *   1. the list is saved once per country as a pasted-text source "Dock Radar contact list …";
 *   2. each name is marked on that text (add_mention, exact position in our own text);
 *   3. an existing person with the same name at the same account (or the same name with no job) is linked; otherwise
 *      create_person from the mention + add_employment with the listed title, NOT verified (a public page must confirm it).
 * Signed in as the delegated test approver; every write is an audited RPC.
 *   COUNTRY=<cc> npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-dock-radar-people.mts <people.json> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Row = { apollo_id: string; full_name: string | null; title_enriched: string | null; title: string; employer: string; employer_enriched: string | null; account: string; account_id: string | null; roles: string[] };
const [file = "", ...flags] = process.argv.slice(2);
const WRITE = flags.includes("--write");
const CC = (process.env.COUNTRY ?? "be").toUpperCase();
const COUNTRY_NAME: Record<string, string> = { BE: "Belgium", NO: "Norway", GB: "United Kingdom", DE: "Germany", NL: "Netherlands", SE: "Sweden", DK: "Denmark", FI: "Finland", IS: "Iceland", IE: "Ireland", CH: "Switzerland", LU: "Luxembourg", LI: "Liechtenstein" };
const TODAY = new Date().toISOString().slice(0, 10);
const rows: Row[] = JSON.parse(fs.readFileSync(file, "utf8")).filter((r: Row) => r.full_name && r.full_name.trim().split(/\s+/).length >= 2 && (r.full_name.trim().split(/\s+/).pop() ?? "").length > 2); // truncated names ("Jan D") are left out

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const { createPersonAction } = await import("@/modules/evidence/server/resolve/actions");

// One line per person, in our own words; the name starts each line so its position is exact.
const lines = rows.map((r) => `${r.full_name} | ${r.title_enriched ?? r.title} | ${r.employer_enriched ?? r.employer}`);
const text = [
  `Dock Radar contact list, ${COUNTRY_NAME[CC] ?? CC}, ${TODAY} (names, job titles and employers as Dock Radar lists them, from Apollo.io, Hunter, Clay and the IMO GISIS port-security list; no contact details kept).`,
  "Vendor data: a job here is not verified until a public page confirms it.",
  "",
  ...lines,
].join("\n");

const report: string[] = [];
let itemId = "";
let saved = text;
if (WRITE) {
  const s = await saveTextSource({ kind: "pasted_text", text, capturedFrom: `Dock Radar database (dock-radar Supabase project), ${TODAY}`, title: process.env.SOURCE_TITLE ?? `Dock Radar contact list: ${COUNTRY_NAME[CC] ?? CC} (${TODAY})`, tier: "weak", isPrimaryPublisher: false });
  if (!s.ok) throw new Error(s.message);
  itemId = s.itemId; saved = s.text;
  report.push(`${s.created ? "SAVED" : "same text already saved"} source [${itemId}]`);
}

const PARTICLES = new Set(["de", "van", "der", "den", "le", "la", "du", "d", "vande", "vanden", "vander", "di", "da"]);
const nameKey = (n: string) =>
  n.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[\s'’-]+/).filter((t) => t && !PARTICLES.has(t)).sort().join(" ");
type Known = { id: string; full_name: string; employment: { account_id: string; end_date: string | null }[] };
const everyone: Known[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db.from("person").select("id, full_name, employment(account_id, end_date)").is("merged_into_id", null).range(f, f + 999);
  if (error) throw error;
  everyone.push(...((data ?? []) as Known[]));
  if (!data || data.length < 1000) break;
}

for (const r of rows) {
  const name = r.full_name!;
  const title = r.title_enriched ?? r.title;
  // Same person even when Apollo drops a particle ("Jo Geest" = Jo De Geest) or reverses the name ("Mulleners Frank").
  const same = everyone.filter((p) => nameKey(p.full_name) === nameKey(name));
  const atAgency = (same ?? []).filter((p) => (p.employment as { account_id: string; end_date: string | null }[]).some((e) => e.account_id === r.account_id && !e.end_date));
  // Owner-reviewed clashes (3 Nov 2026): the same person under a generic employer, or after a job move.
  const OVERRIDE: Record<string, "link_no_job" | "link_add_job"> = { "Marijke Martens": "link_no_job", "Dominique Debrauwere": "link_add_job", "Ruben Mulkers": "link_add_job" };
  const ov = OVERRIDE[name];
  const target = atAgency.length === 1 ? atAgency[0] : ov && (same ?? []).length === 1 ? same![0] : (same ?? []).length === 1 && !(same![0]!.employment as unknown[]).length ? same![0] : null;
  if (ov === "link_no_job") r.account_id = null;
  const plan = target ? `link to existing ${target.full_name}` : (same ?? []).length ? `NEW (a ${name} exists elsewhere: check)` : "new";
  if (!WRITE) { report.push(`${name} | ${title} | ${r.account} → ${plan}${r.roles.includes("drone") ? " · drone role" : ""}`); continue; }

  const at = saved.indexOf(`\n${name} | `);
  if (at < 0) { report.push(`SKIP ${name}: not in the saved text`); continue; }
  const start = at + 1, end = start + name.length;
  const { data: m, error } = await db.rpc("add_mention", { p_entity_kind: "person", p_raw_text: name, p_source_item_id: itemId, p_text_prefix: saved.slice(Math.max(0, start - 30), start) || undefined, p_text_suffix: saved.slice(end, end + 30) || undefined, p_context: {} });
  const row = m?.[0];
  if (error || !row) { report.push(`FAIL ${name}: ${error?.message ?? "no mention"}`); continue; }
  if (target || (row.resolution === "auto_linked" && row.resolved_id)) {
    const pid = target?.id ?? row.resolved_id!;
    if (row.resolution !== "auto_linked") {
      const l = await db.rpc("link_mention", { p_mention_id: row.mention_id, p_target_id: pid });
      if (l.error) { report.push(`FAIL link ${name}: ${l.error.message}`); continue; }
    }
    let job = "";
    if (r.account_id && !atAgency.length) {
      const j = await db.rpc("add_employment", { p_person_id: pid, p_account_id: r.account_id, p_title: title });
      job = j.error ? ` · job NOT added: ${j.error.message}` : ` · job added`;
    }
    report.push(`LINKED ${name} @ ${r.account}${job}`);
    continue;
  }
  const res = await createPersonAction({
    mentionId: row.mention_id, fullName: name, country: CC,
    reason: "Listed in Dock Radar's contact list (Apollo.io / Hunter / Clay / IMO GISIS); job not verified until a public page confirms it",
    employment: r.account_id ? { accountId: r.account_id, title, verifiedNow: false } : undefined,
  });
  report.push(res.ok ? `ADDED ${name}${r.account_id ? ` @ ${r.account} as "${title}"` : " (support body, no agency)"}` : `FAIL ${name}: ${res.message}`);
}
console.log((WRITE ? "WRITE" : "DRY RUN") + "\n" + report.join("\n"));
process.exit(0);
