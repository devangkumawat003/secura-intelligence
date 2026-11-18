/**
 * Technology partners from the Secura integrations page (S-local-58, owner 18 Nov 2026). Delegated-approver intake,
 * run on a person's instruction; every decision is printed. Sibling of partners-from-website.mts, same matching.
 *   1. https://secura.flytbase.com/integrations drops its integrations list in our cleaner (it is in the logo strip's hover
 *      labels, "Name · Category"). The labels are taken from the page's HTML, entities decoded, in page order, and saved
 *      as pasted text with the page address (saveTextSource, owner decision 9; --write only).
 *   2. parseIntegrationLabels: one technology partner per name; the category goes in the partner notes.
 *   3. Each name is matched: an existing partner account with the same name links; a candidate scoring 0.4 or more
 *      (top_account_matches) is never linked automatically and is held for the owner; otherwise the name becomes a
 *      mention on the saved text (quote-checked) and create_account() makes the account from it (the mention's words
 *      become an alias when the account name differs, e.g. "Milestone" → Milestone Systems, owner 18 Nov 2026).
 *   4. add_partner(technology) with the saved item. No AI call is made.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/partners-from-integrations.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const URL = "https://secura.flytbase.com/integrations";
const WRITE = process.argv.includes("--write");
/** Account names that differ from the page's words, set by the owner (the company's legal name). */
const ACCOUNT_NAME: Record<string, string> = { Milestone: "Milestone Systems" };

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { integrationLabelsFromHtml, parseIntegrationLabels, decodeEntities, accountKindFor, PARTNER_ACCOUNT_KINDS } = await import("@/modules/partners");
const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const { createOrganisationAction } = await import("@/modules/evidence/server/resolve/actions");

const say = (s: string) => console.log(s);

const res = await fetch(URL, { headers: { "User-Agent": "Mozilla/5.0 (compatible; SecuraResearch/1.0)" } });
if (!res.ok) throw new Error(`${URL}: HTTP ${res.status}`);
const html = await res.text();
const title = decodeEntities(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? URL);
const labels = integrationLabelsFromHtml(html);
if (!labels.length) throw new Error("no hover labels found on the page: stop, nothing saved");
let text = `${title}\n${URL}\n\n${labels.join("\n")}`;
let itemId: string | null = null;
if (WRITE) {
  const saved = await saveTextSource({ kind: "pasted_text", text, capturedFrom: URL, title: `${title} (integrations list from the page's logo labels)`, tier: "primary", isPrimaryPublisher: true });
  if (!saved.ok) throw new Error(`save: ${saved.message}`);
  itemId = saved.itemId;
  text = saved.text;
  say(`PAGE ${saved.created ? "saved" : "already saved"} as pasted text [${itemId}] from ${URL} · ${labels.length} labels · ${text.length} chars`);
} else say(`PAGE fetched (not saved, dry run) ${URL} · ${labels.length} labels`);

const parsed = parseIntegrationLabels(text);
say(`PARSED ${parsed.partners.length} technology partners from ${labels.length} labels (the strip repeats names; each counts once)`);
for (const u of parsed.unparsed) say(`HEADER line (not a label): "${u}"`);

const kinds = PARTNER_ACCOUNT_KINDS as readonly string[];
const n = { linked: 0, created: 0, held: 0, partnersAdded: 0, failed: 0 };
const held: string[] = [];

for (const p of parsed.partners) {
  const accountName = ACCOUNT_NAME[p.name] ?? p.name;
  const label = `${p.name}${accountName !== p.name ? ` (account name "${accountName}")` : ""} (${p.category}${p.otherCategories.length ? `; also ${p.otherCategories.join(", ")}` : ""}; listed ${p.times}×)`;
  if (!checkQuote({ pageText: text, quote: p.label }).found) { say(`SKIP ${label}: label not in the saved text`); n.failed++; continue; }
  // 1. An account of a partner kind with exactly this name (the page's words or the owner's account name).
  const names = [...new Set([p.name, accountName])];
  const same = (await Promise.all(names.map(async (nm) => (await db.from("account").select("id, kind, canonical_name").ilike("canonical_name", nm).is("merged_into_id", null).limit(5)).data ?? []))).flat();
  const partnerSame = same.filter((a) => kinds.includes(a.kind));
  let accountId: string | null = partnerSame.length === 1 ? partnerSame[0]!.id : null; // length checked
  if (accountId) { say(`LINK ${label} → existing account "${partnerSame[0]!.canonical_name}" [${accountId}] (same name)`); n.linked++; } // length checked
  else {
    // 2. Similar names: never linked automatically from 0.4 up; the owner decides.
    let best: { account_id: string; canonical_name: string; score: number } | undefined;
    for (const nm of names) {
      const { data: tm, error } = await db.rpc("top_account_matches", { p_name: nm, p_limit: 3 });
      if (error) { say(`FAIL ${label}: match lookup: ${error.message}`); break; }
      const top = (tm ?? [])[0];
      if (top && (!best || Number(top.score) > Number(best.score))) best = top;
    }
    if (best && Number(best.score) >= 0.4) {
      const line = `HOLD ${label}: similar existing account "${best.canonical_name}" [${best.account_id}] score ${Number(best.score).toFixed(2)}${same.length ? `; same-name account kinds: ${same.map((a) => a.kind).join(", ")}` : ""}`;
      say(line); held.push(line); n.held++; continue;
    }
    if (!WRITE) {
      say(`CREATE ${label}: no account scores 0.4 or more${best ? ` (best "${best.canonical_name}" ${Number(best.score).toFixed(2)})` : ""} → new ${accountKindFor("technology")} account "${accountName}"`);
      n.created++; continue;
    }
    // 3. Mentions before records: the name on the saved text, then create_account() from that mention.
    const hit = checkQuote({ pageText: text, quote: p.label });
    if (!hit.found) { say(`SKIP ${label}: the label is not in the saved text`); continue; }
    const start = hit.start, end = hit.start + p.name.length; // the name is the label's first words
    const { prefix, suffix } = mentionContext(text, start, end);
    const { data: m, error: mErr } = await db.rpc("add_mention", { p_entity_kind: "account", p_raw_text: text.slice(start, end), p_source_item_id: itemId!, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: {} }); // itemId set in --write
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
      say(`LINK ${label} → "${acc.canonical_name}" [${accountId}] (matched automatically)`); n.linked++;
    } else {
      const r = await createOrganisationAction({ mentionId: row.mention_id, kind: accountKindFor("technology"), canonicalName: accountName });
      if (!r.ok) { say(`FAIL ${label}: create_account: ${r.message}`); n.failed++; continue; }
      const { data: mm } = await db.from("mention").select("resolved_account_id").eq("id", row.mention_id).single();
      accountId = mm?.resolved_account_id ?? null;
      if (!accountId) { say(`FAIL ${label}: account not found after create`); n.failed++; continue; }
      say(`CREATE ${label} → "${accountName}" [${accountId}]`); n.created++;
    }
  }
  if (!WRITE || !accountId) continue;
  const notes = `Secura integrations page: ${p.category}${p.otherCategories.length ? `; also ${p.otherCategories.join(", ")}` : ""}`;
  const { error: pErr } = await db.rpc("add_partner", { p_account_id: accountId, p_partner_type: "technology", p_website_item_id: itemId!, p_notes: notes }); // itemId set in --write
  if (pErr) { say(`FAIL partner ${p.name}: ${pErr.message}`); n.failed++; continue; }
  n.partnersAdded++;
}

say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${parsed.partners.length} technology partners on the page · linked to an existing account ${n.linked} · ${WRITE ? "created" : "would create"} ${n.created} · held for the owner ${n.held} · partner rows ${WRITE ? `written ${n.partnersAdded}` : "not written (dry run)"} · skipped/failed ${n.failed}`);
if (held.length) say(`\nHELD FOR THE OWNER (0.4 or more, never linked automatically):\n${held.join("\n")}`);
process.exit(0);
