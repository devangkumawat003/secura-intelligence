/**
 * Events and buying-committee people from saved pages into the app (owner, 3 Nov 2026: "add the events data to the app and
 * link them properly"). Every record goes through the app's own actions, signed in as the delegated test approver:
 *   event   : the event name on a saved page → add_mention → series + edition (addEventFromSource); dates only where the
 *             page states them (setEditionDatesAction)
 *   person  : the name on a saved page → add_mention → link to the existing person, or create_person + add_employment
 *             with the title in the page's words; "verified now" only when the page is ≤ 12 months old
 *   appears : person × edition × role × topic (add_appearance) with its proof (S-local-63): the page ("item") and the
 *             words that name the person and show the role ("words"), quote-checked; with no words, the person's own
 *             page and the words around their name. Every row is written Pending review.
 *   present : account × edition × role, with the page and its words (quote-checked), Pending review
 * Nothing is invented: each quote must be on its page or the row is skipped and reported.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-events-people.mts <data.json> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Ev = { key: string; item: string; name: string; join?: boolean; year?: number; city?: string; country?: string; start?: string; end?: string };
type Pe = { key: string; item: string; name: string; fullName: string; country?: string; account?: string; titleWords?: string; title?: string; verified: boolean };
type Ap = { person: string; event: string; role: "speaker" | "panellist" | "attendee" | "exhibitor" | "organiser"; topic?: string; item?: string; words?: string }; // item + words: S-local-63
type Pr = { event: string; account: string; country?: string; role: "exhibitor" | "presenter" | "delegation" | "sponsor" | "organiser"; item: string; words: string }; // organiser: S-local-58
const SPEAKER_ROLES = new Set<string>(["speaker", "panellist"]);
const [file = "", ...flags] = process.argv.slice(2);
const WRITE = flags.includes("--write");
const data: { events: Ev[]; people: Pe[]; appearances: Ap[]; presences: Pr[] } = JSON.parse(fs.readFileSync(file, "utf8"));

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");
const { addEventFromSource } = await import("@/modules/evidence/server/capture/event");
const { createPersonAction } = await import("@/modules/evidence/server/resolve/actions");
const { setEditionDatesAction } = await import("@/modules/events/server/reach-actions");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { wordsAroundName } = await import("@/modules/events");

const texts = new Map<string, string>();
async function itemId(prefix: string): Promise<string> {
  if (prefix.length === 36) return prefix;
  // PostgREST can't LIKE a uuid: look the prefix up as a range on the id. Retry on a database error (18 Nov 2026:
  // under parallel load a failed read came back as "0 matches" and silently skipped whole events).
  const lo = `${prefix}${"0".repeat(8 - prefix.length)}-0000-0000-0000-000000000000`;
  const hi = `${prefix}${"f".repeat(8 - prefix.length)}-ffff-ffff-ffff-ffffffffffff`;
  for (let attempt = 1; ; attempt++) {
    const { data: r2, error } = await db.from("source_item").select("id").gte("id", lo).lte("id", hi).limit(2);
    if (error) {
      if (attempt < 4) { await new Promise((r) => setTimeout(r, 1500 * attempt)); continue; }
      throw new Error(`page ${prefix}: lookup failed: ${error.message}`);
    }
    if (r2?.length !== 1 || !r2[0]) throw new Error(`page ${prefix}: ${r2?.length ?? 0} matches`);
    return r2[0].id;
  }
}
async function textOf(id: string): Promise<string> {
  if (texts.has(id)) return texts.get(id)!; // set just above
  const { data: it } = await db.from("source_item").select("snapshot_path").eq("id", id).single();
  const t = (await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? "";
  texts.set(id, t);
  return t;
}
async function accountId(name: string, country?: string): Promise<string> {
  const { data: a } = await db.from("account").select("id, country_code").eq("canonical_name", name).is("merged_into_id", null).limit(200);
  // The same canonical name can exist in several countries (e.g. "Civil Protection"): prefer the one in COUNTRY.
  const inCountry = (a ?? []).filter((r) => r.country_code === (country ?? process.env.COUNTRY ?? "be").toUpperCase());
  const pick = a?.length === 1 ? a : inCountry;
  if (pick?.length !== 1 || !pick[0]) throw new Error(`account "${name}": ${a?.length ?? 0} matches`);
  return pick[0].id;
}

const report: string[] = [];
const editions = new Map<string, string>();
const persons = new Map<string, string>();

// FlytBase / NestGen is us, never a research row (owner, 23 Nov 2026: "remove nestgen from our events list that is our own event").
const OURS = /nestgen|flytbase/i;
for (const e of data.events) {
  if (OURS.test(e.name ?? "")) { report.push(`SKIP event ${e.key}: our own event (FlytBase / NestGen)`); continue; }
  const id = await itemId(e.item);
  const t = await textOf(id);
  if (!checkQuote({ pageText: t, quote: e.name }).found) { report.push(`SKIP event ${e.key}: "${e.name}" not on page ${e.item}`); continue; }
  // Guard (18 Nov 2026, Norway): the app joins a strong fuzzy match (score ≥ 0.6) to an existing series, so
  // "Brannkonferansen" landed on BRANNVESENKONFERANSEN. A join to a series with a different name needs "join": true.
  const norm = (x: string) => x.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\b(19|20)\d{2}\b/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const { data: tm } = await db.rpc("top_event_matches", { p_name: e.name.replace(/\b(19|20)\d{2}\b/g, "").trim(), p_year: e.year ?? undefined, p_limit: 3 });
  const best = ((tm ?? []) as { series_name: string; score: number }[]).find((m) => Number(m.score) >= 0.6);
  if (best && norm(best.series_name) !== norm(e.name) && !e.join) {
    report.push(`${WRITE ? "SKIP" : "CHECK"} event ${e.key}: "${e.name}" would join the existing series "${best.series_name}" (score ${Number(best.score).toFixed(2)}). Same event → add "join": true; different event → rename to the page's fuller name`);
    continue;
  }
  if (!WRITE) { report.push(`event ${e.key}: "${e.name}" ${e.year ?? ""} ${e.city ?? ""} ${e.start ? `${e.start}→${e.end ?? e.start}` : "(no dates on the page)"}`); continue; }
  const r = await addEventFromSource({ itemId: id, text: t, eventName: e.name, year: e.year, city: e.city, country: e.country });
  if (!r.ok) { report.push(`FAIL event ${e.key}: ${r.message}`); continue; }
  editions.set(e.key, r.editionId);
  let dates = "";
  if (e.start) {
    const d = await setEditionDatesAction({ editionId: r.editionId, start: e.start, end: e.end, city: e.city });
    dates = d.ok ? ` · dates ${e.start}→${e.end ?? e.start}` : ` · dates NOT set: ${d.message}`;
  }
  report.push(`${r.created ? "ADDED" : "FOUND"} event ${r.editionLabel}${dates}`);
}

for (const p of data.people) {
  const id = await itemId(p.item);
  const t = await textOf(id);
  const hit = checkQuote({ pageText: t, quote: p.name });
  if (!hit.found) { report.push(`SKIP person ${p.key}: "${p.name}" not on page ${p.item}`); continue; }
  if (p.titleWords && !checkQuote({ pageText: t, quote: p.titleWords }).found) { report.push(`SKIP person ${p.key}: title words not on page`); continue; }
  const { data: existing } = await db.from("person").select("id, full_name").ilike("full_name", p.fullName).is("merged_into_id", null).limit(2);
  if (!WRITE) {
    report.push(`person ${p.fullName}: ${existing?.length ? "EXISTS → link" : "new"}${p.account ? ` @ ${p.account} as "${p.title}"` : " (no agency on the page)"}${p.verified ? " · verified now" : " · not verified (page older or undated)"}`);
    continue;
  }
  const { prefix, suffix } = mentionContext(t, hit.start, hit.end);
  const { data: m, error } = await db.rpc("add_mention", { p_entity_kind: "person", p_raw_text: t.slice(hit.start, hit.end), p_source_item_id: id, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: {} });
  const row = m?.[0];
  if (error || !row) { report.push(`FAIL person ${p.key}: ${error?.message ?? "no mention"}`); continue; }
  if (row.resolution === "auto_linked" && row.resolved_id) { persons.set(p.key, row.resolved_id); report.push(`LINKED ${p.fullName} (matched automatically)`); continue; }
  const linkedId = row.resolution === "auto_linked" ? row.resolved_id : existing?.length === 1 ? existing[0]?.id : null;
  if (linkedId && row.resolution !== "auto_linked") {
    const l = await db.rpc("link_mention", { p_mention_id: row.mention_id, p_target_id: linkedId });
    if (l.error) { report.push(`FAIL link ${p.key}: ${l.error.message}`); continue; }
  }
  if (linkedId) {
    persons.set(p.key, linkedId);
    let job = "";
    if (p.account) {
      // An existing person named at an agency on this page: add that job unless they already hold one there.
      const acc = await accountId(p.account, p.country);
      const { data: jobs } = await db.from("employment").select("id").eq("person_id", linkedId).eq("account_id", acc).is("end_date", null);
      if (!jobs?.length) {
        const j = await db.rpc("add_employment", { p_person_id: linkedId, p_account_id: acc, p_title: p.title, p_last_verified_at: p.verified ? new Date().toISOString() : undefined });
        job = j.error ? ` · job NOT added: ${j.error.message}` : ` · job added @ ${p.account} as "${p.title}"`;
      } else job = ` · already works @ ${p.account}`;
    }
    report.push(`LINKED ${p.fullName} (existing contact)${job}`); continue;
  }
  const r = await createPersonAction({
    mentionId: row.mention_id, fullName: p.fullName, country: (p.country ?? process.env.COUNTRY ?? "be").toUpperCase(),
    reason: "Named on a saved event or agency page (buying committee research, owner 3 Nov 2026)",
    employment: p.account ? { accountId: await accountId(p.account, p.country), title: p.title, verifiedNow: p.verified } : undefined,
  });
  if (!r.ok) { report.push(`FAIL person ${p.key}: ${r.message}`); continue; }
  const { data: np } = await db.from("person").select("id").eq("full_name", p.fullName).order("created_at", { ascending: false }).limit(1);
  if (np?.[0]) persons.set(p.key, np[0].id);
  report.push(`ADDED ${p.fullName}${p.account ? ` @ ${p.account} as "${p.title}"${p.verified ? " (verified now)" : ""}` : ""}`);
}

/**
 * The proof of one appearance (S-local-63): the given page and words, quote-checked; else the person's own page and the
 * words around their name. Null when neither is on its page (the row is skipped and reported).
 */
async function appearanceProof(a: Ap): Promise<{ item: string; words: string; fallback: boolean } | null> {
  if (a.words) {
    const pe = data.people.find((x) => x.key === a.person);
    const id = await itemId(a.item ?? pe?.item ?? "");
    return checkQuote({ pageText: await textOf(id), quote: a.words }).found ? { item: id, words: a.words.trim(), fallback: false } : null;
  }
  const pe = data.people.find((x) => x.key === a.person);
  if (!pe) return null;
  const id = await itemId(pe.item);
  const t = await textOf(id);
  const hit = checkQuote({ pageText: t, quote: pe.name });
  if (!hit.found) return null;
  const words = wordsAroundName(t, hit.start, hit.end);
  return words && checkQuote({ pageText: t, quote: words }).found ? { item: id, words, fallback: true } : null;
}

for (const a of data.appearances) {
  const proof = await appearanceProof(a);
  if (!proof) { report.push(`SKIP appearance ${a.person} @ ${a.event}: words not on page`); continue; }
  const how = proof.fallback ? " (words around the name on the person's page)" : "";
  if (!WRITE) { report.push(`appearance ${a.person} @ ${a.event} as ${a.role}${a.topic ? `: ${a.topic}` : ""} · "${proof.words.slice(0, 70)}"${how}`); continue; }
  const pid = persons.get(a.person), eid = editions.get(a.event);
  if (!pid || !eid) { report.push(`SKIP appearance ${a.person} @ ${a.event}: ${!pid ? "person" : "event"} missing`); continue; }
  const { error } = await db.rpc("add_appearance", { p_person_id: pid, p_edition_id: eid, p_role: a.role, p_topic: a.topic, p_source_item_id: proof.item, p_words: proof.words, // Owner, 19 Nov 2026: scraped speaker lists are accepted as they load, no Keep step.
    p_review_status: SPEAKER_ROLES.has(a.role) ? "kept" : "pending" });
  report.push(error ? `FAIL appearance ${a.person} @ ${a.event}: ${error.message}` : `ADDED appearance ${a.person} @ ${a.event} as ${a.role} (pending review)${how}`);
}

for (const pr of data.presences) {
  const id = await itemId(pr.item);
  const ok = checkQuote({ pageText: await textOf(id), quote: pr.words }).found;
  if (!ok) { report.push(`SKIP presence ${pr.account} @ ${pr.event}: words not on page`); continue; }
  if (!WRITE) { report.push(`presence ${pr.account} @ ${pr.event} as ${pr.role}: "${pr.words.slice(0, 70)}"`); continue; }
  const eid = editions.get(pr.event);
  if (!eid) { report.push(`SKIP presence ${pr.account} @ ${pr.event}: event missing`); continue; }
  // Words checked above (checkQuote); written Pending review (S-local-63).
  const { error } = await db.rpc("add_event_presence", { p_account_id: await accountId(pr.account, pr.country), p_edition_id: eid, p_role: pr.role, p_source_item_id: id, p_words: pr.words.trim(), p_review_status: "pending" });
  report.push(error ? `FAIL presence ${pr.account} @ ${pr.event}: ${error.message}` : `ADDED presence ${pr.account} @ ${pr.event} as ${pr.role} (pending review)`);
}

console.log((WRITE ? "WRITE" : "DRY RUN") + "\n" + report.join("\n"));
process.exit(0);
