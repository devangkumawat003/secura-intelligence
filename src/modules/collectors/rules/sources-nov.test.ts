import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { boampConfigSchema, boampDescriptions, boampLifecycle, boampRecordSchema, boampRecordToPage, boampRelevant, boampWhere } from "./boamp";
import { casePlanetPage, isCasePlanetUrl, parseCasePlanet } from "./case-planet";
import { needsOlderPage, nextFeedPageUrl } from "./feed-pages";
import { isNewsCapped, mergeNewsItems, newsSince, newsWindowQueries, type RssItem } from "./google-news";
import { tradePressTitleWords } from "./keywords";
import { AUSTENDER_CONFIG, ocdsConfigSchema, ocdsFirstPageUrl, ocdsRelevant, ocdsReleaseSchema, ocdsReleaseToPage } from "./ocds";
import { accountWatchQueries, countryNewsQueries, pluralPhrase, withPlurals } from "./queries";

// Sources added 18 Nov 2026 (Dock Radar parity): fixtures are small copies of the live answers, contacts redacted.
const fixture = (name: string) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");

describe("Google News: quoted English dock phrases carry their plural (Dock Radar D186)", () => {
  it.each([
    ["drone station", "en", "drone stations"],
    ["docking station", "en", "docking stations"],
    ["first responder drone", "en", "first responder drones"],
    ["drone as first responder", "en", "drones as first responders"],
    ["drone in a box", "en", null],
    ["drones as a first responder", "en", null],
    ["Automated Deployment System", "en", null],
    ["dock", "en", null],
    ["drone-in-a-box", "en", null],
    ["drone i boks", "no", null],
  ])("pluralPhrase(%j, %s) = %j", (phrase, lang, plural) => expect(pluralPhrase(phrase, lang)).toBe(plural));
  it("adds the plural next to its singular, once, in the same OR group", () => {
    expect(withPlurals(["dock", "drone station", "drone stations"], "en")).toEqual(["dock", "drone station", "drone stations"]);
    const q = accountWatchQueries({ names: ["Metro Police"], country: "GB", language: "en", domain: null });
    expect(q[0]?.query).toBe('"Metro Police" (drone OR drones OR UAV) (dock OR drone-in-a-box OR "drone as first responder" OR "drones as first responders")');
  });
  it("the country news searches stay one query per dock group", () => {
    const q = countryNewsQueries("en", "GB", undefined, 0).map((x) => x.query);
    expect(q.some((x) => x.includes('"drone station" OR "drone stations"'))).toBe(true);
    // 8 agency searches + 2 dock groups + 1 maker search (owner decision 25).
    expect(q.length).toBeLessThanOrEqual(11);
  });
});

describe("Google News: a capped search is asked again by date (rules/google-news.ts)", () => {
  const now = new Date("2026-11-18T09:00:00Z");
  it.each([
    [100, true],
    [95, true],
    [94, false],
    [0, false],
  ])("%i results capped: %s", (n, capped) => expect(isNewsCapped(n)).toBe(capped));
  it("since = last run less two days, else the first-run look-back", () => {
    expect(newsSince("2026-11-17T09:00:00Z", now, 365).toISOString()).toBe("2026-11-15T09:00:00.000Z");
    expect(newsSince(null, now, 30).toISOString()).toBe("2026-10-19T09:00:00.000Z");
  });
  it.each([
    ["one window", 1, ["politie drone after:2026-11-15"]],
    ["day slices, the last open-ended", 7, ["politie drone after:2026-11-15 before:2026-11-16", "politie drone after:2026-11-16 before:2026-11-17", "politie drone after:2026-11-17 before:2026-11-18", "politie drone after:2026-11-18"]],
  ])("%s", (_c, slices, expected) => {
    expect(newsWindowQueries("politie drone", new Date("2026-11-15T09:00:00Z"), now, slices)).toEqual(expected);
  });
  it("a long window gets at most seven wider slices, and our own date operators are replaced", () => {
    const q = newsWindowQueries("politie drone after:2020-01-01 when:7d", new Date("2025-11-18T00:00:00Z"), now, 7);
    expect(q).toHaveLength(7);
    expect(q[0]).toBe("politie drone after:2025-11-18 before:2026-01-10");
    expect(q.every((x) => !x.includes("2020") && !x.includes("when:"))).toBe(true);
  });
  it("merges each story once (same link, or same publisher and title)", () => {
    const it1: RssItem = { title: "Police drone", link: "https://news.google.com/rss/articles/a", publishedAt: null, sourceName: "BBC", sourceUrl: null };
    const it2: RssItem = { ...it1, link: "https://news.google.com/rss/articles/b" };
    const it3: RssItem = { ...it1, title: "Fire drone", link: "https://news.google.com/rss/articles/c" };
    expect(mergeNewsItems([[it1], [it1, it2, it3]]).map((x) => x.link)).toEqual([it1.link, it3.link]);
  });
});

describe("newsroom feeds: older WordPress pages and trade-press title words", () => {
  it.each([
    ["https://www.suasnews.com/feed/", 2, "https://www.suasnews.com/feed/?paged=2"],
    ["https://dronelife.com/feed", 3, "https://dronelife.com/feed?paged=3"],
    ["https://dronexl.co/feed.xml", 2, null],
    ["https://www.vrt.be/vrtnws/nl.rss.articles.xml", 2, null],
    ["https://www.suasnews.com/feed/", 1, null],
  ])("nextFeedPageUrl(%s, %i) = %s", (url, n, next) => expect(nextFeedPageUrl(url, n)).toBe(next));
  const item = (publishedAt: string | null): RssItem => ({ title: "t", link: `https://x.test/${publishedAt}`, publishedAt, sourceName: null, sourceUrl: null });
  const since = new Date("2026-11-15T00:00:00Z");
  it.each([
    ["all newer than the last run", [item("2026-11-17T00:00:00Z"), item("2026-11-16T00:00:00Z")], 2, true],
    ["reaches the last run", [item("2026-11-17T00:00:00Z"), item("2026-11-14T00:00:00Z")], 2, false],
    ["nothing new on the page (the feed ignores ?paged)", [item("2026-11-17T00:00:00Z")], 0, false],
    ["no dates", [item(null)], 1, false],
  ])("needsOlderPage: %s", (_c, page, added, more) => expect(needsOlderPage(page, added, since)).toBe(more));
  it("title words: dock words and dock-only aircraft, nothing that matches inside other words", () => {
    const w = tradePressTitleWords();
    expect(w).toEqual(expect.arrayContaining(["dock", "drone-in-a-box", "first responder drone", "dfr", "matrice 4td"]));
    expect(w).not.toEqual(expect.arrayContaining(["nest"]));
    expect(w).not.toContain("diab");
    expect(w).not.toContain("docking station"); // covered by "dock"
    const keep = (t: string) => w.some((x) => t.toLowerCase().includes(x));
    expect(keep("Axon Makes $1.2 Billion Investment in Skydio to Accelerate Drone as First Responder Technology")).toBe(true);
    expect(keep("New Dronetag receiver tackles a major Remote ID detection gap for DFR")).toBe(true);
    expect(keep("DJI Mic Mini Turns Up on Ro Khanna")).toBe(false);
  });
});

describe("BOAMP (France, Opendatasoft API)", () => {
  const cfg = boampConfigSchema.parse({});
  const recs = (JSON.parse(fixture("boamp-records.json")) as { results: unknown[] }).results.map((r) => boampRecordSchema.parse(r));
  const byId = (id: string) => recs.find((r) => r.idweb === id);
  it("asks for notices since the day with a subject word", () => {
    expect(boampWhere(["drone", "aéronef sans pilote"], "2026-11-01")).toBe(`dateparution >= date'2026-11-01' and (search(objet, "drone") or search(objet, "aéronef sans pilote"))`);
  });
  it.each([
    ["26-107849", true],
    ["26-106328", true],
    ["26-100405", false], // "Aubeterre-sur-Dronn": the API's word search matched, the whole-word check does not
  ])("%s relevant: %s", (id, yes) => {
    const r = byId(id);
    expect(r).toBeDefined();
    expect(r && boampRelevant(r, cfg)).toBe(yes);
  });
  it("leaves out a skipped family (notices also on TED)", () => {
    const r = byId("26-106328");
    expect(r && boampRelevant(r, { ...cfg, skipFamilies: ["JOUE"] })).toBe(false);
  });
  it.each([
    ["APPEL_OFFRE", "open"],
    ["ATTRIBUTION", "awarded"],
    ["PRE-INFORMATION", "early"],
    ["ANNULATION", "cancelled"],
    ["RECTIFICATIF", null],
  ])("lifecycle %s = %s", (nature, lifecycle) => expect(boampLifecycle(nature)).toBe(lifecycle));
  it("a notice as a page: BOAMP's words, the winner, no contact details", () => {
    const award = byId("26-106328");
    const page = award && boampRecordToPage(award);
    expect(page?.fields).toMatchObject({ reference: "26-106328", partyName: "Université de Rouen Normandie", lifecycle: "awarded", supplierNames: ["Mobile Geophysical technologies GmbH"], country: "FR", awardedOn: null });
    expect(page?.url).toBe("https://www.boamp.fr/pages/avis/?q=idweb:26-106328");
    const open = byId("26-107849");
    const p2 = open && boampRecordToPage(open);
    expect(p2?.text).toContain("Acheteur : Grand Port Maritime De Marseille");
    expect(p2?.text).not.toContain("@");
    expect(p2?.fields.deadlineAt).toBe("2026-11-23T12:00:00+00:00");
  });
  it("descriptions: titles and descriptions only, eForms text nodes included", () => {
    expect(boampDescriptions(JSON.stringify({ a: { description: "Achat de drones", nomContact: "x@y.fr", lot: [{ "cbc:Description": { "#text": "Lot drone" } }] } }))).toEqual(["Achat de drones", "Lot drone"]);
    expect(boampDescriptions("not json")).toEqual([]);
  });
});

describe("AusTender through the OCDS adapter (config only)", () => {
  const cfg = ocdsConfigSchema.parse(AUSTENDER_CONFIG);
  const pkg = JSON.parse(fixture("austender-releases.json")) as { releases: Record<string, unknown>[] };
  const real = pkg.releases[0] ?? {};
  // The live release (a pager contract) with its contract text swapped for a drone one: same shape.
  const drone = { ...real, contracts: (real.contracts as Record<string, unknown>[]).map((c) => ({ ...c, description: "Supply of remotely piloted aircraft (drone) systems" })) };
  it("dates go in the path; Find a Tender keeps updatedFrom", () => {
    const since = new Date("2026-11-16T00:00:00Z");
    const now = new Date("2026-11-18T00:00:00Z");
    expect(ocdsFirstPageUrl(cfg.apiUrl, since, now)).toBe("https://api.tenders.gov.au/ocds/findByDates/contractPublished/2026-11-16T00:00:00Z/2026-11-18T00:00:00Z");
    expect(ocdsFirstPageUrl("https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages", since, now)).toBe("https://www.find-tender.service.gov.uk/api/1.0/ocdsReleasePackages?updatedFrom=2026-11-16T00%3A00%3A00&limit=100");
  });
  it("reads the contract text for relevance (no CPV on AusTender)", () => {
    expect(ocdsRelevant(ocdsReleaseSchema.parse(real), cfg)).toBe(false);
    expect(ocdsRelevant(ocdsReleaseSchema.parse(drone), cfg)).toBe(true);
  });
  it("buyer from procuringEntity, amount from the contract's string value, AU, the API's record as the address", () => {
    const page = ocdsReleaseToPage(drone, cfg, "AusTender");
    expect(page?.url).toBe("https://api.tenders.gov.au/ocds/findById/CN4289349");
    expect(page?.title).toBe("Supply of remotely piloted aircraft (drone) systems");
    expect(page?.fields).toMatchObject({ partyName: "Department of Parliamentary Services", country: "AU", lifecycle: "awarded", amount: 19099.72, currency: "AUD", supplierNames: ["Brighton Technologies Group Pty Ltd"], contractEnd: "2029-11-09" });
  });
  it("a notice address needs one of its placeholders", () => {
    expect(ocdsConfigSchema.safeParse({ ...AUSTENDER_CONFIG, noticeUrl: "https://x.test/{contractId}" }).success).toBe(true);
    expect(ocdsConfigSchema.safeParse({ ...AUSTENDER_CONFIG, noticeUrl: "https://x.test/notice" }).success).toBe(false);
  });
});

describe("DJI FlightHub Case Planet", () => {
  const parsed = parseCasePlanet(fixture("case-planet.html"));
  it("reads the international cases in English and counts China cases", () => {
    expect("error" in parsed).toBe(false);
    if ("error" in parsed) return;
    expect(parsed.cases.map((c) => c.title)).toEqual([expect.stringContaining("Thailand DMCR"), expect.stringContaining("Dubai"), expect.stringContaining("Hong Kong")]);
    expect(parsed.cases.find((c) => /Hong Kong/.test(c.title))?.china).toBe(false);
    expect(parsed.chinaCount).toBe(2);
    expect(parsed.cases.find((c) => /Dubai/.test(c.title))?.id).toBe("case-ae-dubai-police");
  });
  it("one page per case, at an address naming the case, in DJI's own words", () => {
    if ("error" in parsed) return;
    const c = parsed.cases.find((x) => /Dubai/.test(x.title));
    const page = c && casePlanetPage(c);
    expect(page?.url).toBe("https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en&case=case-ae-dubai-police");
    expect(page?.text.startsWith(c?.title ?? "?")).toBe(true);
    expect(page?.text).toContain(c?.summary ?? "?");
    expect(page?.publisher).toBe("DJI");
  });
  it("a page without the case lists is an error, not an empty run", () => {
    expect(parseCasePlanet("<html></html>")).toEqual({ error: expect.stringContaining("json-cases") });
    expect(isCasePlanetUrl("https://fh.dji.com/user-manual/promo-toolkit/case-planet/index.html?lang=en")).toBe(true);
    expect(isCasePlanetUrl("https://dronexl.co/feed.xml")).toBe(false);
  });
});
