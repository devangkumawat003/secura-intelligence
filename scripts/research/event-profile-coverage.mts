/**
 * Read-only (owner, 20 Nov 2026: "what we found until now out of the defined field i gave you"): coverage of the full
 * event profile for the series in all-series.json (event-profile-packets.mts), now vs that snapshot. Next edition = the
 * series' earliest edition not over yet; last edition = its latest one that is over (dates, else the year).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/event-profile-coverage.mts <dir>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { inChunks } from "@/shared/paging";

const [dir = "docs/research/logs/event-profiles-2026-11-20"] = process.argv.slice(2);
type SnapEd = { id: string; year: number | null; start: string | null; end: string | null; status: string; partners: string[]; milestone: boolean; genetec: boolean; accounts: number; tier12: number; speakers: number; figures: string[] };
const snap: Array<{ id: string; name: string; editions: SnapEd[] }> = JSON.parse(fs.readFileSync(path.join(dir, "all-series.json"), "utf8"));
const db = jobDb();
const today = new Date().toISOString().slice(0, 10);
const yearNow = Number(today.slice(0, 4));
const ids = snap.map((s) => s.id);
type Res<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;
const page = async <T,>(label: string, q: (from: number, to: number) => Res<T>): Promise<T[]> => {
  const all: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q(from, from + 999);
    if (error) throw new Error(`${label}: ${error.message}`);
    all.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return all;
};
type Ed = { id: string; series_id: string; year: number | null; start_date: string | null; end_date: string | null; status: string };
const eds: Ed[] = await inChunks(ids, (chunk) => page<Ed>("eds", (f, t) => db.from("event_edition").select("id, series_id, year, start_date, end_date, status").in("series_id", chunk).order("id").range(f, t)), { size: 100 });
const edIds = eds.map((e) => e.id);
const by = <T,>(label: string, q: (chunk: string[]) => (f: number, t: number) => Res<T>) => inChunks(edIds, (chunk) => page<T>(label, q(chunk)), { size: 100 });
const [partners, accounts, apps, pres, figs, sess, spk] = await Promise.all([
  by<{ edition_id: string | null; partner_name: string | null }>("partners", (chunk) => (f, t) => db.from("v_event_partners").select("edition_id, partner_name").in("edition_id", chunk).range(f, t)),
  by<{ edition_id: string | null; account_id: string | null; tier: number | null }>("accounts", (chunk) => (f, t) => db.from("v_event_accounts").select("edition_id, account_id, tier").in("edition_id", chunk).range(f, t)),
  by<{ edition_id: string; role: string }>("apps", (chunk) => (f, t) => db.from("event_appearance").select("edition_id, role").in("edition_id", chunk).neq("review_status", "undone").order("id").range(f, t)),
  by<{ edition_id: string; role: string }>("pres", (chunk) => (f, t) => db.from("event_presence").select("edition_id, role").in("edition_id", chunk).neq("review_status", "undone").order("id").range(f, t)),
  by<{ edition_id: string }>("figs", (chunk) => (f, t) => db.from("event_edition_figure").select("edition_id").in("edition_id", chunk).neq("review_status", "undone").order("id").range(f, t)),
  by<{ id: string; edition_id: string }>("sessions", (chunk) => (f, t) => db.from("event_session").select("id, edition_id").in("edition_id", chunk).neq("review_status", "undone").order("id").range(f, t)),
  page<{ session_id: string }>("speakers", (f, t) => db.from("event_session_speaker").select("session_id").neq("review_status", "undone").order("id").range(f, t)),
]);
const count = <T,>(xs: T[], k: (x: T) => string | null) => { const m = new Map<string, T[]>(); for (const x of xs) { const key = k(x); if (key) m.set(key, [...(m.get(key) ?? []), x]); } return m; };
const pBy = count(partners, (x) => x.edition_id), aBy = count(accounts, (x) => x.edition_id), apBy = count(apps, (x) => x.edition_id), prBy = count(pres, (x) => x.edition_id), fBy = count(figs, (x) => x.edition_id), sBy = count(sess, (x) => x.edition_id);
const spkBySession = count(spk, (x) => x.session_id);
const over = (e: { start: string | null; end: string | null; year: number | null }) => (e.start ? (e.end ?? e.start) < today : (e.year ?? 9999) < yearNow);
const pick = <E extends { start: string | null; end: string | null; year: number | null }>(list: E[]) => {
  const sorted = [...list].sort((a, b) => (a.start ?? `${a.year ?? 0}-12-31`).localeCompare(b.start ?? `${b.year ?? 0}-12-31`));
  return { next: sorted.find((e) => !over(e)) ?? null, last: [...sorted].reverse().find((e) => over(e)) ?? null };
};
const fields = [
  "Next edition in the app", "Next edition dated", "Last edition in the app", "Last edition dated",
  "Partners at next edition", "Partners at last edition", "Milestone/Genetec at next", "Milestone/Genetec at last",
  "Our accounts at next", "Our accounts at last", "Tier 1–2 at next", "Tier 1–2 at last",
  "Drone sessions (next or last)", "Drone sessions with named speakers", "Scale and footfall (next or last)",
  "Past attendees (last edition: speakers, exhibitors, delegations)", "Next edition attendees announced",
] as const;
const before: Record<string, number> = {}, now: Record<string, number> = {};
for (const f of fields) { before[f] = 0; now[f] = 0; }
const add = (o: Record<string, number>, f: string, v: boolean) => { if (v) o[f]! += 1; };
let sessionsTotal = 0, speakersTotal = 0;
for (const s of snap) {
  const b = pick(s.editions);
  add(before, "Next edition in the app", !!b.next); add(before, "Next edition dated", !!b.next?.start);
  add(before, "Last edition in the app", !!b.last); add(before, "Last edition dated", !!b.last?.start);
  add(before, "Partners at next edition", !!b.next?.partners.length); add(before, "Partners at last edition", !!b.last?.partners.length);
  add(before, "Milestone/Genetec at next", !!(b.next?.milestone || b.next?.genetec)); add(before, "Milestone/Genetec at last", !!(b.last?.milestone || b.last?.genetec));
  add(before, "Our accounts at next", !!b.next?.accounts); add(before, "Our accounts at last", !!b.last?.accounts);
  add(before, "Tier 1–2 at next", !!b.next?.tier12); add(before, "Tier 1–2 at last", !!b.last?.tier12);
  add(before, "Scale and footfall (next or last)", !!(b.next?.figures.length || b.last?.figures.length));
  add(before, "Past attendees (last edition: speakers, exhibitors, delegations)", !!(b.last && (b.last.speakers || b.last.accounts || b.last.partners.length)));
  add(before, "Next edition attendees announced", !!(b.next && (b.next.speakers || b.next.accounts || b.next.partners.length)));
  const mine = eds.filter((e) => e.series_id === s.id).map((e) => ({ ...e, start: e.start_date, end: e.end_date }));
  const n = pick(mine);
  const has = (m: Map<string, unknown[]>, e: { id: string } | null) => !!e && (m.get(e.id)?.length ?? 0) > 0;
  const mg = (e: { id: string } | null) => !!e && (pBy.get(e.id) ?? []).some((p) => /milestone|genetec/i.test(p.partner_name ?? ""));
  const t12 = (e: { id: string } | null) => !!e && (aBy.get(e.id) ?? []).some((a) => a.tier === 1 || a.tier === 2);
  const ses = [n.next, n.last].flatMap((e) => (e ? (sBy.get(e.id) ?? []) : []));
  sessionsTotal += ses.length; speakersTotal += ses.reduce((k, x) => k + (spkBySession.get(x.id)?.length ?? 0), 0);
  add(now, "Next edition in the app", !!n.next); add(now, "Next edition dated", !!n.next?.start);
  add(now, "Last edition in the app", !!n.last); add(now, "Last edition dated", !!n.last?.start);
  add(now, "Partners at next edition", has(pBy, n.next)); add(now, "Partners at last edition", has(pBy, n.last));
  add(now, "Milestone/Genetec at next", mg(n.next)); add(now, "Milestone/Genetec at last", mg(n.last));
  add(now, "Our accounts at next", has(aBy, n.next)); add(now, "Our accounts at last", has(aBy, n.last));
  add(now, "Tier 1–2 at next", t12(n.next)); add(now, "Tier 1–2 at last", t12(n.last));
  add(now, "Drone sessions (next or last)", ses.length > 0);
  add(now, "Drone sessions with named speakers", ses.some((x) => (spkBySession.get(x.id)?.length ?? 0) > 0));
  add(now, "Scale and footfall (next or last)", has(fBy, n.next) || has(fBy, n.last));
  add(now, "Past attendees (last edition: speakers, exhibitors, delegations)", has(apBy, n.last) || has(prBy, n.last) || has(pBy, n.last));
  add(now, "Next edition attendees announced", has(apBy, n.next) || has(prBy, n.next) || has(pBy, n.next));
}
console.log(`series: ${snap.length} · drone sessions on next/last editions: ${sessionsTotal} with ${speakersTotal} speakers`);
console.log(["field", "before", "now"].join("\t"));
for (const f of fields) console.log([f, before[f], now[f]].join("\t"));
