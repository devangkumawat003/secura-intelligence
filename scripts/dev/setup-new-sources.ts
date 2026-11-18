/**
 * Dev only (18 Nov 2026, owner approval: the source types Dock Radar 2.0 reads and we did not): adds them as the
 * DB-test approver through the app's own RPCs, the way Settings does, and switches them on. Idempotent: a source
 * whose address (feeds) or name (registers) already exists is left as it is and reported.
 *
 *   npx tsx --env-file=.env.local scripts/dev/setup-new-sources.ts [--dry]
 *
 * - Drone trade press RSS (feed_url, "Newsroom: …"): only items whose title has a dock word are opened
 *   ("[title words: …]" in the note, `tradePressTitleWords`). DroneXL already exists as "Newsroom: DroneXL" (the
 *   market study, 3 Nov 2026, drone-word filter); it is left as it is.
 * - DJI FlightHub Case Planet (feed_url, monthly): every international case saved as a page; China counted only.
 * - Registers (set_register_feed + confirm_register_terms + set_feed_enabled): AusTender (OCDS), the permit lists
 *   ENAC Italy, ILT Netherlands and CASA Australia (`list_page`), and BOAMP France (`boamp`, needs S-local-52: until
 *   it is applied the database refuses the adapter and the script says so and goes on).
 */
import { tradePressTitleWords } from "../../src/modules/collectors/rules/keywords";
import { AUSTENDER_CONFIG } from "../../src/modules/collectors/rules/ocds";
import { CASE_PLANET_URL } from "../../src/modules/collectors/rules/case-planet";
import { BOAMP_API_URL } from "../../src/modules/collectors/rules/boamp";
import { permitListConfigSchema } from "../../src/modules/collectors/rules/permit-list";
import { signInAs } from "../../tests/db/helpers";

const dry = process.argv.includes("--dry");
const today = "18 Nov 2026";

type FeedSpec = { name: string; url: string; also?: string[]; schedule: "daily" | "monthly"; note: string };

const titleWords = `[title words: ${tradePressTitleWords().join(", ")}]`;
const pressNote = (outlet: string, extra = "") =>
  `Drone trade press (${outlet}), added ${today} with the sources Dock Radar 2.0 reads. Only items whose title has a dock word are opened, in full.${extra} ${titleWords}`;

export const FEEDS: FeedSpec[] = [
  { name: "Newsroom: DroneDJ", url: "https://dronedj.com/feed/", schedule: "daily", note: pressNote("DroneDJ") },
  { name: "Newsroom: DroneXL", url: "https://dronexl.co/feed.xml", also: ["https://dronexl.co/feed/"], schedule: "daily", note: pressNote("DroneXL") },
  { name: "Newsroom: sUAS News", url: "https://www.suasnews.com/feed/", schedule: "daily", note: pressNote("sUAS News", " The feed holds about a day of items; older pages (?paged=N) are read back to the last run.") },
  { name: "Newsroom: DroneLife", url: "https://dronelife.com/feed/", schedule: "daily", note: pressNote("DroneLife", " Older pages (?paged=N) are read back to the last run.") },
  { name: "Newsroom: UAS Weekly", url: "https://uasweekly.com/feed/", schedule: "daily", note: pressNote("UAS Weekly", " uasweekly.com refuses this host, so the feed and its articles come through Firecrawl.") },
  {
    name: "DJI FlightHub Case Planet",
    url: CASE_PLANET_URL,
    schedule: "monthly",
    note: `DJI's public map of its dock case studies (added ${today}). Each international case is saved as a page in DJI's own words, and saved again when its words change; China cases are counted, never saved. A vendor's own case study: the reader proposes, a person decides.`,
  },
];

type RegisterSpec = { name: string; kind: "tender" | "waiver"; adapter: string; country: string; authority: string; url: string; config: Record<string, unknown>; cadence: number; terms: string };

const permit = (c: Record<string, unknown>) => permitListConfigSchema.parse(c) as unknown as Record<string, unknown>;

export const REGISTERS: RegisterSpec[] = [
  {
    name: "AU contract notices (AusTender)",
    kind: "tender",
    adapter: "ocds",
    country: "AU",
    authority: "AusTender (Department of Finance)",
    url: AUSTENDER_CONFIG.apiUrl,
    config: { ...AUSTENDER_CONFIG },
    cadence: 1,
    terms: `AusTender OCDS API: public contract notices, no key or login; checked ${today} by the dev setup script. Owner to confirm the reuse terms before production.`,
  },
  {
    name: "IT APR operators (ENAC)",
    kind: "waiver",
    adapter: "list_page",
    country: "IT",
    authority: "ENAC (Ente Nazionale per l'Aviazione Civile)",
    url: "https://moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp",
    config: permit({
      register: "enac_it",
      listName: "ENAC Lista unificata operatori APR",
      publisher: "ENAC",
      language: "it",
      format: "html_table",
      encoding: "windows-1252",
      columns: { reference: "Numero Autorizzazione", operator: "Operatore", issuedOn: "Data", expiresOn: "Data Scadenza" },
      dockColumns: ["Modello"],
      skipWhen: [{ column: "@row", pattern: "Cancellato" }],
      operatorStripPattern: "<br\\s*/?>\\s*pec:.*$",
      exclude: ["s r l", "s p a", "s r l s"],
      rowUrl: "https://moduliweb.enac.gov.it/applicazioni/SAPR/APR_Lista_Unificata.asp?aut={ref}",
      noticeType: "Autorizzazione",
    }),
    cadence: 7,
    terms: `ENAC's unified APR operator list: a public page, no login; checked ${today} by the dev setup script (453 rows). Owner to confirm the reuse terms before production.`,
  },
  {
    name: "NL UAS operators (ILT)",
    kind: "waiver",
    adapter: "list_page",
    country: "NL",
    authority: "Inspectie Leefomgeving en Transport (ILT)",
    url: "https://www.ilent.nl/documenten/lijsten/luchtvaart/databestanden/overzicht-uas-operators",
    config: permit({
      register: "ilt_nl",
      listName: "ILT Overzicht UAS-operators (specifieke categorie)",
      publisher: "Inspectie Leefomgeving en Transport",
      language: "nl",
      format: "csv",
      csvLinkPattern: 'href="(https://www\\.ilent\\.nl/site/binaries/[^"]+overzicht-uas-operators/[^"]+\\.csv)"',
      delimiter: ";",
      headerCleanPattern: "\\s*\\[.*$",
      columns: { reference: "Authorisation number", operator: "UAS operator name", issuedOn: "Issue date", expiresOn: "Expiry date OA" },
      dockColumns: ["Remarks"],
      skipWhen: [{ column: "Remarks", pattern: "^(Revoked|Expired)" }],
      rowUrl: "https://www.ilent.nl/documenten/lijsten/luchtvaart/databestanden/overzicht-uas-operators?aut={ref}",
      noticeType: "Operational authorisation",
    }),
    cadence: 7,
    terms: `ILT's open-data CSV of UAS operators in the Specific category, linked from its public data page; no login; checked ${today} by the dev setup script (385 rows). ilent.nl answers 403 after a burst: weekly, two requests a sync. Owner to confirm the reuse terms before production.`,
  },
  {
    name: "AU ReOC holders (CASA)",
    kind: "waiver",
    adapter: "list_page",
    country: "AU",
    authority: "Civil Aviation Safety Authority (CASA)",
    url: "https://www.casa.gov.au/drones/remotely-piloted-aircraft-operators-certificate/remotely-piloted-aircraft-operators-certificate-reoc-holders",
    config: permit({
      register: "casa_reoc",
      listName: "CASA Remotely piloted aircraft operator's certificate (ReOC) holders",
      publisher: "Civil Aviation Safety Authority",
      language: "en",
      format: "label_blocks",
      fetch: "firecrawl",
      searchParam: "search_api_fulltext",
      // Words from operator_classes, one search each (about 4 to 8 Firecrawl credits a sync); rows are still checked against all of it.
      searchWords: ["police", "fire", "emergency", "rescue"],
      maxPagesPerSearch: 3,
      labels: ["Certificate number", "Trading names", "Aircraft operations", "Issued date", "Expiry date", "Location"],
      columns: { reference: "Certificate number", operator: "@heading", issuedOn: "Issued date", expiresOn: "Expiry date" },
      exclude: ["pty"],
      rowUrl: "https://www.casa.gov.au/drones/remotely-piloted-aircraft-operators-certificate/remotely-piloted-aircraft-operators-certificate-reoc-holders?search_api_fulltext={ref}",
      noticeType: "ReOC",
    }),
    cadence: 7,
    terms: `CASA's public ReOC holder search, no login; casa.gov.au refuses this host, so it is read through Firecrawl (owner decision 16); checked ${today} by the dev setup script. Owner to confirm the reuse terms before production.`,
  },
  {
    name: "FR tenders (BOAMP)",
    kind: "tender",
    adapter: "boamp",
    country: "FR",
    authority: "BOAMP (DILA)",
    url: BOAMP_API_URL,
    config: { register: "boamp" },
    cadence: 1,
    terms: `BOAMP open data on Opendatasoft (Licence Ouverte), no key or login; checked ${today} by the dev setup script. Owner to confirm before production.`,
  },
];

async function main() {
  const db = await signInAs("approver");
  const { data: existing, error } = await db.from("feed").select("id, name, kind, source_url");
  if (error) throw new Error(`read feeds: ${error.message}`);
  const byUrl = new Map((existing ?? []).filter((f) => f.source_url).map((f) => [f.source_url as string, f]));
  const byName = new Map((existing ?? []).map((f) => [f.name, f]));

  for (const f of FEEDS) {
    const have = [f.url, ...(f.also ?? [])].map((u) => byUrl.get(u)).find(Boolean);
    if (have) {
      console.log(`kept      ${f.name}: already a source ("${have.name}", ${have.source_url}); left as it is`);
      continue;
    }
    console.log(`${dry ? "would add" : "add      "} ${f.name} · ${f.url} · ${f.schedule}`);
    if (dry) continue;
    const r = await db.rpc("create_feed", { p_kind: "feed_url", p_lane: "news", p_name: f.name, p_language: "en", p_source_url: f.url, p_enabled: true, p_schedule: f.schedule, p_level: "europe", p_trust: "strong", p_note: f.note });
    if (r.error) throw new Error(`${f.name}: ${r.error.message}`);
  }

  for (const reg of REGISTERS) {
    const have = byName.get(reg.name);
    if (have) {
      console.log(`kept      ${reg.name}: already a data source`);
      continue;
    }
    console.log(`${dry ? "would add" : "add      "} ${reg.name} · ${reg.adapter} · ${reg.country} · every ${reg.cadence} day(s)`);
    if (dry) continue;
    const r = await db.rpc("set_register_feed", {
      p_feed_id: null as unknown as string,
      p_name: reg.name,
      p_register_kind: reg.kind,
      p_adapter: reg.adapter,
      p_authority: reg.authority,
      p_country: reg.country,
      p_source_url: reg.url,
      p_config: reg.config as never,
      p_cadence_days: reg.cadence,
      p_reason: `dev setup (${today}): sources Dock Radar 2.0 reads`,
    });
    if (r.error) {
      // 23514 = check_violation: the adapter is not in feed.adapter's CHECK yet (S-local-52 not applied).
      if (r.error.code === "23514" && reg.adapter === "boamp") {
        console.log(`skipped   ${reg.name}: the database does not accept the "${reg.adapter}" connector yet (S-local-52 not applied)`);
        continue;
      }
      throw new Error(`${reg.name}: ${r.error.message}`);
    }
    const id = r.data;
    const t = await db.rpc("confirm_register_terms", { p_feed_id: id, p_note: reg.terms });
    if (t.error) throw new Error(`${reg.name} terms: ${t.error.message}`);
    const e = await db.rpc("set_feed_enabled", { p_feed_id: id, p_enabled: true, p_reason: `dev setup (${today})` });
    if (e.error) throw new Error(`${reg.name} enable: ${e.error.message}`);
    console.log(`          ${reg.name}: ${id}`);
  }
}

// Run only as the script (the specs are also read by a dev probe).
if (process.argv[1]?.endsWith("setup-new-sources.ts"))
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
