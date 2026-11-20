/**
 * Read-only (owner, 19 Nov 2026: "priority events … figure out if any of our target accounts are in it"):
 * every upcoming High / Medium event edition (the Events board's own priority rule) with the target accounts already
 * linked to it. Target account = Tier 1 or 2, an MQL (lead not disqualified) or a Verified DJI dock. Writes JSON + TSV.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/priority-events-targets.mts <out dir>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { buildEventsBoard } from "@/modules/events/server/v9-queries";

const [outDir = "./priority-events"] = process.argv.slice(2);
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
const prio = [...board.rows, ...board.undatedRows].filter((r) => (r.priority === "high" || r.priority === "medium") && !r.closedToCompanies);

const [prof, leads, dock, accounts] = await Promise.all([
  page("account_dfr_profile", (f, t) => db.from("account_dfr_profile").select("account_id, tier").in("tier", [1, 2]).order("account_id").range(f, t)),
  page("lead", (f, t) => db.from("lead").select("account_id, status, disqualified_at, disqualify_undone_at").order("id").range(f, t)),
  page("v_dfr_account_profile", (f, t) => db.from("v_dfr_account_profile").select("account_id").eq("dji_dock_proven", true).range(f, t)),
  page("account", (f, t) => db.from("account").select("id, canonical_name, native_name, country_code, kind, merged_into_id").is("merged_into_id", null).in("kind", ["agency", "parent_body"]).order("id").range(f, t)),
]);
const tier = new Map(prof.map((p) => [p.account_id, p.tier as number]));
const mql = new Set(leads.filter((l) => !l.disqualified_at || l.disqualify_undone_at).map((l) => l.account_id));
const dji = new Set(dock.map((d) => d.account_id));
const acc = new Map(accounts.map((a) => [a.id, a]));
const targets = accounts.filter((a) => tier.has(a.id) || mql.has(a.id) || dji.has(a.id)).map((a) => ({
  id: a.id, name: a.canonical_name, native: a.native_name, country: a.country_code, tier: tier.get(a.id) ?? null, mql: mql.has(a.id), dji: dji.has(a.id),
}));
const isTarget = new Set(targets.map((t) => t.id));

const rows = prio.map((r) => {
  const present = r.accountNames.filter((a) => isTarget.has(a.id)).map((a) => {
    const t = targets.find((x) => x.id === a.id);
    return { id: a.id, name: a.name, country: acc.get(a.id)?.country_code ?? null, tier: t?.tier ?? null, mql: t?.mql ?? false, dji: t?.dji ?? false };
  });
  return {
    edition: r.id, series: r.seriesId, title: r.title, priority: r.priority, reason: r.reason, start: r.start, year: r.year, city: r.city, country: r.countryCode, url: r.url,
    partners: r.partners.map((p) => p.name), accountsLinked: r.accounts, speakers: r.speakers, targetsPresent: present,
  };
}).sort((a, b) => (a.priority === b.priority ? (a.start || "9999").localeCompare(b.start || "9999") : a.priority === "high" ? -1 : 1));

fs.writeFileSync(path.join(outDir, "priority-events.json"), JSON.stringify(rows, null, 1));
fs.writeFileSync(path.join(outDir, "targets.json"), JSON.stringify(targets, null, 1));
fs.writeFileSync(
  path.join(outDir, "priority-events.tsv"),
  ["priority\treason\tstart\tyear\tcountry\tcity\ttitle\taccounts_linked\ttargets_present\ttarget_names\tspeakers\tpartners\turl\tedition"]
    .concat(rows.map((r) => [r.priority, r.reason, r.start, r.year ?? "", r.country ?? "", r.city ?? "", r.title, r.accountsLinked, r.targetsPresent.length, r.targetsPresent.map((t) => t.name).join("; "), r.speakers, r.partners.join("; "), r.url ?? "", r.edition].join("\t")))
    .join("\n"),
);
const byCountry: Record<string, number> = {};
for (const t of targets) byCountry[t.country ?? "?"] = (byCountry[t.country ?? "?"] ?? 0) + 1;
console.log({
  priorityEvents: rows.length,
  high: rows.filter((r) => r.priority === "high").length,
  medium: rows.filter((r) => r.priority === "medium").length,
  withTargetsAlready: rows.filter((r) => r.targetsPresent.length).length,
  noUrl: rows.filter((r) => !r.url).length,
  targets: targets.length,
  targetsTier12: targets.filter((t) => t.tier).length,
  targetsMql: targets.filter((t) => t.mql).length,
  targetsDji: targets.filter((t) => t.dji).length,
  targetsByCountry: byCountry,
});
