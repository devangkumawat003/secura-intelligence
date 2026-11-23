/**
 * S-local-105 (owner, 20 Nov 2026: "from the agenda is there any track about drones … we need the key speakers"): agenda
 * sessions about drones, and every speaker in them, into the app through add_event_session / add_session_speaker, signed
 * in as the delegated approver. Reads
 *   { sessions: [{ edition?, event?: { series, year }, title, track?, date?, topics[], item, words,
 *                  speakers?: [{ fullName, title?, organisation?, role, account?, words, item? }] }] }
 * Checks (a miss skips the row and is reported): the edition exists (by id, else the series' edition of that year, the
 * exact series name); the page exists; the title, the track and the words are on the page's saved text; topics are
 * from the closed list; each speaker's name and words are on their page (their own item, else the session's).
 * A speaker's account (exact canonical name, in the edition's country when the name is in several) and person (same
 * name, a current job at that account) are linked when found; nothing is created. Rows are written kept.
 * Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-event-sessions.mts <file.json…> [--write]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

type Speaker = { fullName: string; title?: string | null; organisation?: string | null; role: string; account?: string | null; words: string; item?: string | null };
type Session = { edition?: string | null; event?: { series: string; year: number } | null; title: string; track?: string | null; date?: string | null; topics: string[]; item: string; words: string; speakers?: Speaker[] };
// S-local-110 (23 Nov 2026): plus remote_monitoring, ai_video_analytics, perimeter_critical_infrastructure.
const TOPICS = new Set(["drones", "dfr", "docked_drones", "drone_autonomy", "public_safety_drones", "security_drones", "counter_drone", "remote_monitoring", "ai_video_analytics", "perimeter_critical_infrastructure"]);
const ROLES = new Set(["speaker", "panellist", "moderator", "chair"]);
const args = process.argv.slice(2);
const WRITE = args.includes("--write");
const files = args.filter((a) => !a.startsWith("--"));
if (!files.length) throw new Error("usage: load-event-sessions.mts <file.json…> [--write]");
const sessions: Array<Session & { file: string }> = files.flatMap((f) => ((JSON.parse(fs.readFileSync(f, "utf8")) as { sessions?: Session[] }).sessions ?? []).map((s) => ({ ...s, file: f.split("/").pop() ?? f })));

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");

async function itemId(prefix: string): Promise<string | null> {
  if (prefix.length === 36) return prefix;
  const lo = `${prefix}${"0".repeat(Math.max(0, 8 - prefix.length))}-0000-0000-0000-000000000000`;
  const hi = `${prefix}${"f".repeat(Math.max(0, 8 - prefix.length))}-ffff-ffff-ffff-ffffffffffff`;
  const { data, error } = await db.from("source_item").select("id").gte("id", lo).lte("id", hi).limit(2);
  if (error) throw new Error(`page ${prefix}: ${error.message}`);
  return data?.length === 1 && data[0] ? data[0].id : null;
}
const texts = new Map<string, string>();
async function textOf(id: string): Promise<string> {
  const hit = texts.get(id);
  if (hit !== undefined) return hit;
  const { data, error } = await db.from("source_item").select("snapshot_path").eq("id", id).maybeSingle();
  if (error) throw new Error(`page ${id}: ${error.message}`);
  const t = (await readSnapshot(db as never, data?.snapshot_path ?? null)) ?? "";
  texts.set(id, t);
  return t;
}
const on = async (id: string, quote: string) => checkQuote({ pageText: await textOf(id), quote }).found;
/** A name may be written with its surname in capitals ("Egidio ACCETTULLI"): the name check ignores case; words stay exact. */
const nameOn = async (id: string, name: string) => (await on(id, name)) || checkQuote({ pageText: (await textOf(id)).toLowerCase(), quote: name.toLowerCase() }).found;

async function editionOf(s: Session): Promise<{ id: string; label: string; country: string | null } | null> {
  if (s.edition) {
    const { data, error } = await db.from("event_edition").select("id, year, country_code, event_series(name, usual_country_code)").eq("id", s.edition).maybeSingle();
    if (error) throw new Error(`edition ${s.edition}: ${error.message}`);
    if (!data) return null;
    const se = (data as unknown as { event_series: { name: string; usual_country_code: string | null } | null }).event_series;
    return { id: data.id, label: `${se?.name ?? "?"} ${data.year ?? ""}`.trim(), country: data.country_code ?? se?.usual_country_code ?? null };
  }
  if (!s.event) return null;
  const { data: se, error } = await db.from("event_series").select("id, name, usual_country_code").eq("name", s.event.series).limit(2);
  if (error) throw new Error(`series ${s.event.series}: ${error.message}`);
  if (se?.length !== 1 || !se[0]) return null;
  const { data: eds, error: e2 } = await db.from("event_edition").select("id, country_code").eq("series_id", se[0].id).eq("year", s.event.year).limit(2);
  if (e2) throw new Error(`editions ${s.event.series}: ${e2.message}`);
  if (eds?.length !== 1 || !eds[0]) return null;
  return { id: eds[0].id, label: `${se[0].name} ${s.event.year}`, country: eds[0].country_code ?? se[0].usual_country_code };
}
async function accountOf(name: string, country: string | null): Promise<string | null> {
  const { data, error } = await db.from("account").select("id, country_code").eq("canonical_name", name).is("merged_into_id", null).limit(50);
  if (error) throw new Error(`account ${name}: ${error.message}`);
  const rows = data ?? [];
  const pick = rows.length === 1 ? rows : rows.filter((r) => r.country_code === country);
  return pick.length === 1 && pick[0] ? pick[0].id : null;
}
async function personOf(fullName: string, accountId: string): Promise<string | null> {
  const { data, error } = await db.from("employment").select("person_id, person:person_id(full_name, merged_into_id)").eq("account_id", accountId).is("end_date", null).limit(1000);
  if (error) throw new Error(`employment ${accountId}: ${error.message}`);
  const norm = (x: string) => x.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
  const hits = (data ?? []).filter((e) => { const p = e.person as unknown as { full_name: string; merged_into_id: string | null } | null; return p && !p.merged_into_id && norm(p.full_name) === norm(fullName); });
  return hits.length === 1 && hits[0] ? hits[0].person_id : null;
}

const tally = { sessions: 0, speakers: 0, linkedAccounts: 0, linkedPeople: 0, skippedSessions: 0, skippedSpeakers: 0 };
const say = (l: string) => console.log(l);
say(WRITE ? "WRITE" : "DRY RUN");
for (const s of sessions) {
  const tag = `[${s.file}] "${s.title?.slice(0, 70)}"`;
  const skip = (why: string) => { say(`SKIP session ${tag}: ${why}`); tally.skippedSessions++; };
  const ed = await editionOf(s);
  if (!ed) { skip(s.edition ? `edition ${s.edition} not found` : `no single edition for ${s.event?.series ?? "?"} ${s.event?.year ?? ""}`); continue; }
  const topics = [...new Set(s.topics ?? [])];
  if (!topics.length || topics.some((t) => !TOPICS.has(t))) { skip(`topics ${JSON.stringify(s.topics)} not from the list`); continue; }
  const page = await itemId(s.item ?? "");
  if (!page) { skip(`page ${s.item} not found`); continue; }
  if (!s.title?.trim() || !(await on(page, s.title))) { skip(`title not on page ${page.slice(0, 8)}`); continue; }
  if (s.track && !(await on(page, s.track))) { skip(`track "${s.track}" not on page ${page.slice(0, 8)}`); continue; }
  if (!s.words?.trim() || !(await on(page, s.words))) { skip(`words not on page ${page.slice(0, 8)}: "${s.words?.slice(0, 80)}"`); continue; }
  const date = s.date && /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : null;
  let sessionId = "";
  if (WRITE) {
    const { data, error } = await db.rpc("add_event_session", { p_edition_id: ed.id, p_title: s.title, p_track: s.track ?? "", p_topics: topics, p_session_date: date ?? undefined, p_source_item_id: page, p_words: s.words });
    if (error) { skip(`add_event_session: ${error.message}`); continue; }
    sessionId = String(data);
  }
  tally.sessions++;
  say(`${WRITE ? "ADDED" : "would add"} session ${ed.label} · ${topics.join(",")} · ${tag} · page ${page.slice(0, 8)}`);
  for (const sp of s.speakers ?? []) {
    const stag = `${sp.fullName} (${sp.organisation ?? "?"})`;
    const sskip = (why: string) => { say(`  SKIP speaker ${stag}: ${why}`); tally.skippedSpeakers++; };
    if (!sp.fullName?.trim()) { sskip("no name given"); continue; }
    if (!ROLES.has(sp.role)) { sskip(`role "${sp.role}"`); continue; }
    const sPage = sp.item ? await itemId(sp.item) : page;
    if (!sPage) { sskip(`page ${sp.item} not found`); continue; }
    if (!(await nameOn(sPage, sp.fullName))) { sskip(`name not on page ${sPage.slice(0, 8)}`); continue; }
    if (!sp.words?.trim() || !(await on(sPage, sp.words))) { sskip(`words not on page ${sPage.slice(0, 8)}: "${sp.words?.slice(0, 80)}"`); continue; }
    const acc = sp.account ? await accountOf(sp.account, ed.country) : null;
    if (sp.account && !acc) say(`  note: account "${sp.account}" not found as one account; speaker kept without it`);
    const person = acc ? await personOf(sp.fullName, acc) : null;
    if (acc) tally.linkedAccounts++;
    if (person) tally.linkedPeople++;
    if (WRITE) {
      const { error } = await db.rpc("add_session_speaker", { p_session_id: sessionId, p_full_name: sp.fullName, p_title: sp.title ?? "", p_organisation: sp.organisation ?? "", p_role: sp.role, p_person_id: person ?? undefined, p_account_id: acc ?? undefined, p_source_item_id: sPage, p_words: sp.words });
      if (error) { sskip(`add_session_speaker: ${error.message}`); continue; }
    }
    tally.speakers++;
    say(`  ${WRITE ? "ADDED" : "would add"} ${sp.role} ${stag}${acc ? " · account linked" : ""}${person ? " · person linked" : ""}`);
  }
}
say(`${WRITE ? "WRITE" : "DRY RUN"} SUMMARY: ${sessions.length} sessions in the files · ${WRITE ? "added" : "would add"} ${tally.sessions} sessions, ${tally.speakers} speakers (${tally.linkedAccounts} with our account, ${tally.linkedPeople} linked to a person) · skipped ${tally.skippedSessions} sessions, ${tally.skippedSpeakers} speakers`);
