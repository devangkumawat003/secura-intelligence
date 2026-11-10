/**
 * Belgian drone approvals on the Waivers page (owner, 3 Nov 2026). Belgium has no FAA-style waiver list: for police and
 * fire the public approvals are (1) the municipal council's prior permission for a visible mobile camera (drone) under
 * the camera law (WPA art. 25/4), and (2) flight approvals for drone-in-a-box / BVLOS operations (e.g. skeyes).
 * For every saved page whose title is such a decision, a code-parsed register record (kind "waiver") is written next to
 * it: authority, reference, date and agency come only from the record's own title, address and date. Never a fact.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/approvals-be.mts [--dry]
 */
import { jobDb } from "@/modules/collectors/server/db";
import { recordRegister } from "@/modules/collectors/server/save";
const dry = process.argv.includes("--dry");
const db = jobDb();
const FEEDS = ["approvals", "approvals-wal", "approvals-news", "lokaal-beslist", "deliberations", "councils", "councils-2", "council-pdfs", "rooftops", "rooftops-wal", "frameworks"];
const APPROVAL = /(principi[eë]le toestemming|toestemming|toelating|machtiging|autorisation|approbation de l'utilisation|accord de principe|groen licht|green light).*(dron|cam[eé]ra mobile|mobiele camera|drone-in-a-box)|(dron|cam[eé]ra mobile|mobiele camera|drone-in-a-box).*(toestemming|toelating|machtiging|autorisation|accord de principe|groen licht)/i;
const NOT = /filmen|filmopname|filmopnames|vergunning voor het filmen|toeristisch|evenement|wedstrijd|verbod|interdiction|loisir|hobby|vuurwerk|show|promofilm|reclame/i;
const MONTHS: Record<string, string> = { janvier: "01", fevrier: "02", "février": "02", mars: "03", avril: "04", mai: "05", juin: "06", juillet: "07", aout: "08", "août": "08", septembre: "09", octobre: "10", novembre: "11", decembre: "12", "décembre": "12" };

const { data: approvalsFeed } = await db.from("feed").select("id").eq("source_url", "research:be:approvals").single();
const { data: feeds } = await db.from("feed").select("id, source_url").in("source_url", FEEDS.map((s) => `research:be:${s}`));
const ids = new Set<string>();
for (const f of feeds ?? []) for (let o = 0; ; o += 1000) { const { data } = await db.from("feed_hit").select("source_item_id").eq("feed_id", f.id).range(o, o + 999); (data ?? []).forEach((h) => ids.add(h.source_item_id)); if ((data ?? []).length < 1000) break; }
const items: { id: string; url: string; title: string | null; publish_date: string | null; publisher: string | null }[] = [];
const list = [...ids];
for (let i = 0; i < list.length; i += 200) { const { data } = await db.from("source_item").select("id, url, title, publish_date, publisher").in("id", list.slice(i, i + 200)); items.push(...(data ?? [])); }

let n = 0;
for (const s of items) {
  const title = s.title ?? "";
  if (!APPROVAL.test(title) || NOT.test(title)) continue;
  // Only approvals for police or fire (camera permissions, police drone use), not permits for film crews or events.
  if (!/politie|police|korpschef|\bPZ\b|\bZP\b|politiezone|zone de police|cam[eé]ra|cameratoezicht|brandweer|secours|droneteam|skeyes/i.test(title) || /navitronics|museum|opnames|vangactie/i.test(title)) continue;
  const url = s.url;
  // Authority and date: Lokaal Beslist titles are "<Gemeente>: <item>"; deliberations.be addresses carry the commune and day.
  let place = /^([^:|]{2,40}): /.exec(title)?.[1]?.trim() ?? null;
  let issued = s.publish_date;
  const dl = /deliberations\.be\/([^/]+)\/decisions\/(\d{2})-([a-zéû]+)-(\d{4})/.exec(url);
  if (dl) { place = dl[1]!.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); const m = MONTHS[dl[3]!]; if (m) issued = `${dl[4]}-${m}-${dl[2]}`; }
  const skeyes = /skeyes|groen licht|green light/i.test(title + url);
  const authority = skeyes ? "skeyes / SkeyDrone (airspace)" : dl ? `Conseil communal ${place ?? ""}`.trim() : /lokaalbeslist/.test(url) ? `Gemeenteraad / college ${place ?? ""}`.trim() : (s.publisher ?? "Municipal council");
  // The agency: the zone the title names, else the authority's municipality.
  const rawZone = /(?:politiezone|lokale politie|police locale|zone de police|\bZP\b|\bPZ\b)\s+(?:de |du |des |d'|la |van )?[«"'‘]?\s*([A-Za-zÀ-ÿ'’\-\/]+(?: [A-Za-zÀ-ÿ'’\-\/]+){0,3})/i.exec(title)?.[1];
  const zone = rawZone
    ?.split(/\s+(?:tot|voor|op|om|pour|sur|en|et|in|omtrent|aanvraag|gebruik|principi\S*|autoris\S*|images|n|n°|ndeg|nr)\b|\s+[-–:]/i)[0]
    ?.replace(/^PZ\s+/i, "")
    .replace(/[»"'’,.:;-]+$/, "")
    .trim();
  const party = zone && zone.length > 1 && !/^(du territoire|het grondgebied|territoire)/i.test(zone) ? `Police zone ${zone.replace(/^(\w)/, (c) => c.toUpperCase())}` : place ?? "Unknown";
  const reference = /(\d{4}_[A-Z]{2,4}_\d{3,6})/.exec(title)?.[1] ?? (dl ? url.split("/").slice(-1)[0]!.slice(0, 80) : url.split("/").slice(-1)[0]!.slice(0, 80));
  const section = skeyes ? "Flight approval: drone-in-a-box operations" : "Camera law (WPA art. 25/4): prior permission for a visible mobile camera (drone)";
  n++;
  console.log(`${issued ?? "?"} | ${party} | ${authority} | ${reference} | ${title.slice(0, 90)}`);
  if (dry) continue;
  const err = await recordRegister(db, s.id, approvalsFeed!.id, {
    kind: "waiver",
    register: authority,
    fields: { reference, noticeType: "approval", title, partyName: party, country: "BE", lifecycle: null, publishedOn: issued, deadlineAt: null, awardedOn: null, contractEnd: null, amount: null, currency: null, cpvCodes: [], supplierNames: [], dockWords: [], issuedOn: issued, expiresOn: null, waiverSections: [section] },
  });
  if (err) console.log("   ! " + err);
}
console.log(`${n} approvals${dry ? " (dry run)" : " written"}`);
