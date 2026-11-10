/**
 * Flemish local decisions from Lokaal Beslist (owner decision 16, 3 Nov 2026): the portal's own search feed gives each
 * agenda item's title, governing body, municipality, session date and the decision's address. Many municipal hosts fail
 * (bad certificates, timeouts), so each item is saved as the portal's record, like a TED notice rendered from its API,
 * through the register lane's saveRendered (the reader proposes). Pace: ~1 request per second.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/lblod-save.mts [slug] [term …]
 * With terms, KEEP (title must match) comes from env KEEP (regex), default drone|dron|citymesh|in-a-box; the POL filter is skipped.
 */
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { saveRendered, type SaveContext } from "@/modules/collectors/server/save";
const db = jobDb();
const B = "https://lokaalbeslist.vlaanderen.be/search/agenda-items/search";
const one = (v: unknown): string => (Array.isArray(v) ? String(v[0] ?? "") : String(v ?? "")).replace(/\s+/g, " ").trim();
const BAN = /politieverordening|verbod|rally|festival|politiereglement|wi-?fi|\b0G\b|antenne|huurovereenkomst/i;
const KEEP = /drone|dron|citymesh|in-a-box/i;
const POL = /politie|brandweer|hulpverlening|camera|toestemming|aankoop|aankopen|gunning|citymesh|veiligheid|zone|dronepad/i;
const [slugArg, ...termArgs] = process.argv.slice(2);
const slug = slugArg ?? "lokaal-beslist";
const TERMS = termArgs.length ? termArgs : ["drone", "drones", "Citymesh"];
const custom = termArgs.length > 0;
const KEEP2 = process.env.KEEP ? new RegExp(process.env.KEEP, "i") : KEEP;
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:be:${slug}`).single();
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
const runId = begin.data?.[0]?.run_id ?? null;
const ctx: SaveContext = { db, feedId: feed!.id, runId, accountHintId: null, accountHintName: null, language: "nl", country: "BE", tier: "primary", isPrimaryPublisher: true, judge: false, autoRead: true };
const items = new Map<string, Record<string, unknown>>();
for (const term of TERMS) {
  for (let page = 0; page < 20; page++) {
    const res = await fetch(`${B}?filter%5B_all%5D=${encodeURIComponent(term)}&page%5Bsize%5D=100&page%5Bnumber%5D=${page}`, { headers: { "user-agent": "SecuraIntelligence research (owner-approved)" } });
    const json = (await res.json()) as { data?: { attributes: Record<string, unknown> }[] };
    for (const it of json.data ?? []) { const a = it.attributes; const id = one(a.uuid); if (id) items.set(id, a); }
    if ((json.data ?? []).length < 100) break;
    await sleep(1000);
  }
  await sleep(1000);
}
let saved = 0, kept = 0;
for (const [id, a] of items) {
  const title = one(a.title);
  if (custom ? !KEEP2.test(title) : !KEEP.test(title) || !POL.test(title) || (BAN.test(title) && !/safety drone|in-a-box/i.test(title))) continue;
  kept++;
  const place = one(a.governing_body_location_name) || one(a.abstract_governing_body_location_name);
  const body = one(a.governing_body_name) || one(a.governing_body_classification_name);
  const date = one(a.session_started_at || a.session_planned_start).slice(0, 10);
  const desc = [...new Set([one(a.description), one(a.resolution_description)].filter((d) => d && d !== title))];
  const text = [title, ...desc, "", `Bestuursorgaan: ${body}`, `Gemeente: ${place}`, `Zitting: ${date}`, `Besluit gepubliceerd op: ${one(a.uri)}`, `Bron: Lokaal Beslist (Vlaamse overheid), agendapunt ${id}`].join("\n");
  const page = { url: `https://lokaalbeslist.vlaanderen.be/agendapunten/${id}`, title: `${place}: ${title}`.slice(0, 300), publisher: "Lokaal Beslist (Vlaamse overheid)", publishDate: date || null, language: "nl", text: text.padEnd(220, " ") };
  const o = await saveRendered(ctx, page);
  if (o.kind === "saved" && o.created) saved++;
  console.log(`${date} ${place} | ${title.slice(0, 90)} → ${o.kind}${o.kind === "saved" ? ` ${o.proposals} suggestions${o.parkedNames.length ? " parked: " + o.parkedNames.join(", ") : ""}` : " " + ("reason" in o ? o.reason : "")}`);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: kept, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
console.log(`kept ${kept} of ${items.size}, saved ${saved}`);
