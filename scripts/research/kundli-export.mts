/**
 * Read-only export of today's Kundlis for the agencies with a champion: one markdown file per agency plus summary.md.
 * The Kundli text is the AI's, unchanged; each [page:<id>] becomes a link with the page's date. Each dossier is checked
 * with the Kundli prompt's own checks (scoreKundliTrial: cited pages, quotes on the page, deployed from future words).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-export.mts <dir>
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server/db";
import { scoreKundliTrial } from "@/modules/extraction/rules/kundli-score";

const dir = process.argv[2] ?? ".";
const db = jobDb();
const today = new Date().toISOString().slice(0, 10);
const slug = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/\(\d+\)/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

const { data: champs, error } = await db.from("champion").select("agency_account_id, status, buying_role, person:person_id(full_name), employment:employment_id(title)");
if (error) throw error;
const byAgency = new Map<string, { name: string; title: string; role: string }[]>();
for (const c of champs ?? []) {
  const x = c as unknown as { agency_account_id: string; buying_role: string | null; person: { full_name: string } | null; employment: { title: string | null } | null };
  const list = byAgency.get(x.agency_account_id) ?? [];
  list.push({ name: x.person?.full_name ?? "?", title: x.employment?.title ?? "", role: x.buying_role ?? "" });
  byAgency.set(x.agency_account_id, list);
}
const ids = [...byAgency.keys()];
const { data: accounts } = await db.from("v_dfr_account_profile").select("account_id, canonical_name, agency_type, stage, open_answers").in("account_id", ids);
const { data: docs } = await db.from("kundli_doc").select("account_id, version, created_at, body_md, source_item_ids, ai_run_id").in("account_id", ids).gte("created_at", today).order("version", { ascending: false });

const rows: string[] = [];
for (const a of (accounts ?? []).sort((p, q) => String(p.canonical_name).localeCompare(String(q.canonical_name)))) {
  const name = String(a.canonical_name);
  const doc = (docs ?? []).find((d) => d.account_id === a.account_id);
  const people = byAgency.get(String(a.account_id)) ?? [];
  const file = `${slug(name)}.md`;
  if (!doc) { rows.push(`| ${name} | no Kundli written | | ${a.open_answers ?? 0} | | |`); continue; }
  const cited = [...new Set([...doc.body_md.matchAll(/\[page:([0-9a-f-]{36})\]/gi)].map((m) => m[1]!.toLowerCase()))];
  const { data: items } = await db.from("source_item").select("id, url, title, publish_date, fetched_at, snapshot_path").in("id", [...new Set([...cited, ...doc.source_item_ids])]);
  const item = new Map((items ?? []).map((i) => [i.id.toLowerCase(), i]));
  const pages: { id: string; text: string }[] = [];
  for (const id of doc.source_item_ids) { const i = item.get(id.toLowerCase()); const t = i ? await readSnapshot(db, i.snapshot_path) : null; if (t) pages.push({ id, text: t }); }
  const score = scoreKundliTrial({ markdown: doc.body_md, pages });
  const missing = cited.filter((id) => !item.has(id));
  const flags: string[] = [];
  if (score.uncited || score.unknownCites || missing.length) flags.push(`${score.uncited + score.unknownCites + missing.length} citation(s) do not point to a page given to the Kundli`);
  if (score.quotes > score.quotesOnPage) flags.push(`${score.quotes - score.quotesOnPage} of ${score.quotes} quoted passages were not found on the cited page`);
  if (score.overstated) flags.push(`${score.overstated} line(s) say deployed while the quoted words are future intent`);
  if (score.factLines < 3) flags.push(`only ${score.factLines} cited fact line(s): thin dossier`);
  const body = doc.body_md.replace(/\[page:([0-9a-f-]{36})\]/gi, (_m, id: string) => {
    const i = item.get(id.toLowerCase());
    if (!i) return `[page not found: ${id.slice(0, 8)}]`;
    const when = i.publish_date ?? `saved ${String(i.fetched_at).slice(0, 10)}`;
    const host = i.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
    return `([${host}, ${when}](${i.url}))`;
  });
  const head = [
    `<!-- Kundli v${doc.version}, written ${String(doc.created_at).slice(0, 10)} by the app's research agent (ai_run ${doc.ai_run_id}). Text unchanged; page ids replaced by links. -->`,
    `**Champions on file:** ${people.map((p) => `${p.name}${p.title ? ` (${p.title})` : ""}${p.role ? `, ${p.role.replace(/_/g, " ")}` : ""}`).join("; ")}`,
    `**Stage in the app:** ${a.stage ?? "none"} · **Suggestions waiting for review:** ${a.open_answers ?? 0}`,
    `**Automatic checks:** ${flags.length ? flags.join("; ") : `clean (${score.factLines} cited fact lines, ${score.quotesOnPage}/${score.quotes} quotes on their pages)`}`,
    "",
  ].join("\n\n");
  fs.writeFileSync(path.join(dir, file), head + "\n" + body + "\n");
  const next = (doc.body_md.split(/^## Next steps.*$/m)[1] ?? "").split("\n").find((l) => l.trim().startsWith("-"))?.replace(/^\s*-\s*/, "").slice(0, 160) ?? "";
  rows.push(`| [${name}](${file}) | v${doc.version} | ${a.stage ?? "none"} | ${a.open_answers ?? 0} | ${flags.length ? flags.join("; ") : "clean"} | ${next.replace(/\|/g, "/")} |`);
}
const summary = [
  `# Kundlis for the agencies with a champion (${today})`,
  "",
  `${ids.length} agencies, ${(docs ?? []).length ? new Set((docs ?? []).map((d) => d.account_id)).size : 0} Kundlis written today. Each file is the app's Kundli as written, with links to the saved pages. Suggestions found during the runs wait in each agency's review; none were accepted.`,
  "",
  "| Agency | Kundli | Stage in the app | Suggestions waiting | Automatic checks | First next step in the Kundli |",
  "|---|---|---|---|---|---|",
  ...rows,
  "",
].join("\n");
fs.writeFileSync(path.join(dir, "summary.md"), summary);
console.log(summary);
