/**
 * Partners from the public Secura partners page (S-local-58, owner 18 Nov 2026: "also use the partner list from the
 * secura website"). Delegated-approver intake, run on a person's instruction; every decision is printed.
 *   1. https://secura.flytbase.com/partners is saved as a source_item (the evidence module's save path; --write only,
 *      the dry run fetches the same cleaned text without saving).
 *   2. The partner directory is parsed from that text (parseWebsitePartners): name, role words → type, region, country.
 *   3. Each name is matched: an existing partner account with the same name links; a candidate scoring 0.4 or more
 *      (top_account_matches, country-scoped) is never linked automatically and is held for the owner; otherwise the
 *      name becomes a mention on the saved page (quote-checked) and create_account() makes the account from it.
 *   4. add_partner() with the saved page (idempotent: a second run changes nothing).
 * No AI call is made.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/partners-from-website.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const URL = "https://secura.flytbase.com/partners";
const WRITE = process.argv.includes("--write");

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { parseWebsitePartners, accountKindFor, PARTNER_ACCOUNT_KINDS } = await import("@/modules/partners");
const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { fetchAndCleanPage } = await import("@/modules/evidence/server/pages/fetch-page");
const { saveWebSource } = await import("@/modules/evidence/server");
const { createOrganisationAction } = await import("@/modules/evidence/server/resolve/actions");

const out: string[] = [];
const say = (s: string) => { out.push(s); console.log(s); };

let text: string;
let itemId: string | null = null;
if (WRITE) {
  const saved = await saveWebSource({ url: URL, tier: "primary", isPrimaryPublisher: true });
  if (!saved.ok) throw new Error(`save ${URL}: ${saved.message}`);
  itemId = saved.itemId;
  text = saved.text;
  say(`PAGE ${saved.created ? "saved" : "already saved"} [${itemId}] ${URL}`);
} else {
  text = (await fetchAndCleanPage(URL)).text;
  say(`PAGE fetched (not saved, dry run) ${URL}`);
}

const parsed = parseWebsitePartners(text);
say(`PARSED ${parsed.partners.length} partners (the page says ${parsed.total ?? "?"} listings; a partner listed in two countries counts once)`);
for (const u of parsed.unparsed) say(`UNPARSED line: "${u}"`);

const kinds = PARTNER_ACCOUNT_KINDS as readonly string[];
const n = { linked: 0, created: 0, held: 0, partnersAdded: 0, failed: 0 };
const held: string[] = [];

for (const p of parsed.partners) {
  const where = [p.country ?? "location not listed", p.region].filter(Boolean).join(", ") + (p.alsoIn.length ? `; also listed in ${p.alsoIn.join(", ")}` : "");
  const label = `${p.name} (${p.roleWords} → ${p.type}; ${where})`;
  if (!checkQuote({ pageText: text, quote: p.name }).found || !checkQuote({ pageText: text, quote: p.roleWords }).found) {
    say(`SKIP ${label}: words not on the page`);
    n.failed++;
    continue;
  }
  // 1. An account of a partner kind with exactly this name (e.g. made by the CRM intake, or an earlier run).
  const { data: same } = await db.from("account").select("id, kind, country_code").ilike("canonical_name", p.name).is("merged_into_id", null).limit(5);
  const partnerSame = (same ?? []).filter((a) => kinds.includes(a.kind));
  let accountId: string | null = partnerSame.length === 1 ? partnerSame[0]!.id : null; // length checked
  if (accountId) { say(`LINK ${label} → existing account [${accountId}] (same name)`); n.linked++; }
  else {
    // 2. Similar names in the same country: never linked automatically from 0.4 up; the owner decides.
    const { data: tm, error } = await db.rpc("top_account_matches", { p_name: p.name, p_country_code: p.countryCode ?? undefined, p_limit: 3 });
    if (error) { say(`FAIL ${label}: match lookup: ${error.message}`); n.failed++; continue; }
    const best = (tm ?? [])[0];
    if (best && Number(best.score) >= 0.4) {
      const line = `HOLD ${label}: similar existing account "${best.canonical_name}" [${best.account_id}] score ${Number(best.score).toFixed(2)}${(same ?? []).length ? `; same-name account kinds: ${(same ?? []).map((a) => a.kind).join(", ")}` : ""}`;
      say(line);
      held.push(line);
      n.held++;
      continue;
    }
    if (!WRITE) {
      say(`CREATE ${label}: no account scores 0.4 or more${best ? ` (best "${best.canonical_name}" ${Number(best.score).toFixed(2)})` : ""} → new ${accountKindFor(p.type)} account`);
      n.created++;
      continue;
    }
    // 3. Mentions before records: the name on the saved page, then create_account() from that mention.
    const hit = checkQuote({ pageText: text, quote: p.name });
    if (!hit.found) { say(`SKIP ${label}: name not on the saved page`); n.failed++; continue; }
    const { prefix, suffix } = mentionContext(text, hit.start, hit.end);
    const { data: m, error: mErr } = await db.rpc("add_mention", { p_entity_kind: "account", p_raw_text: text.slice(hit.start, hit.end), p_source_item_id: itemId!, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: p.countryCode ? { country: p.countryCode } : {} });
    const row = m?.[0];
    if (mErr || !row) { say(`FAIL ${label}: mention: ${mErr?.message ?? "no row"}`); n.failed++; continue; }
    if (row.resolution === "dismissed") { say(`SKIP ${label}: the name is blocked`); n.failed++; continue; }
    if (row.resolution === "auto_linked" && row.resolved_id) {
      const { data: acc } = await db.from("account").select("kind, canonical_name").eq("id", row.resolved_id).single();
      if (!acc || !kinds.includes(acc.kind)) {
        const line = `HOLD ${label}: the name linked itself to "${acc?.canonical_name}" (${acc?.kind}), not a partner kind; mention ${row.mention_id} left for Match review`;
        say(line); held.push(line); n.held++; continue;
      }
      accountId = row.resolved_id;
      say(`LINK ${label} → [${accountId}] (matched automatically)`);
      n.linked++;
    } else {
      const r = await createOrganisationAction({ mentionId: row.mention_id, kind: accountKindFor(p.type), canonicalName: p.name, country: p.countryCode ?? undefined });
      if (!r.ok) { say(`FAIL ${label}: create_account: ${r.message}`); n.failed++; continue; }
      const { data: mm } = await db.from("mention").select("resolved_account_id").eq("id", row.mention_id).single();
      accountId = mm?.resolved_account_id ?? null;
      if (!accountId) { say(`FAIL ${label}: account not found after create`); n.failed++; continue; }
      say(`CREATE ${label} → [${accountId}]`);
      n.created++;
    }
  }
  if (!WRITE || !accountId) continue;
  const notes = `Secura partners page: ${p.roleWords}${p.alsoIn.length ? `; also listed in ${p.alsoIn.join(", ")}` : ""}`;
  const { error: pErr } = await db.rpc("add_partner", { p_account_id: accountId, p_partner_type: p.type, p_region: p.region ?? undefined, p_website_item_id: itemId!, p_notes: notes });
  if (pErr) { say(`FAIL partner ${p.name}: ${pErr.message}`); n.failed++; continue; }
  n.partnersAdded++;
}

say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${parsed.partners.length} on the page · linked to an existing account ${n.linked} · ${WRITE ? "created" : "would create"} ${n.created} · held for the owner ${n.held} · partner rows ${WRITE ? `written ${n.partnersAdded}` : "not written (dry run)"} · skipped/failed ${n.failed}`);
if (held.length) say(`\nHELD FOR THE OWNER (0.4 or more, never linked automatically):\n${held.join("\n")}`);
process.exit(0);
