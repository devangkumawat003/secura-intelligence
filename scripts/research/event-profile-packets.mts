/**
 * Read-only (owner, 20 Nov 2026: "run it for at least 150 events"; "the more we find the better but 100 to 150 should be
 * done"): the event series for the full event profile. Every series with an upcoming edition on the Events board (any
 * priority, not closed to companies), then the series with no upcoming edition ranked by how many of our accounts were
 * at them, up to <total>. Per series: website, every edition (dates, city, url, status), partners and Milestone /
 * Genetec per edition, our accounts and Tier 1–2 accounts per edition, speakers, size figures. Split into <n> packets.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/event-profile-packets.mts <out dir> [total=160] [packets=6]
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { buildEventsBoard } from "@/modules/events/server/v9-queries";

const [outDir = "./event-profiles", totalArg = "160", nArg = "6"] = process.argv.slice(2);
const TOTAL = Number(totalArg), N = Number(nArg);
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
type Series = { id: string; name: string; website: string | null; usual_country_code: string | null; closed_to_companies: boolean; cadence: string };
type Edition = { id: string; series_id: string; year: number | null; start_date: string | null; end_date: string | null; city: string | null; country_code: string | null; url: string | null; status: string };
const board = await buildEventsBoard(db as never, null);
const upcoming = [...board.rows, ...board.undatedRows].filter((r) => !r.closedToCompanies);
const prioBySeries = new Map<string, string>();
for (const r of upcoming) if (!prioBySeries.has(r.seriesId) || r.priority === "high") prioBySeries.set(r.seriesId, r.priority);

const [series, editions, partners, accounts, tiers, apps, figs] = await Promise.all([
  page<Series>("series", (f, t) => db.from("event_series").select("id, name, website, usual_country_code, closed_to_companies, cadence").order("id").range(f, t)),
  page<Edition>("editions", (f, t) => db.from("event_edition").select("id, series_id, year, start_date, end_date, city, country_code, url, status").order("id").range(f, t)),
  page<{ edition_id: string | null; partner_name: string | null; role: string | null }>("partners", (f, t) => db.from("v_event_partners").select("edition_id, partner_name, role").order("edition_id").range(f, t)),
  page<{ edition_id: string | null; account_id: string | null }>("accounts", (f, t) => db.from("v_event_accounts").select("edition_id, account_id").order("edition_id").range(f, t)),
  page<{ account_id: string; tier: number | null }>("tiers", (f, t) => db.from("account_dfr_profile").select("account_id, tier").in("tier", [1, 2]).order("account_id").range(f, t)),
  page<{ edition_id: string; role: string }>("appearances", (f, t) => db.from("event_appearance").select("edition_id, role").neq("review_status", "undone").order("id").range(f, t)),
  page<{ edition_id: string; metric: string; value: number }>("figures", (f, t) => db.from("event_edition_figure").select("edition_id, metric, value").neq("review_status", "undone").order("id").range(f, t)),
]);
const accountsOk = accounts.filter((a): a is { edition_id: string; account_id: string } => !!a.edition_id && !!a.account_id);
const partnersOk = partners.filter((p): p is { edition_id: string; partner_name: string; role: string } => !!p.edition_id && !!p.partner_name);
const tier = new Map(tiers.map((t) => [t.account_id, t.tier]));
const group = <T, K>(xs: T[], k: (x: T) => K) => { const m = new Map<K, T[]>(); for (const x of xs) (m.get(k(x)) ?? m.set(k(x), []).get(k(x))!).push(x); return m; };
const edsBySeries = group(editions, (e) => e.series_id);
const partnersByEd = group(partnersOk, (p) => p.edition_id);
const accByEd = group(accountsOk, (a) => a.edition_id);
const appsByEd = group(apps, (a) => a.edition_id);
const figsByEd = group(figs, (f) => f.edition_id);

const open = series.filter((s) => !s.closed_to_companies);
const accountsOfSeries = (s: Series) => new Set((edsBySeries.get(s.id) ?? []).flatMap((e) => (accByEd.get(e.id) ?? []).map((a) => a.account_id))).size;
const withUpcoming = open.filter((s) => prioBySeries.has(s.id));
const rest = open.filter((s) => !prioBySeries.has(s.id)).sort((a, b) => accountsOfSeries(b) - accountsOfSeries(a));
const chosen = [...withUpcoming, ...rest.slice(0, Math.max(0, TOTAL - withUpcoming.length))];

const rows = chosen.map((s) => {
  const eds = (edsBySeries.get(s.id) ?? []).sort((a, b) => (a.year ?? 0) - (b.year ?? 0) || (a.start_date ?? "").localeCompare(b.start_date ?? ""));
  return {
    id: s.id, name: s.name, website: s.website, country: s.usual_country_code, cadence: s.cadence, boardPriority: prioBySeries.get(s.id) ?? "none (no upcoming edition)",
    editions: eds.map((e) => {
      const acc = [...new Set((accByEd.get(e.id) ?? []).map((a) => a.account_id))];
      const pn = partnersByEd.get(e.id) ?? [];
      const ap = appsByEd.get(e.id) ?? [];
      return {
        id: e.id, year: e.year, start: e.start_date, end: e.end_date, city: e.city, country: e.country_code, url: e.url, status: e.status,
        partners: [...new Set(pn.map((p) => `${p.partner_name} (${p.role})`))],
        milestone: pn.some((p) => /milestone/i.test(p.partner_name)), genetec: pn.some((p) => /genetec/i.test(p.partner_name)),
        accounts: acc.length, tier12: acc.filter((a) => tier.has(a)).length,
        speakers: ap.filter((a) => a.role === "speaker" || a.role === "panellist").length,
        figures: (figsByEd.get(e.id) ?? []).map((f) => `${f.metric} ${f.value}`),
      };
    }),
  };
});
// Packets: group by country so one agent works one language, then deal round-robin by size.
rows.sort((a, b) => (a.country ?? "ZZ").localeCompare(b.country ?? "ZZ") || a.name.localeCompare(b.name));
const packets: (typeof rows)[] = Array.from({ length: N }, () => []);
const per = Math.ceil(rows.length / N);
rows.forEach((r, i) => packets[Math.floor(i / per)]!.push(r));
packets.forEach((p, i) => fs.writeFileSync(path.join(outDir, `packet-${i + 1}.json`), JSON.stringify(p, null, 1)));
fs.writeFileSync(path.join(outDir, "all-series.json"), JSON.stringify(rows, null, 1));
console.log({
  series: rows.length, withUpcoming: withUpcoming.length, noUpcoming: rows.length - withUpcoming.length, editions: rows.reduce((n, r) => n + r.editions.length, 0),
  undatedEditions: rows.reduce((n, r) => n + r.editions.filter((e) => !e.start).length, 0),
  packets: packets.map((p) => `${p.length} (${[...new Set(p.map((r) => r.country))].join(" ")})`),
});
