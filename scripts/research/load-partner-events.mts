/**
 * Partner events into the app (S-local-58, owner 18 Nov 2026: "where do our partners go", Milestone first). Reads
 * docs/research/partners/<partner>-events.json:
 *   { partner, events: [{ key, item, name, year, start, end, city, country, role, words, booth,
 *                         people: [{ fullName, title, titleWords, role, topic, item, words }], status }] }
 * and writes, signed in as the delegated test approver, through the app's own actions:
 *   event    : the event name on the saved page → series + edition (addEventFromSource); dates only where given
 *              (setEditionDatesAction). Same join guard as load-events-people.mts: a strong fuzzy match to a series
 *              with another name is held unless the event says "join": true.
 *   presence : the partner account × edition × role (exhibitor, presenter, delegation, sponsor, organiser) with the
 *              page and its words (quote-checked), written Pending review (S-local-63).
 *   people   : each name on the page → the existing person, or add_mention + createPersonAction with a job at the
 *              partner in the page's title words; then add_appearance (speaker, panellist, attendee, exhibitor,
 *              organiser) with the topic and its proof (S-local-63): the person's "words" (naming them and showing the
 *              role) on their page or the event's pages, else the words around their name on the page that names
 *              them; quote-checked; written Pending review.
 * Every word is quote-checked against its saved page; a miss skips the row and is reported. Nothing is invented.
 * Second pages: an event's "otherItems" may hold its presence words or names; a person's own "item" is the page that
 * names them (their name and title words are checked there, and their mention is made there).
 * Roles (researchEventRoles): exhibitor, organiser, sponsor, delegation → presence; "speaker" → the person's appearance,
 * plus a presenter presence only with "partnerPresents": true; other roles (participant, award winner) are listed, not
 * loaded. People: speaker/panellist → appearance; other page roles (spokesperson…) → contact at the partner only. A
 * same-name person with no job at the partner is held, never linked or duplicated.
 * Events with status "skip" or "rejected" are left out. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-partner-events.mts <file.json> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { PresenceRole } from "@/modules/events";

type Person = { fullName: string; title?: string; titleWords?: string; role: string; topic?: string; /** the page that names this person, when not the event page */ item?: string; /** S-local-63: the words naming the person and showing the role (on `item` or the event's pages) */ words?: string };
type Ev = { key: string; item: string; name: string; join?: boolean; year?: number; start?: string; end?: string; city?: string; country?: string; role?: string; words?: string; booth?: string; people?: Person[]; status?: string; /** second pages for the same edition (presence words or names may be there) */ otherItems?: string[]; /** the page says the partner itself presents (a "presenter" presence) */ partnerPresents?: boolean; /** a distinct event whose name scores close to another series: always its own series */ newSeries?: boolean; /** the same event as this existing series (exact series name), named differently on this page */ joinSeries?: string };
const SPEAKER_ROLES = new Set<string>(["speaker", "panellist"]);
const [file = "", ...flags] = process.argv.slice(2);
const WRITE = flags.includes("--write");
if (!file) throw new Error("usage: load-partner-events.mts <docs/research/partners/<partner>-events.json> [--write]");
const data: { partner: string; events: Ev[] } = JSON.parse(fs.readFileSync(file, "utf8"));

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");
const { researchEventRoles, researchAppearanceRole } = await import("@/modules/partners");
const { addEventFromSource } = await import("@/modules/evidence/server/capture/event");
const { createPersonAction } = await import("@/modules/evidence/server/resolve/actions");
const { setEditionDatesAction } = await import("@/modules/events/server/reach-actions");
const { wordsAroundName } = await import("@/modules/events");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { splitEventYear } = await import("@/modules/evidence/server/resolve/context");

const report: string[] = [];
const say = (s: string) => report.push(s);

// The partner: exactly one partner row whose account has this name.
const { data: pr, error: pErr } = await db.from("partner").select("id, account_id, account:account!partner_account_id_fkey(canonical_name, country_code)").limit(1000);
if (pErr) throw new Error(`partners: ${pErr.message}`);
const partners = ((pr ?? []) as unknown as Array<{ id: string; account_id: string; account: { canonical_name: string; country_code: string | null } | null }>).filter(
  (p) => (p.account?.canonical_name ?? "").toLowerCase() === data.partner.trim().toLowerCase(),
);
// A dry run may go ahead without the partner row (to check pages and names before the partner is added); a write may not.
if (partners.length > 1 || (partners.length === 0 && WRITE)) throw new Error(`partner "${data.partner}": ${partners.length} partner rows with that name (add it with partners-from-website/crm first)`);
const partner = partners[0] ?? { id: "", account_id: "00000000-0000-0000-0000-000000000000", account: null };
say(partners[0] ? `partner ${data.partner} → account [${partner.account_id}]` : `NOTE partner "${data.partner}" is not in the app yet: dry run only; every person counts as new unless a same-name person exists`);

const texts = new Map<string, string>();
async function itemId(prefix: string): Promise<string> {
  if (prefix.length === 36) return prefix;
  const lo = `${prefix}${"0".repeat(8 - prefix.length)}-0000-0000-0000-000000000000`;
  const hi = `${prefix}${"f".repeat(8 - prefix.length)}-ffff-ffff-ffff-ffffffffffff`;
  const { data: r, error } = await db.from("source_item").select("id").gte("id", lo).lte("id", hi).limit(2);
  if (error) throw new Error(`page ${prefix}: lookup failed: ${error.message}`);
  if (r?.length !== 1 || !r[0]) throw new Error(`page ${prefix}: ${r?.length ?? 0} matches`);
  return r[0].id;
}
async function textOf(id: string): Promise<string> {
  const known = texts.get(id);
  if (known !== undefined) return known;
  const { data: it } = await db.from("source_item").select("snapshot_path").eq("id", id).single();
  const t = (await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? "";
  texts.set(id, t);
  return t;
}
const norm = (x: string) => x.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\b(19|20)\d{2}\b/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

const joinedNames = new Set<string>();
const madeNew = new Map<string, string>(); // dry run: norm(name) → first event key that would create the person
const tally = { events: 0, eventsNew: 0, eventsJoined: 0, presences: {} as Record<string, number>, peopleNew: 0, peopleLinked: 0, appearances: {} as Record<string, number>, contactsOnly: 0, held: 0, skipped: 0 };
const leftOut: string[] = [];
const held: string[] = [];
const bump = (o: Record<string, number>, k: string) => { o[k] = (o[k] ?? 0) + 1; };

// A person already at the partner (any spelling with the same letters once accents are dropped), else a same-name
// person elsewhere (held: never linked or duplicated automatically), else none.
async function personAtPartner(fullName: string): Promise<{ id: string | null; elsewhere: string | null }> {
  const { data: jobs } = await db.from("employment").select("person_id, person:person!employment_person_id_fkey(full_name, merged_into_id)").eq("account_id", partner.account_id).limit(1000);
  const mine = ((jobs ?? []) as unknown as Array<{ person_id: string; person: { full_name: string; merged_into_id: string | null } | null }>).find(
    (j) => j.person && !j.person.merged_into_id && norm(j.person.full_name) === norm(fullName),
  );
  if (mine) return { id: mine.person_id, elsewhere: null };
  const { data: ex } = await db.from("person").select("id, full_name").ilike("full_name", fullName).is("merged_into_id", null).limit(2);
  return { id: null, elsewhere: ex?.[0] ? `${ex[0].full_name} [${ex[0].id}]` : null };
}

// newSeries / joinSeries: the same steps as addEventFromSource (the name on the page → add_mention → link_mention, or
// create_event_series + create_edition from that mention) with the series chosen by the research file instead of the
// best fuzzy match. Regional editions ("MILESTONE XPERIENCE DAYS DACH" vs "… France") score 0.6+ against each other.
const plannedSeries = new Set<string>();
// The series already in the app before this run: an edition joining one of these counts as joined, the rest as new.
const { data: seriesRows } = await db.from("event_series").select("name").limit(5000);
const appSeries = new Set((seriesRows ?? []).map((r) => r.name));
async function seriesByName(name: string): Promise<string | null> {
  const { data: rows } = await db.from("event_series").select("id").eq("name", name).limit(2);
  return rows?.length === 1 && rows[0] ? rows[0].id : null;
}
async function eventByChoice(e: Ev, pageId: string, text: string): Promise<{ ok: true; editionId: string; editionLabel: string; created: boolean } | { ok: false; message: string }> {
  const hit = checkQuote({ pageText: text, quote: e.name });
  if (!hit.found) return { ok: false, message: "name not on the page" };
  const rawText = text.slice(hit.start, hit.end);
  const { prefix, suffix } = mentionContext(text, hit.start, hit.end);
  const { name: seriesName, year } = splitEventYear(rawText.replace(/\s+/g, " ").trim(), e.year ?? null);
  const { data: added, error: addError } = await db.rpc("add_mention", { p_entity_kind: "event", p_raw_text: rawText, p_source_item_id: pageId, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: year ? { year } : {} });
  const mention = added?.[0];
  if (addError || !mention) return { ok: false, message: addError?.message ?? "no mention" };
  let seriesId: string | null = null;
  if (e.joinSeries) {
    seriesId = await seriesByName(e.joinSeries);
    if (!seriesId) return { ok: false, message: `series "${e.joinSeries}" not found (or not unique)` };
    const { data: ed } = await db.from("event_edition").select("id, edition_label").eq("series_id", seriesId).eq("year", year ?? -1).maybeSingle();
    if (ed) {
      if (mention.resolution !== "auto_linked" || mention.resolved_id !== ed.id) {
        const { error } = await db.rpc("link_mention", { p_mention_id: mention.mention_id, p_target_id: ed.id });
        if (error) return { ok: false, message: `link_mention: ${error.message}` };
      }
      return { ok: true, editionId: ed.id, editionLabel: `${e.joinSeries} ${ed.edition_label}`, created: false };
    }
  } else if (mention.resolution === "auto_linked" && mention.resolved_id) {
    return { ok: false, message: `the name linked itself to edition [${mention.resolved_id}]; left for Match review` };
  } else {
    const { data, error } = await db.rpc("create_event_series", { p_name: seriesName, p_cadence: "annual", p_usual_city: e.city || undefined, p_usual_country_code: e.country || undefined });
    if (error) return { ok: false, message: `create_event_series: ${error.message}` };
    seriesId = data;
  }
  const { data: editionId, error } = await db.rpc("create_edition", { p_series_id: seriesId!, p_edition_label: year ? String(year) : rawText, p_year: year ?? undefined, p_city: e.city || undefined, p_country_code: e.country || undefined, p_mention_id: mention.mention_id }); // seriesId set on both branches above
  if (error) return { ok: false, message: `create_edition: ${error.message}` };
  return { ok: true, editionId, editionLabel: `${e.joinSeries ?? seriesName} ${year ?? ""}`.trim(), created: true };
}

// FlytBase / NestGen is us, never a research row (owner, 23 Nov 2026: "remove nestgen from our events list that is our own event").
const OURS = /nestgen|flytbase/i;
for (const e of data.events) {
  if (OURS.test(`${e.name ?? ""} ${e.joinSeries ?? ""}`)) { say(`SKIP event ${e.key}: our own event (FlytBase / NestGen)`); tally.skipped++; continue; }
  if (e.status === "skip" || e.status === "rejected") { say(`SKIP event ${e.key}: status ${e.status}`); tally.skipped++; continue; }
  const roles = researchEventRoles(e.role, e.partnerPresents === true);
  const people = (e.people ?? []).map((p) => ({ p, appearance: researchAppearanceRole(p.role) }));
  const loadsSomething = roles.presence.length > 0 || people.some((x) => x.appearance);
  if (!loadsSomething) {
    const line = `LEFT OUT event ${e.key} "${e.name}" ${e.year ?? ""}: role "${e.role ?? "none"}" is not a presence the page states (exhibitor, organiser, sponsor, delegation) and no partner person speaks${people.length ? `; named: ${people.map((x) => `${x.p.fullName} (${x.p.role})`).join(", ")}` : ""} · page ${e.item.slice(0, 8)}`;
    say(line); leftOut.push(line); continue;
  }
  let pages: string[];
  try { pages = [await itemId(e.item), ...(await Promise.all((e.otherItems ?? []).map(itemId)))]; } catch (err) { say(`SKIP event ${e.key}: ${err instanceof Error ? err.message : String(err)}`); tally.skipped++; continue; }
  const pageWith = async (ids: string[], quote: string) => { for (const pid of ids) if (checkQuote({ pageText: await textOf(pid), quote }).found) return pid; return null; };
  const eventPage = await pageWith(pages, e.name);
  if (!eventPage) { say(`SKIP event ${e.key}: "${e.name}" not on page ${e.item.slice(0, 8)} or its second pages`); tally.skipped++; continue; }
  const t = await textOf(eventPage);
  const { data: tm } = await db.rpc("top_event_matches", { p_name: e.name.replace(/\b(19|20)\d{2}\b/g, "").trim(), p_year: e.year ?? undefined, p_limit: 3 });
  const best = ((tm ?? []) as { series_name: string; score: number }[]).find((m) => Number(m.score) >= 0.6);
  if (e.joinSeries && !plannedSeries.has(e.joinSeries) && !(await seriesByName(e.joinSeries))) { say(`SKIP event ${e.key}: joinSeries "${e.joinSeries}" is not a series in the app or earlier in this file`); tally.skipped++; continue; }
  if (best && norm(best.series_name) !== norm(e.name) && !e.join && !e.newSeries && !e.joinSeries) {
    say(`${WRITE ? "SKIP" : "CHECK"} event ${e.key}: "${e.name}" would join the existing series "${best.series_name}" (score ${Number(best.score).toFixed(2)}). Same event → add "join": true; different event → use the page's fuller name`);
    tally.skipped++; continue;
  }
  const presencePage = e.words ? await pageWith(pages, e.words) : null;
  const notes: string[] = [];
  for (const r of roles.notLoaded) { const l = `  LEFT OUT role ${e.key}: "${r}" (not a role the app stores)`; notes.push(l); leftOut.push(`${e.key} "${e.name}": ${l.trim()}`); }
  if (roles.presence.length && !presencePage) notes.push(`  SKIP presence ${e.key}: ${e.words ? "words not on the page or its second pages" : "no words given"}`);

  // People: each name (and title words) on the person's own page, else the event's pages.
  const checked = await Promise.all(people.map(async (x) => {
    const own = x.p.item ? [await itemId(x.p.item)] : pages;
    let page: string | null = null;
    for (const pid of own) {
      const pt = await textOf(pid);
      if (checkQuote({ pageText: pt, quote: x.p.fullName }).found && (!x.p.titleWords || checkQuote({ pageText: pt, quote: x.p.titleWords }).found)) { page = pid; break; }
    }
    // S-local-63: the appearance's proof. Given words on the person's page or the event's pages; else the words around
    // the name on the page that names them.
    let proof: { item: string; words: string } | null = null;
    if (page && x.p.words) {
      const wpage = await pageWith(x.p.item ? own : [page, ...pages], x.p.words);
      proof = wpage ? { item: wpage, words: x.p.words.trim() } : null;
    } else if (page) {
      const pt = await textOf(page);
      const hit = checkQuote({ pageText: pt, quote: x.p.fullName });
      const w = hit.found ? wordsAroundName(pt, hit.start, hit.end) : "";
      proof = w && checkQuote({ pageText: pt, quote: w }).found ? { item: page, words: w } : null;
    }
    const why = !page ? (x.p.item ? `name or title words not on its page ${x.p.item.slice(0, 8)}` : "name or title words not on the event's pages") : x.appearance && !proof ? "appearance words not on the page" : "";
    return { ...x, page: why ? null : page, proof, why };
  }));

  const seriesName = splitEventYear(e.name.replace(/\s+/g, " ").trim(), e.year ?? null).name;
  const choice = e.joinSeries ? ` · joins series "${e.joinSeries}" (named in the file)` : e.newSeries ? ` · own new series "${seriesName}"${best ? ` (closest "${best.series_name}" ${Number(best.score).toFixed(2)}, a different event)` : ""}` : best ? ` · joins "${best.series_name}"` : ` · new series "${seriesName}"`;
  const head = `"${e.name}" ${e.year ?? ""} ${[e.city, e.country].filter(Boolean).join(", ")} ${e.start ? `${e.start}→${e.end || e.start}` : "(no dates)"} · page ${eventPage.slice(0, 8)}${choice}`;
  plannedSeries.add(e.joinSeries ?? (best && !e.newSeries ? best.series_name : seriesName));
  let editionId = "";
  if (!WRITE) say(`event ${e.key}: ${head}`);
  else {
    const r = e.newSeries || e.joinSeries ? await eventByChoice(e, eventPage, t) : await addEventFromSource({ itemId: eventPage, text: t, eventName: e.name, year: e.year, city: e.city, country: e.country });
    if (!r.ok) { say(`FAIL event ${e.key}: ${r.message}`); tally.skipped++; continue; }
    editionId = r.editionId;
    let dates = "";
    if (e.start) {
      const d = await setEditionDatesAction({ editionId: r.editionId, start: e.start, end: e.end || undefined, city: e.city });
      dates = d.ok ? ` · dates ${e.start}→${e.end || e.start}` : ` · dates NOT set: ${d.message}`;
    }
    say(`${r.created ? "ADDED" : "FOUND"} event ${e.key}: ${r.editionLabel} [${r.editionId}]${dates} · from "${e.name}"`);
  }
  tally.events++;
  const target = e.joinSeries ?? (best && !e.newSeries ? best.series_name : seriesName);
  if (appSeries.has(target)) { tally.eventsJoined++; joinedNames.add(target); } else tally.eventsNew++;
  notes.forEach(say);
  if (presencePage && e.words) for (const role of roles.presence) {
    const tag = `${data.partner} as ${role}${e.booth ? ` (booth ${e.booth})` : ""} · page ${presencePage.slice(0, 8)}: "${e.words.replace(/\n/g, " / ").slice(0, 80)}"`;
    if (!WRITE) { say(`  presence ${tag}`); bump(tally.presences, role); continue; }
    // Words checked on presencePage above (pageWith → checkQuote); written Pending review (S-local-63).
    const { error: presErr } = await db.rpc("add_event_presence", { p_account_id: partner.account_id, p_edition_id: editionId, p_role: role as PresenceRole, p_source_item_id: presencePage, p_words: e.words.trim(), p_review_status: "pending" });
    if (!presErr) bump(tally.presences, role);
    say(!presErr ? `  ADDED presence ${tag} (pending review)` : `  FAIL presence ${role}: ${presErr.message}`);
  }
  for (const x of checked) {
    const what = x.appearance ? `appears as ${x.appearance}${x.p.topic ? `: ${x.p.topic}` : ""}` : `contact only (page role "${x.p.role}" is not an appearance)`;
    if (!x.page) { say(`  SKIP person ${x.p.fullName}: ${x.why}`); tally.skipped++; continue; }
    const found = await personAtPartner(x.p.fullName);
    const dryKnown = !WRITE && madeNew.has(norm(x.p.fullName));
    if (!found.id && found.elsewhere && !dryKnown) {
      const line = `  HOLD person ${x.p.fullName} (${e.key}): a person with the same name exists without a job at ${data.partner}: ${found.elsewhere}; not linked, not duplicated`;
      say(line); held.push(line); tally.held++; continue;
    }
    const title = x.p.title ? ` as "${x.p.title}"` : "";
    if (!WRITE) {
      if (found.id || dryKnown) { say(`  person ${x.p.fullName}: EXISTS at ${data.partner}${found.id ? ` [${found.id}]` : ` (created earlier this run, ${madeNew.get(norm(x.p.fullName))})`} → link · ${what} · page ${x.page.slice(0, 8)}`); tally.peopleLinked++; }
      else { madeNew.set(norm(x.p.fullName), e.key); say(`  person ${x.p.fullName}: NEW contact @ ${data.partner}${title} · ${what} · page ${x.page.slice(0, 8)}`); tally.peopleNew++; }
      if (x.appearance) bump(tally.appearances, x.appearance); else tally.contactsOnly++;
      continue;
    }
    let personId = found.id;
    if (personId) { say(`  LINK person ${x.p.fullName} → [${personId}] (already at ${data.partner})`); tally.peopleLinked++; }
    else {
      const pt = await textOf(x.page);
      const hit = checkQuote({ pageText: pt, quote: x.p.fullName });
      if (!hit.found) { say(`  SKIP person ${x.p.fullName}: the name is not on the page`); tally.skipped++; continue; }
      const { prefix, suffix } = mentionContext(pt, hit.start, hit.end);
      const { data: m, error } = await db.rpc("add_mention", { p_entity_kind: "person", p_raw_text: pt.slice(hit.start, hit.end), p_source_item_id: x.page, p_text_prefix: prefix || undefined, p_text_suffix: suffix || undefined, p_context: {} });
      const row = m?.[0];
      if (error || !row) { say(`  FAIL person ${x.p.fullName}: ${error?.message ?? "no mention"}`); tally.skipped++; continue; }
      if (row.resolution === "dismissed") { say(`  SKIP person ${x.p.fullName}: the name is blocked`); tally.skipped++; continue; }
      if (row.resolution === "auto_linked" && row.resolved_id) {
        const line = `  HOLD person ${x.p.fullName}: the name linked itself to person [${row.resolved_id}] who has no job at ${data.partner}; mention ${row.mention_id} left for Match review`;
        say(line); held.push(line); tally.held++; continue;
      }
      const c = await createPersonAction({
        mentionId: row.mention_id, fullName: x.p.fullName, country: partner.account?.country_code ?? undefined,
        reason: "Named on a saved event page as a partner's person (partner event research, S-local-58)",
        employment: { accountId: partner.account_id, title: x.p.title || undefined, verifiedNow: false },
      });
      if (!c.ok) { say(`  FAIL person ${x.p.fullName}: ${c.message}`); tally.skipped++; continue; }
      const { data: mm } = await db.from("mention").select("resolved_person_id").eq("id", row.mention_id).single();
      personId = mm?.resolved_person_id ?? null;
      if (!personId) { say(`  FAIL person ${x.p.fullName}: not found after create`); tally.skipped++; continue; }
      say(`  CREATE person ${x.p.fullName} → [${personId}] @ ${data.partner}${title} · page ${x.page.slice(0, 8)}`);
      tally.peopleNew++;
    }
    if (!x.appearance) { say(`    ${what}`); tally.contactsOnly++; continue; }
    if (!x.proof) { say(`    SKIP appearance ${x.p.fullName}: appearance words not on the page`); tally.skipped++; continue; }
    const { error } = await db.rpc("add_appearance", { p_person_id: personId, p_edition_id: editionId, p_role: x.appearance, p_topic: x.p.topic || undefined, p_source_item_id: x.proof.item, p_words: x.proof.words, // Owner, 19 Nov 2026: scraped speaker lists are accepted as they load, no Keep step.
    p_review_status: SPEAKER_ROLES.has(x.appearance) ? "kept" : "pending" });
    if (!error) bump(tally.appearances, x.appearance);
    say(error ? `    FAIL appearance ${x.p.fullName}: ${error.message}` : `    ADDED appearance ${x.p.fullName} as ${x.appearance} (pending review) · "${x.proof.words.slice(0, 70)}"`);
  }
}

say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${data.events.length} editions in the file · ${WRITE ? "loaded" : "would load"} ${tally.events} (new series ${tally.eventsNew}, joined an existing series ${tally.eventsJoined}${joinedNames.size ? `: ${[...joinedNames].join("; ")}` : ""}) · presences ${Object.entries(tally.presences).map(([k, v]) => `${k} ${v}`).join(", ") || "0"} · people ${tally.peopleNew} new, ${tally.peopleLinked} linked · appearances ${Object.entries(tally.appearances).map(([k, v]) => `${k} ${v}`).join(", ") || "0"} · contact only ${tally.contactsOnly} · held ${tally.held} · skipped/failed ${tally.skipped} · left out ${leftOut.length}`);
if (leftOut.length) say(`\nLEFT OUT (listed, not loaded):\n${leftOut.join("\n")}`);
if (held.length) say(`\nHELD FOR THE OWNER:\n${held.join("\n")}`);

console.log((WRITE ? "WRITE" : "DRY RUN") + "\n" + report.join("\n"));
process.exit(0);
