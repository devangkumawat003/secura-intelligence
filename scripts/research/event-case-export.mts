/**
 * Read-only (owner, 20 Nov 2026: "make a report a case for the events we have to attend … per event: partners attending,
 * priority (Milestone, Genetec), accounts attending, Tier 1 / Tier 2 accounts attending, any track on the agenda about
 * drones, DFR, drone autonomy, docked drones, website, call for speakers or not announced, cadence, a synopsis why we
 * should attend"). Every upcoming edition on the Events board (the board's own read and priority), with the last
 * edition as evidence where the upcoming one has nothing yet. Writes <out>/events.json.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/event-case-export.mts <out dir>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { buildEventsBoard } from "@/modules/events/server/v9-queries";
import { inChunks } from "@/shared/paging";

const [outDir = "docs/research/logs/event-case-2026-11-20"] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const db = jobDb();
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

const board = await buildEventsBoard(db as never, null);
const rows = [...board.rows, ...board.undatedRows].filter((r) => !r.closedToCompanies);
const edIds = [...new Set(rows.flatMap((r) => [r.id, r.lastEdition?.id].filter((x): x is string => !!x)))];
const seriesIds = [...new Set(rows.map((r) => r.seriesId))];

type Acc = { edition_id: string | null; account_id: string | null; account_name: string | null; tier: number | null; via: string | null; role: string | null; person_name: string | null };
type Ses = { id: string; edition_id: string; title: string; track: string | null; topics: string[]; source_item: { url: string | null } | null; event_session_speaker: Array<{ full_name: string; title: string | null; organisation: string | null; role: string; account_id: string | null; review_status: string }> };
type Ed = { id: string; cfs_url: string | null; cfs_deadline: string | null; venue: string | null };
type Det = { edition_id: string | null; field: string | null; value: string | null };
type Ser = { id: string; cadence: string; cadence_basis: string | null; cadence_words: string | null; website: string | null; usual_month: number | null };
const [accs, sessions, eds, details, series] = await Promise.all([
  inChunks(edIds, (chunk) => page<Acc>("accounts", (f, t) => db.from("v_event_accounts").select("edition_id, account_id, account_name, tier, via, role, person_name").in("edition_id", chunk).range(f, t)), { size: 100 }),
  inChunks(edIds, (chunk) => page<Ses>("sessions", (f, t) => db.from("event_session").select("id, edition_id, title, track, topics, source_item:source_item_id(url), event_session_speaker(full_name, title, organisation, role, account_id, review_status)").in("edition_id", chunk).neq("review_status", "undone").order("id").range(f, t) as unknown as Res<Ses>), { size: 100 }),
  inChunks(edIds, (chunk) => page<Ed>("editions", (f, t) => db.from("event_edition").select("id, cfs_url, cfs_deadline, venue").in("id", chunk).order("id").range(f, t)), { size: 100 }),
  inChunks(edIds, (chunk) => page<Det>("details", (f, t) => db.from("v_edition_details").select("edition_id, field, value").in("edition_id", chunk).range(f, t)), { size: 100 }),
  inChunks(seriesIds, (chunk) => page<Ser>("series", (f, t) => db.from("event_series").select("id, cadence, cadence_basis, cadence_words, website, usual_month").in("id", chunk).order("id").range(f, t)), { size: 100 }),
]);
const by = <T,>(xs: T[], k: (x: T) => string | null) => { const m = new Map<string, T[]>(); for (const x of xs) { const key = k(x); if (key) m.set(key, [...(m.get(key) ?? []), x]); } return m; };
const accBy = by(accs, (a) => a.edition_id), sesBy = by(sessions, (s) => s.edition_id), detBy = by(details, (d) => d.edition_id);
const edBy = new Map(eds.map((e) => [e.id, e]));
const serBy = new Map(series.map((s) => [s.id, s]));

// Owner, 20 Nov 2026: "in front of each account we also need the country they are from".
const accIds = [...new Set(accs.map((a) => a.account_id).filter((x): x is string => !!x))];
const accCountry = new Map(
  (await inChunks(accIds, (chunk) => page<{ id: string; country_code: string | null }>("account countries", (f, t) => db.from("account").select("id, country_code").in("id", chunk).order("id").range(f, t)), { size: 100 })).map((a) => [a.id, a.country_code]),
);
const accountsOf = (id: string | undefined) => {
  if (!id) return [];
  const m = new Map<string, { name: string; tier: number | null; country: string | null; how: string[] }>();
  for (const a of accBy.get(id) ?? []) {
    if (!a.account_id) continue;
    const prev = m.get(a.account_id) ?? { name: a.account_name ?? "?", tier: a.tier, country: accCountry.get(a.account_id) ?? null, how: [] };
    const how = a.person_name ? `${a.person_name} (${a.role})` : `${a.role}`;
    if (!prev.how.includes(how)) prev.how.push(how);
    m.set(a.account_id, prev);
  }
  return [...m.values()].sort((x, y) => (x.tier ?? 9) - (y.tier ?? 9) || x.name.localeCompare(y.name));
};
const sessionsOf = (id: string | undefined) =>
  (id ? (sesBy.get(id) ?? []) : []).map((s) => ({
    title: s.title,
    track: s.track,
    topics: s.topics,
    page: s.source_item?.url && /^https?:/.test(s.source_item.url) ? s.source_item.url : null,
    speakers: s.event_session_speaker.filter((p) => p.review_status !== "undone").map((p) => ({ name: p.full_name, title: p.title, organisation: p.organisation, role: p.role, ours: !!p.account_id })),
  }));
const cfsOf = (id: string) => {
  const e = edBy.get(id);
  const d = detBy.get(id) ?? [];
  const url = e?.cfs_url ?? d.find((x) => x.field === "cfs_url")?.value ?? null;
  const deadline = e?.cfs_deadline ?? d.find((x) => x.field === "cfs_deadline")?.value ?? null;
  return url || deadline ? { url, deadline } : null;
};

const out = rows.map((r) => {
  const s = serBy.get(r.seriesId);
  const nextAcc = accountsOf(r.id);
  const lastAcc = accountsOf(r.lastEdition?.id);
  const nextSes = sessionsOf(r.id);
  const lastSes = sessionsOf(r.lastEdition?.id);
  return {
    id: r.id,
    seriesId: r.seriesId,
    title: r.title,
    nameOriginal: r.seriesNameOriginal,
    priority: r.priority,
    reason: r.reason,
    start: r.start || null,
    end: r.end || null,
    year: r.year,
    city: r.city,
    country: r.countryCode,
    venue: edBy.get(r.id)?.venue ?? null,
    website: r.url ?? s?.website ?? null,
    cfs: cfsOf(r.id),
    cadence: s ? { value: s.cadence, proven: !!s.cadence_basis, words: s.cadence_words } : null,
    scale: r.scale ? { text: r.scale.text, year: r.scale.year, url: r.scale.url, attendees: r.scale.attendees } : null,
    programme: r.programme,
    next: {
      partners: r.partners.map((p) => ({ name: p.name, priority: p.isPriority, roles: p.roles })),
      accounts: nextAcc,
      tier12: nextAcc.filter((a) => a.tier === 1 || a.tier === 2).length,
      sessions: nextSes,
    },
    last: r.lastEdition
      ? {
          id: r.lastEdition.id,
          year: r.lastEdition.year,
          start: r.lastEdition.start || null,
          end: r.lastEdition.end || null,
          partners: r.lastEdition.partners.map((p) => ({ name: p.name, priority: p.isPriority, roles: p.roles })),
          accounts: lastAcc,
          tier12: lastAcc.filter((a) => a.tier === 1 || a.tier === 2).length,
          sessions: lastSes,
        }
      : null,
  };
});
fs.writeFileSync(path.join(outDir, "events.json"), JSON.stringify(out, null, 1));
const n = (f: (e: (typeof out)[number]) => boolean) => out.filter(f).length;
console.log({
  events: out.length,
  high: n((e) => e.priority === "high"), medium: n((e) => e.priority === "medium"), low: n((e) => e.priority === "low"),
  withPriorityPartner: n((e) => e.next.partners.some((p) => p.priority) || !!e.last?.partners.some((p) => p.priority)),
  withTier12: n((e) => e.next.tier12 > 0 || (e.last?.tier12 ?? 0) > 0),
  withSessions: n((e) => e.next.sessions.length > 0 || (e.last?.sessions.length ?? 0) > 0),
  withCfs: n((e) => !!e.cfs), withWebsite: n((e) => !!e.website), cadenceProven: n((e) => !!e.cadence?.proven),
  bytes: fs.statSync(path.join(outDir, "events.json")).size,
});
