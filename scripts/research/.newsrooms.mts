// Newsroom RSS / Atom feeds for Belgium (owner decision 16): each kept item (title has a drone word) is opened and
// saved in full through the feed runner, like every other collected page. Checked live 3 Nov 2026 (items in the feed).
import { jobDb } from "@/modules/collectors/server/db";
import { runFeed } from "@/modules/collectors/server/runner";
const db = jobDb();
const FEEDS = [
  ["VRT NWS (nl)", "https://www.vrt.be/vrtnws/nl.rss.articles.xml", "nl"],
  ["VRT NWS (fr)", "https://www.vrt.be/vrtnws/fr.rss.articles.xml", "fr"],
  ["HLN", "https://www.hln.be/home/rss.xml", "nl"],
  ["Knack", "https://www.knack.be/feed/", "nl"],
  ["KW (Krant van West-Vlaanderen)", "https://kw.be/feed/", "nl"],
  ["BRUZZ", "https://www.bruzz.be/rss.xml", "nl"],
  ["TVL (Limburg)", "https://www.tvl.be/rss", "nl"],
  ["Dronewatch", "https://www.dronewatch.nl/feed/", "nl"],
  ["DroneXL", "https://dronexl.co/feed/", "en"],
] as const;
const WORDS = ["drone", "drohne", "rpas"];
for (const [name, url, lang] of FEEDS.slice(3)) {
  const { data: id, error } = await db.rpc("create_feed", { p_kind: "feed_url", p_lane: "news", p_name: `Newsroom: ${name}`, p_country: "BE", p_language: lang, p_enabled: true, p_source_url: url, p_cadence_days: 1, p_budget_run: 30, p_budget_month: 600, p_note: "Newsroom RSS for the market study (owner decision 16). Only items whose title has a drone word are opened, in full." });
  if (error || !id) { console.log(name, "create_feed failed:", error?.message); continue; }

  const r = await runFeed(id, "ui", db);
  console.log(`${name}: ${r.status} · ${r.found} drone items · ${r.saved} saved · ${r.known} known · ${r.proposals} suggestions${r.failures.length ? " · failures: " + r.failures.join("; ").slice(0, 200) : ""}${r.message ? " · " + r.message : ""}`);
}
