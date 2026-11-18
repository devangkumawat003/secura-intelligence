import { describe, expect, it } from "vitest";
import { googleNewsRssUrl, isGoogleNewsLink, newsItemsToOpen, parseFeedItems } from "./google-news";
import { isSuddenDrop, median, yieldFlag } from "./health";
import { keywordsFor, languageFor } from "./keywords";
import { accountWatchQueries, countryNewsQueries, pickNames, placeOf, siteWatchQueries, topicQueries } from "./queries";
import { languageForAgency } from "./keywords";
import { sinceDate, tedNoticeToPage, tedSearchBody } from "./ted";
import { wordSort } from "./word-sort";

describe("account watch query template (FR-SRC-4, native first)", () => {
  it("builds name × native drone/dock words, name × drone words, name × vendors, and a site: query, in the agency's language", () => {
    const q = accountWatchQueries({ names: ["Politiet", "Oslo politidistrikt", "Norwegian Police"], country: "NO", language: null, domain: "politiet.no" });
    expect(q.map((x) => x.query)).toEqual([
      '"Politiet" (drone OR droner OR dronene) (dronestasjon OR dronestasjoner OR dokk)',
      '"Politiet" (drone OR droner OR dronene)',
      '"Politiet" (DJI OR "Dock 2" OR "Dock 3")',
      '"Norwegian Police" (drone OR droner OR dronene) (dronestasjon OR dronestasjoner OR dokk)',
      '"Norwegian Police" (drone OR droner OR dronene)',
      '"Norwegian Police" (DJI OR "Dock 2" OR "Dock 3")',
      '"Oslo politidistrikt" (drone OR droner OR dronene) (dronestasjon OR dronestasjoner OR dokk)',
      '"Oslo politidistrikt" (drone OR droner OR dronene)',
      '"Oslo politidistrikt" (DJI OR "Dock 2" OR "Dock 3")',
      "site:politiet.no (drone OR droner)",
    ]);
    expect(q.every((x) => x.language === "no" && x.country === "NO")).toBe(true);
  });
  it("falls back to English for an unknown country and never machine-translates", () => {
    const q = accountWatchQueries({ names: ["Metro Police"], country: "ZZ", language: null, domain: null });
    expect(q[0]?.language).toBe("en");
    expect(q[0]?.query).toContain('"Metro Police" (drone OR drones OR UAV)');
  });
  it("a keyword override from rule_version wins over the starter list", () => {
    const q = accountWatchQueries({ names: ["Polizei Hamburg"], country: "DE", language: "de", domain: null, keywordOverride: { de: { dock: ["Drohnenhangar"] } } });
    expect(q[0]?.query).toBe('"Polizei Hamburg" (Drohne OR Drohnen OR UAV) Drohnenhangar');
  });
  it("pickNames drops a register number in brackets", () => {
    expect(pickNames(["Police zone Brasschaat (5352)", "Lokale Politie Brasschaat", "politiezone Brasschaat"])).toEqual(["Police zone Brasschaat", "politiezone Brasschaat", "Lokale Politie Brasschaat"]);
  });

  it("pickNames keeps the canonical name plus the two shortest aliases, deduped", () => {
    expect(pickNames(["Policía Nacional", "policía nacional", "CNP", "Cuerpo Nacional de Policía", "PN"])).toEqual(["Policía Nacional", "CNP", "Cuerpo Nacional de Policía"]);
  });
  it("topic queries use the agency words of the language", () => {
    expect(topicQueries("de", "DE")[0]?.query).toBe("(Drohne OR Drohnen) (Drohnenstation OR Dock OR Ersthelfer) (Polizei OR Feuerwehr OR Rettungsdienst)");
  });
  it.each([
    ["NO", null, "no"],
    ["DE", "de-AT", "de"],
    ["BR", null, "pt"],
    ["XX", "xx", "en"],
  ])("languageFor(%s, %s) → %s", (c, l, expected) => {
    expect(languageFor(c, l)).toBe(expected);
  });
  it("keywordsFor never returns empty lists", () => {
    expect(keywordsFor("zz").drone.length).toBeGreaterThan(0);
  });
});

describe("word sort (noise is kept, hidden)", () => {
  it.each([
    ["Politiet tar i bruk droner som første respons med DJI Dock 3", "no", "relevant"],
    ["Politiet kjøper to droner til søk", "no", "maybe"],
    ["Politiet etterforsker innbrudd i Oslo", "no", "noise"],
    ["The Guava Police Department opened a new station", "en", "noise"],
    ["City council approves UAV purchase for the fire department", "en", "maybe"],
    ["Police launch drone as first responder program with Skydio", "en", "relevant"],
  ])("%s (%s) → %s", (text, lang, expected) => {
    expect(wordSort(text, lang).sort).toBe(expected);
  });
});

describe("Google News RSS", () => {
  it("builds the feed address with language and country", () => {
    expect(googleNewsRssUrl('"Politiet" droner', "no", "NO")).toBe("https://news.google.com/rss/search?q=%22Politiet%22+droner&hl=no&gl=NO&ceid=NO%3Ano");
  });
  it("parses items, strips the publisher suffix and reads the source", () => {
    const xml = `<rss><channel><item><title>Politiet tar i bruk droner - Politiet.no</title><link>https://news.google.com/rss/articles/ABC?oc=5</link><pubDate>Mon, 22 Jun 2026 07:00:00 GMT</pubDate><source url="https://www.politiet.no">Politiet.no</source></item><item><title>No link</title></item></channel></rss>`;
    const items = parseFeedItems(xml);
    expect(items).toEqual([{ title: "Politiet tar i bruk droner", link: "https://news.google.com/rss/articles/ABC?oc=5", publishedAt: "2026-06-22T07:00:00.000Z", sourceName: "Politiet.no", sourceUrl: "https://www.politiet.no" }]);
    expect(isGoogleNewsLink(items[0]?.link ?? "")).toBe(true);
  });
  it("parses Atom entries too", () => {
    const xml = `<feed><entry><title>Drone news</title><link rel="alternate" href="https://example.org/a"/><published>2026-01-01T00:00:00Z</published></entry></feed>`;
    expect(parseFeedItems(xml)[0]?.link).toBe("https://example.org/a");
  });
});

describe("TED v3", () => {
  it("builds the search body for a country since a date", () => {
    const b = tedSearchBody({ country: "NO", sinceYyyymmdd: "20260101", words: ["drone", "UAV"], limit: 10 });
    expect(b.query).toBe('(classification-cpv=35613000 OR FT="drone" OR FT="UAV") AND buyer-country=NOR AND publication-date>=20260101');
    expect(b.limit).toBe(10);
  });
  it("renders a notice as a text page at its English HTML address", () => {
    const page = tedNoticeToPage({
      "publication-number": "62508-2026",
      "notice-type": "cn-standard",
      "title-proc": { eng: "Framework agreement for supply and service of drones" },
      "buyer-name": { eng: ["Statnett SF"] },
      "buyer-country": ["NOR"],
      "publication-date": "2026-01-28+01:00",
      "description-lot": { eng: ["Statnett needs drones for inspection."] },
      "classification-cpv": ["35613000", "35613000"],
      "estimated-value-proc": "35000000.00",
      "estimated-value-cur-proc": "NOK",
      links: { html: { ENG: "https://ted.europa.eu/en/notice/-/detail/62508-2026" } },
    });
    expect(page?.url).toBe("https://ted.europa.eu/en/notice/-/detail/62508-2026");
    expect(page?.title).toBe("Framework agreement for supply and service of drones");
    expect(page?.publishDate).toBe("2026-01-28");
    expect(page?.text).toContain("Buyer: Statnett SF (NOR)");
    expect(page?.text).toContain("Estimated value: 35000000.00 NOK");
    expect(page?.text).toContain("CPV: 35613000");
    expect(page?.text).toContain("Lot: Statnett needs drones for inspection.");
  });
  it("sinceDate gives YYYYMMDD", () => {
    expect(sinceDate(30, new Date("2026-10-31T12:00:00Z"))).toBe("20261001");
  });
});

describe("health", () => {
  it("median", () => {
    expect(median([5, 1, 3])).toBe(3);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBeNull();
  });
  it("sudden drop: under 30% of the recent median, with enough history", () => {
    expect(isSuddenDrop(1, [10, 12, 9, 11]).drop).toBe(true);
    expect(isSuddenDrop(4, [10, 12, 9, 11]).drop).toBe(false);
    expect(isSuddenDrop(0, [10, 12]).drop).toBe(false);
    expect(isSuddenDrop(0, [1, 2, 1]).drop).toBe(false);
  });
  it("yield flag after four runs under 5%", () => {
    expect(yieldFlag([{ pages: 20, withFacts: 0 }, { pages: 30, withFacts: 1 }, { pages: 25, withFacts: 0 }, { pages: 40, withFacts: 1 }])).toBe(true);
    expect(yieldFlag([{ pages: 20, withFacts: 2 }, { pages: 30, withFacts: 1 }, { pages: 25, withFacts: 0 }, { pages: 40, withFacts: 1 }])).toBe(false);
    expect(yieldFlag([{ pages: 20, withFacts: 0 }])).toBe(false);
  });
});

describe("languageForAgency (3 Nov 2026: Belgian zones were all searched in Dutch)", () => {
  it.each([
    ["BE", "Police Locale Namur Capitale", "fr"],
    ["BE", "Zone de Secours Hainaut Centre", "fr"],
    ["BE", "Lokale Politie Brasschaat", "nl"],
    ["BE", "Hulpverleningszone Westhoek", "nl"],
    ["BE", "Hilfeleistungszone der DG", "de"],
    ["BE", "Polizeizone Eifel", "de"],
    ["BE", null, "nl"],
    ["NO", "Politiet", "no"],
  ])("%s %s → %s", (c, n, want) => expect(languageForAgency(c, n)).toBe(want));
});

describe("placeOf (press writes the place, not the official name)", () => {
  it.each([
    ["Police Locale Namur Capitale", "Namur Capitale"],
    ["Police zone Brasschaat (5352)", "Brasschaat"],
    ["Zone de police de Mouscron", "Mouscron"],
    ["Hulpverleningszone Westhoek", "Westhoek"],
    ["Brandweer Zone Antwerpen", "Antwerpen"],
    ["Zone de Secours Hainaut Centre", "Hainaut Centre"],
    ["Politiet", "Politiet"],
  ])("%s → %s", (n, want) => expect(placeOf(n)).toBe(want));
});

describe("site watch query template (owner decision 20, web lane)", () => {
  it("own site first, then name × drone word, name × dock word, in the agency's language", () => {
    const q = siteWatchQueries({ names: ["Politiezone Antwerpen"], country: "be", language: "nl", domain: "politieantwerpen.be" });
    const kw = keywordsFor("nl");
    expect(q[0]?.query.startsWith("site:politieantwerpen.be ")).toBe(true);
    expect(q[1]?.query).toContain(`"Politiezone Antwerpen"`);
    expect(q[1]?.query).toContain(kw.drone[0]?.split(" ")[0] ?? "");
    expect(q.every((x) => x.language === "nl" && x.country === "BE")).toBe(true);
    expect(q).toHaveLength(3);
  });
  it("no domain → name searches only; no names → nothing", () => {
    expect(siteWatchQueries({ names: ["Brandweer Zone Rand"], country: "BE", language: "nl", domain: null })).toHaveLength(2);
    expect(siteWatchQueries({ names: [], country: "BE", language: "nl", domain: null })).toEqual([]);
  });
});

describe("newsItemsToOpen (radar: only new items, newest first, capped)", () => {
  const item = (id: string, publishedAt: string | null) => ({ title: id, link: `https://news.google.com/rss/articles/${id}`, publishedAt, sourceName: null, sourceUrl: null });
  const now = new Date("2026-11-12T12:00:00Z");
  const items = [item("old", "2026-10-01T00:00:00Z"), item("new", "2026-11-11T00:00:00Z"), item("edge", "2026-11-08T13:00:00Z"), item("undated", null), item("ancient", "2024-01-01T00:00:00Z")];
  it("after a run: only items since the last run less two days, undated dropped", () => {
    expect(newsItemsToOpen(items, { lastRunAt: "2026-11-10T12:00:00Z", now, max: 10, firstRunDays: 365 }).map((i) => i.title)).toEqual(["new", "edge"]);
  });
  it("first run: the past year, undated kept, newest first", () => {
    expect(newsItemsToOpen(items, { lastRunAt: null, now, max: 10, firstRunDays: 365 }).map((i) => i.title)).toEqual(["new", "edge", "old", "undated"]);
  });
  it("capped", () => {
    expect(newsItemsToOpen(items, { lastRunAt: null, now, max: 2, firstRunDays: 365 })).toHaveLength(2);
  });
});

describe("countryNewsQueries (radar: one set per country and language)", () => {
  it.each([
    ["nl", "BE"],
    ["fr", "BE"],
    ["de", "DE"],
    ["no", "NO"],
  ])("%s / %s: agency × drone, dock words, makers; native words; about ten", (lang, cc) => {
    const q = countryNewsQueries(lang, cc, undefined, 0);
    const kw = keywordsFor(lang);
    expect(q.length).toBeGreaterThanOrEqual(5);
    expect(q.length).toBeLessThanOrEqual(13);
    expect(q.every((x) => x.language === lang && x.country === cc)).toBe(true);
    expect(q[0]?.query.toLowerCase()).toContain((kw.agency[0] ?? "").toLowerCase());
    expect(q.some((x) => x.query.includes("DJI"))).toBe(true);
    expect(new Set(q.map((x) => x.query)).size).toBe(q.length);
  });

  it("owner decision 25: every agency word is searched within a few days; DJI every day", () => {
    const kw = keywordsFor("en");
    const seen = new Set<string>();
    for (let day = 0; day < 30; day++) for (const x of countryNewsQueries("en", "GB", undefined, day)) seen.add(x.query);
    const all = [...seen].join(" ").toLowerCase();
    for (const w of kw.agency) expect(all).toContain(w.toLowerCase());
    for (let day = 0; day < 5; day++) expect(countryNewsQueries("en", "GB", undefined, day).some((x) => x.query.includes("DJI"))).toBe(true);
    expect(all).toContain("m4td");
  });
});
