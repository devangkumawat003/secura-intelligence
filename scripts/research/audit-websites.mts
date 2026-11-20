/**
 * Read-only (19 Nov 2026): flags website rows (S-local-93, v_edition_details) that look like a news article, press
 * release, PDF or third-party page instead of the event's own site: a dated or news-like path, a PDF, or a site that
 * is trade press / an association newsroom. Prints one line per series: the address, why it is flagged, and the event.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/audit-websites.mts <out.tsv>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const [out = "websites-audit.tsv"] = process.argv.slice(2);
const db = jobDb();
const all: any[] = [];
for (let f = 0; ; f += 1000) { const { data, error } = await db.from("v_edition_details").select("edition_id, value, detail_id, source_item_id").eq("field", "website").order("edition_id").range(f, f + 999); if (error) throw error; all.push(...(data ?? [])); if ((data ?? []).length < 1000) break; }
const eds: any[] = [];
for (let f = 0; ; f += 1000) { const { data } = await db.from("event_edition").select("id, series_id, edition_label, event_series(name)").order("id").range(f, f + 999); eds.push(...(data ?? [])); if ((data ?? []).length < 1000) break; }
const ed = new Map(eds.map((e) => [e.id, e]));
const PRESS_SITES = ["dronelife.com","dronexl.co","securityindustry.org","sourcesecurity.com","ifsecglobal.com","asmag.com","securityinfowatch.com","prnewswire.com","businesswire.com","globenewswire.com","einpresswire.com","technode.global","army-technology.com","airforce-technology.com","janes.com","shephardmedia.com","aviationweek.com","suasnews.com","commercialuavnews.com","unmannedairspace.info","dronedj.com","wikipedia.org","linkedin.com","facebook.com","youtube.com","x.com","twitter.com","eventbrite.com","10times.com","eventseye.com","allevents.in","publicnow.com","murciaeconomia.com","smartpatrol.nl","web.archive.org","techuk.org"];
const hostOf = (u: string) => { try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ""); } catch { return ""; } };
const PRESS = { test: (u: string) => PRESS_SITES.some((d) => hostOf(u) === d || hostOf(u).endsWith(`.${d}`)) };
const NEWSPATH = /(\/news\/|\/nieuws\/|\/aktuelles\/|\/actualites?\/|\/noticias?\/|\/notizie\/|\/press|\/presse|\/media\/|\/blog\/|\/article|\/artikel|\/\d{4}\/\d{2}\/|\.pdf($|\?)|\/uploads\/|\/wp-content\/)/i;
const rows: string[] = ["series\tedition\taddress\twhy\tdetail_id"];
const seen = new Set<string>();
let flagged = 0;
for (const r of all) {
  const e = ed.get(r.edition_id); if (!e) continue;
  const why = [PRESS.test(r.value) ? "third-party or press site" : "", NEWSPATH.test(r.value) ? "news, press or file address" : ""].filter(Boolean).join("; ");
  if (!why) continue;
  flagged++;
  const key = `${e.series_id}|${r.value}`; if (seen.has(key)) continue; seen.add(key);
  rows.push([e.event_series?.name, e.edition_label, r.value, why, r.detail_id].join("\t"));
}
fs.writeFileSync(out, rows.join("\n"));
console.log({ websiteRows: all.length, flaggedRows: flagged, flaggedSeriesAddresses: rows.length - 1 });
process.exit(0);
