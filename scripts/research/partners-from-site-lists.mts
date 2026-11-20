/**
 * Technology partners under the owner's rule (18 Nov 2026): "websites partner page and the software integrations page
 * those are our partners also from the hardware page on website only the drones, docks, ground robots count as partners".
 * Delegated-approver intake, run on a person's instruction; every decision is printed. Same matching as
 * partners-from-integrations.mts. No AI call is made. Nothing is deleted.
 *   A. Software integrations: the saved hover labels of https://secura.flytbase.com/integrations (pasted text
 *      80747be7-7cf4-48fe-a819-176f7200c677), only labels whose category is a software category (isSoftwareCategory).
 *      A name the hardware page lists only under Payloads is left out (AVSS: parachutes, not a drone, dock or robot).
 *   B. Hardware makers: https://secura.flytbase.com/supported-hardware, only its Drones, Docks and Robots ("Ground
 *      Robots") lists, read from the page's embedded Next.js data and saved as pasted text with the page address
 *      (--write only). One maker per brand (DJI is in Drones and Docks: one row).
 *   Each company: already a partner → unchanged; an account of a partner kind with the same name → add_partner; a
 *   candidate scoring 0.4 or more → held for the owner, never linked; otherwise its words become a mention on the saved
 *   text (quote-checked), create_account() (kind vendor) from the mention, then add_partner(technology).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/partners-from-site-lists.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const SOFTWARE_ITEM = "80747be7-7cf4-48fe-a819-176f7200c677";
const HW_URL = "https://secura.flytbase.com/supported-hardware";
const WRITE = process.argv.includes("--write");
/** FlytBase is us (owner, 18 Nov 2026): never a partner. */
const NEVER = /^flytbase\b/i;
/** Account names that differ from the page's words, set by the owner (as in partners-from-integrations.mts). */
const ACCOUNT_NAME: Record<string, string> = { Milestone: "Milestone Systems" };

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const P = await import("@/modules/partners");
const { checkQuote } = await import("@/modules/extraction");
const { readSnapshot } = await import("@/modules/extraction/server");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const { createOrganisationAction } = await import("@/modules/evidence/server/resolve/actions");
const say = (s: string) => console.log(s);

// --- B first (the payloads list decides AVSS). The hardware page and its lists.
const res = await fetch(HW_URL, { headers: { "User-Agent": "Mozilla/5.0 (compatible; SecuraResearch/1.0)" } });
if (!res.ok) throw new Error(`${HW_URL}: HTTP ${res.status}`);
const html = await res.text();
const hwTitle = P.decodeEntities(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? HW_URL);
const flight = P.flightTextFromHtml(html);
const lists = P.hardwareListsFromFlight(flight, P.PARTNER_HARDWARE_LISTS.map((l) => l.id));
if (lists.length !== P.PARTNER_HARDWARE_LISTS.length) throw new Error(`found ${lists.map((l) => l.id).join(", ")}; expected drones, docks, robots: stop, nothing saved`);
const payloads = P.hardwareListsFromFlight(flight, ["payloads"])[0];
const payloadBrands = new Set((payloads?.items ?? []).map((i) => i.brand.toLowerCase()));
const notesWord = new Map(lists.map((l) => [l.name, P.PARTNER_HARDWARE_LISTS.find((x) => x.id === l.id)!.notes])); // ids come from the list
let hwText = P.hardwareText(hwTitle, HW_URL, lists);
let hwItem: string | null = null;
if (WRITE) {
  const saved = await saveTextSource({ kind: "pasted_text", text: hwText, capturedFrom: HW_URL, title: `${hwTitle} (Drones, Docks and Robots lists from the page's data)`, tier: "primary", isPrimaryPublisher: true });
  if (!saved.ok) throw new Error(`save: ${saved.message}`);
  hwItem = saved.itemId;
  hwText = saved.text;
  say(`HARDWARE PAGE ${saved.created ? "saved" : "already saved"} as pasted text [${hwItem}] from ${HW_URL} · ${hwText.length} chars`);
} else say(`HARDWARE PAGE fetched (not saved, dry run) ${HW_URL}`);
for (const l of lists) say(`  list "${l.name}": ${l.items.map((i) => `${i.brand} · ${i.name}`).join(" | ")}`);
const hw = P.parseHardwareText(hwText, lists.map((l) => l.name));

// --- A. The saved integrations labels.
const { data: si } = await db.from("source_item").select("id, snapshot_path").eq("id", SOFTWARE_ITEM).single();
const swText = (await readSnapshot(db as never, si?.snapshot_path ?? null)) ?? "";
if (!swText) throw new Error(`saved integrations text ${SOFTWARE_ITEM} not readable`);
const sw = P.parseIntegrationLabels(swText);

type Pick = { name: string; quote: string; text: string; itemId: string | null; notes: string; from: string };
const picks: Pick[] = [];
const out: string[] = [];
for (const p of sw.partners) {
  if (!P.isSoftwareCategory(p.category)) { out.push(`LEAVE OUT ${p.name} (integrations: ${p.category}): not a software category`); continue; }
  if (NEVER.test(p.name)) { out.push(`LEAVE OUT ${p.name}: FlytBase is us`); continue; }
  if (payloadBrands.has(p.name.toLowerCase()) && !hw.makers.some((m) => m.brand.toLowerCase() === p.name.toLowerCase())) {
    out.push(`LEAVE OUT ${p.name} (integrations: ${p.category}): the hardware page lists it under "${payloads?.name}" (${payloads?.items.filter((i) => i.brand.toLowerCase() === p.name.toLowerCase()).map((i) => i.name).join("; ") || "payload"}), not a drone, dock or robot`);
    continue;
  }
  picks.push({ name: p.name, quote: p.label, text: swText, itemId: SOFTWARE_ITEM, notes: `Secura integrations page: ${p.category}${p.otherCategories.length ? `; also ${p.otherCategories.join(", ")}` : ""}`, from: `integrations, ${p.category}` });
}
for (const m of hw.makers) {
  if (NEVER.test(m.brand)) { out.push(`LEAVE OUT ${m.brand}: FlytBase is us`); continue; }
  const dup = picks.find((x) => x.name.toLowerCase() === m.brand.toLowerCase());
  const notes = `Secura supported hardware: ${m.lists.map((l) => notesWord.get(l) ?? l).join(", ")}`;
  if (dup) { dup.notes += `; ${notes}`; continue; } // one row per company
  picks.push({ name: m.brand, quote: m.line, text: hwText, itemId: hwItem, notes, from: `hardware, ${m.lists.join(" + ")} (${m.models.join(", ")})` });
}
say(`\nSOFTWARE ${sw.partners.length} names on the saved integrations labels · HARDWARE ${hw.makers.length} makers in the three lists · ${picks.length} companies count`);
for (const l of out) say(l);
say("");

const kinds = P.PARTNER_ACCOUNT_KINDS as readonly string[];
const n = { already: 0, linked: 0, created: 0, held: 0, written: 0, failed: 0 };
const held: string[] = [];
for (const p of picks) {
  const label = `${p.name} (${p.from})`;
  if (!checkQuote({ pageText: p.text, quote: p.quote }).found) { say(`SKIP ${label}: "${p.quote}" not in the saved text`); n.failed++; continue; }
  const same = ((await db.from("account").select("id, kind, canonical_name").ilike("canonical_name", ACCOUNT_NAME[p.name] ?? p.name).is("merged_into_id", null).limit(5)).data ?? []);
  const partnerSame = same.filter((a) => kinds.includes(a.kind));
  let accountId: string | null = partnerSame.length === 1 ? partnerSame[0]!.id : null; // length checked
  if (accountId) {
    const { data: ex } = await db.from("partner").select("id, notes").eq("account_id", accountId).maybeSingle();
    if (ex) { say(`ALREADY ${label}: "${partnerSame[0]!.canonical_name}" is on the Partners list (${ex.notes ?? "no notes"}); unchanged`); n.already++; continue; } // length checked
    say(`LINK ${label} → existing account "${partnerSame[0]!.canonical_name}" [${accountId}] (same name)`); n.linked++; // length checked
  } else {
    const { data: tm, error } = await db.rpc("top_account_matches", { p_name: p.name, p_limit: 3 });
    if (error) { say(`FAIL ${label}: match lookup: ${error.message}`); n.failed++; continue; }
    const best = (tm ?? [])[0];
    if (best && Number(best.score) >= 0.4) {
      const line = `HOLD ${label}: similar existing account "${best.canonical_name}" [${best.account_id}] score ${Number(best.score).toFixed(2)}`;
      say(line); held.push(line); n.held++; continue;
    }
    if (!WRITE) { say(`CREATE ${label}: no account scores 0.4 or more${best ? ` (best "${best.canonical_name}" ${Number(best.score).toFixed(2)})` : ""} → new vendor account "${p.name}"`); n.created++; continue; }
    const hit = checkQuote({ pageText: p.text, quote: p.quote });
    const start = hit.found ? hit.start : -1, end = start + p.name.length; // the name is the line's first words
    const { prefix, suffix } = mentionContext(p.text, start, end);
    const { data: m, error: mErr } = await db.rpc("add_mention", { p_entity_kind: "account", p_raw_text: p.text.slice(start, end), p_source_item_id: p.itemId!, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: {} }); // itemId set in --write
    const row = m?.[0];
    if (mErr || !row) { say(`FAIL ${label}: mention: ${mErr?.message ?? "no row"}`); n.failed++; continue; }
    if (row.resolution === "dismissed") { say(`SKIP ${label}: the name is blocked`); n.failed++; continue; }
    if (row.resolution === "auto_linked" && row.resolved_id) {
      const line = `HOLD ${label}: the name linked itself to account [${row.resolved_id}]; mention ${row.mention_id} left for Match review`;
      say(line); held.push(line); n.held++; continue;
    }
    const r = await createOrganisationAction({ mentionId: row.mention_id, kind: P.accountKindFor("technology"), canonicalName: p.name });
    if (!r.ok) { say(`FAIL ${label}: create_account: ${r.message}`); n.failed++; continue; }
    const { data: mm } = await db.from("mention").select("resolved_account_id").eq("id", row.mention_id).single();
    accountId = mm?.resolved_account_id ?? null;
    if (!accountId) { say(`FAIL ${label}: account not found after create`); n.failed++; continue; }
    say(`CREATE ${label} → "${p.name}" [${accountId}] from mention ${row.mention_id}`); n.created++;
  }
  say(`  notes: "${p.notes}" · page ${p.itemId ?? "(hardware text, saved on --write)"}`);
  if (!WRITE || !accountId) continue;
  const { error: pErr } = await db.rpc("add_partner", { p_account_id: accountId, p_partner_type: "technology", p_website_item_id: p.itemId!, p_notes: p.notes }); // itemId set in --write
  if (pErr) { say(`FAIL partner ${p.name}: ${pErr.message}`); n.failed++; continue; }
  n.written++;
}
const { count } = await db.from("partner").select("id", { count: "exact", head: true });
say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${picks.length} companies count · already partners ${n.already} · linked to an existing account ${n.linked} · ${WRITE ? "created" : "would create"} ${n.created} · held ${n.held} · partner rows ${WRITE ? `written ${n.written}` : "not written (dry run)"} · skipped/failed ${n.failed} · partner rows now ${count}`);
if (held.length) say(`\nHELD FOR THE OWNER (0.4 or more, never linked automatically):\n${held.join("\n")}`);
process.exit(0);
