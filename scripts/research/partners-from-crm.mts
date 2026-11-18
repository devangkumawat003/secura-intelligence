/**
 * Partners from the CRM sync (S-local-58, owner 18 Nov 2026: "we need partner data from argus"). Reads the crm_link
 * rows the nightly sync marks kind = 'partner' (read-only; nothing is written to a CRM) and adds or links partner rows
 * with crm_link_id. Delegated-approver intake, run on a person's instruction; every decision is printed.
 *   1. Match: the row's own account link; else an account with the same website domain; else a partner account with
 *      the same name (e.g. made from the Secura partners page). A candidate scoring 0.4 or more on name
 *      (top_account_matches, country-scoped) is never linked automatically: it is held for the owner.
 *   2. No match: the CRM row is saved as a 'crm' source item (never read by the AI reader, never indexed), its name
 *      becomes a mention there and create_account() makes the account from it (mentions before records).
 *   3. confirm_crm_link (the CRM row → the account), then add_partner(crm_link_id).
 * CRM data never goes into an AI call: this script makes none.
 * Partners of the other FlytBase pods (octane, spectrum) are left out unless --all-pods; the example rows of the Argus
 * fixture (scripts/seed/crm-fixture.example.json) are always left out.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/partners-from-crm.mts [--write] [--all-pods]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const ALL_PODS = process.argv.includes("--all-pods");

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { PARTNER_ACCOUNT_KINDS } = await import("@/modules/partners");
const { CRM_SYSTEM_WORDS } = await import("@/modules/crm");
const { saveTextSource } = await import("@/modules/evidence/server");
const { createOrganisationAction } = await import("@/modules/evidence/server/resolve/actions");

const fixtureIds = new Set<string>();
try {
  const fx = JSON.parse(fs.readFileSync("scripts/seed/crm-fixture.example.json", "utf8")) as unknown;
  JSON.stringify(fx, (k, v) => { if ((k === "crmId" || k === "id") && typeof v === "string") fixtureIds.add(v); return v; });
} catch { /* no fixture file */ }

type Link = { id: string; crm_system: string; crm_id: string; crm_name: string | null; crm_status: string | null; pod: string | null; account_id: string | null; details: { domain?: string; region?: string; country?: string } | null };
const links: Link[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("crm_link").select("id, crm_system, crm_id, crm_name, crm_status, pod, account_id, details").eq("kind", "partner").is("gone_at", null).order("id").range(from, from + 999);
  if (error) throw new Error(`crm_link: ${error.message}`);
  links.push(...((data ?? []) as Link[]));
  if ((data ?? []).length < 1000) break;
}

const out: string[] = [];
const say = (s: string) => { out.push(s); console.log(s); };
const kinds = PARTNER_ACCOUNT_KINDS as readonly string[];
const n = { rows: links.length, skippedPod: 0, skippedFixture: 0, linked: 0, created: 0, held: 0, partnerRows: 0, failed: 0 };
const held: string[] = [];
const cleanDomain = (d: string | undefined) => (d ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "") || null;

say(`${WRITE ? "WRITE" : "DRY RUN"}: ${links.length} live CRM rows marked partner`);
for (const l of links.sort((a, b) => (a.crm_name ?? "").localeCompare(b.crm_name ?? ""))) {
  const system = (CRM_SYSTEM_WORDS as Record<string, string>)[l.crm_system] ?? l.crm_system;
  const name = (l.crm_name ?? "").trim();
  const cc = l.details?.country && /^[A-Z]{2}$/.test(l.details.country) ? l.details.country : null;
  const domain = cleanDomain(l.details?.domain);
  const label = `${name} (${system}${l.pod ? `, pod ${l.pod}` : ""}${cc ? `, ${cc}` : ""}${domain ? `, ${domain}` : ""})`;
  if (fixtureIds.has(l.crm_id)) { say(`SKIP ${label}: example row of the Argus fixture`); n.skippedFixture++; continue; }
  // A partner of another pod is linked only to a partner account we already hold (e.g. it is on the Secura partners
  // page too); it never creates one unless --all-pods.
  const otherPod = !ALL_PODS && Boolean(l.pod) && l.pod !== "secura";
  if (!name) { say(`SKIP CRM row ${l.id}: no name`); n.failed++; continue; }
  // Owner, 18 Nov 2026: "We are flytbase". FlytBase (and its products, e.g. FlytBase Flex) is us, never a partner;
  // "Unassigned" is an empty CRM record, not a company.
  if (/^flytbase\b/i.test(name) || /^unassigned$/i.test(name)) { say(`SKIP ${name}: not a partner (Secura / FlytBase itself, or an empty CRM record)`); continue; }

  let accountId: string | null = null;
  let how = "";
  if (l.account_id) {
    const { data: a } = await db.from("account").select("id, kind, canonical_name").eq("id", l.account_id).single();
    if (a && !kinds.includes(a.kind)) { const line = `HOLD ${label}: already linked to "${a.canonical_name}" (${a.kind}), not a partner kind`; say(line); held.push(line); n.held++; continue; }
    accountId = l.account_id; how = "the CRM row's own link";
  }
  if (!accountId && domain) {
    const { data: byDomain } = await db.from("account").select("id, kind, canonical_name").ilike("domain", domain).is("merged_into_id", null).limit(3);
    const hit = (byDomain ?? []).filter((a) => kinds.includes(a.kind));
    if (hit.length === 1) { accountId = hit[0]!.id; how = `same website ${domain}`; } // length checked
    else if ((byDomain ?? []).length) { const line = `HOLD ${label}: website ${domain} belongs to ${(byDomain ?? []).map((a) => `"${a.canonical_name}" (${a.kind})`).join(", ")}`; say(line); held.push(line); n.held++; continue; }
  }
  if (!accountId) {
    const { data: same } = await db.from("account").select("id, kind").ilike("canonical_name", name).is("merged_into_id", null).limit(5);
    const hit = (same ?? []).filter((a) => kinds.includes(a.kind));
    if (hit.length === 1) { accountId = hit[0]!.id; how = "same name as a partner account"; } // length checked
  }
  if (!accountId && otherPod) { say(`SKIP ${label}: partner of the ${l.pod} pod with no partner account of the same name or website (run with --all-pods to include)`); n.skippedPod++; continue; }
  if (!accountId) {
    const { data: tm, error } = await db.rpc("top_account_matches", { p_name: name, p_country_code: cc ?? undefined, p_limit: 3 });
    if (error) { say(`FAIL ${label}: match lookup: ${error.message}`); n.failed++; continue; }
    const best = (tm ?? [])[0];
    if (best && Number(best.score) >= 0.4) {
      const line = `HOLD ${label}: similar existing account "${best.canonical_name}" [${best.account_id}] score ${Number(best.score).toFixed(2)}`;
      say(line); held.push(line); n.held++; continue;
    }
    if (!WRITE) { say(`CREATE ${label}: no account scores 0.4 or more${best ? ` (best "${best.canonical_name}" ${Number(best.score).toFixed(2)})` : ""} → new partner account (type other)`); n.created++; continue; }
    const text = [name, `Partner record in ${system} (CRM, read-only sync)`, cc ? `Country: ${cc}` : null, l.details?.region ? `Region: ${l.details.region}` : null, domain ? `Website: ${domain}` : null].filter(Boolean).join("\n");
    const saved = await saveTextSource({ kind: "crm", text, capturedFrom: `${system} CRM sync (read-only)`, title: `${system} partner: ${name}`, tier: "weak", isPrimaryPublisher: false });
    if (!saved.ok) { say(`FAIL ${label}: save CRM item: ${saved.message}`); n.failed++; continue; }
    const { data: m, error: mErr } = await db.rpc("add_mention", { p_entity_kind: "account", p_raw_text: name, p_source_item_id: saved.itemId, p_context: cc ? { country: cc } : {} });
    const row = m?.[0];
    if (mErr || !row) { say(`FAIL ${label}: mention: ${mErr?.message ?? "no row"}`); n.failed++; continue; }
    if (row.resolution === "dismissed") { say(`SKIP ${label}: the name is blocked`); n.failed++; continue; }
    if (row.resolution === "auto_linked" && row.resolved_id) {
      const { data: a } = await db.from("account").select("kind, canonical_name").eq("id", row.resolved_id).single();
      if (!a || !kinds.includes(a.kind)) { const line = `HOLD ${label}: the name linked itself to "${a?.canonical_name}" (${a?.kind}); mention left for Match review`; say(line); held.push(line); n.held++; continue; }
      accountId = row.resolved_id; how = "matched automatically";
    } else {
      const r = await createOrganisationAction({ mentionId: row.mention_id, kind: "other", canonicalName: name, country: cc ?? undefined, domain: domain ?? undefined });
      if (!r.ok) { say(`FAIL ${label}: create_account: ${r.message}`); n.failed++; continue; }
      const { data: mm } = await db.from("mention").select("resolved_account_id").eq("id", row.mention_id).single();
      accountId = mm?.resolved_account_id ?? null;
      if (!accountId) { say(`FAIL ${label}: account not found after create`); n.failed++; continue; }
      say(`CREATE ${label} → [${accountId}]`);
      n.created++;
    }
  }
  if (how) { say(`LINK ${label} → [${accountId}] (${how})`); n.linked++; }
  if (!WRITE || !accountId) continue;
  if (!l.account_id) {
    const c = await db.rpc("confirm_crm_link", { p_link_id: l.id, p_account_id: accountId });
    if (c.error) { say(`FAIL ${label}: confirm_crm_link: ${c.error.message}`); n.failed++; continue; }
  }
  const { error: pErr } = await db.rpc("add_partner", { p_account_id: accountId, p_partner_type: "other", p_region: l.details?.region ?? undefined, p_crm_link_id: l.id });
  if (pErr) { say(`FAIL partner ${name}: ${pErr.message}`); n.failed++; continue; }
  n.partnerRows++;
}

say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${n.rows} CRM partner rows · left out: other pods ${n.skippedPod}, fixture ${n.skippedFixture} · linked ${n.linked} · ${WRITE ? "created" : "would create"} ${n.created} · held for the owner ${n.held} · partner rows ${WRITE ? `written ${n.partnerRows}` : "not written (dry run)"} · skipped/failed ${n.failed}`);
if (held.length) say(`\nHELD FOR THE OWNER (never linked automatically):\n${held.join("\n")}`);
process.exit(0);
