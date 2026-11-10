import { describe, expect, it } from "vitest";
import { isTrackingParam, normalizeUrl } from "./url";

const KEY = "https://agency.gov.pt/noticias/drones";

describe("FR-SRC-5 / 9.4 URL normalisation: the same page gives the same key", () => {
  it.each([
    ["already normal", "https://agency.gov.pt/noticias/drones"],
    ["utm params removed", "https://agency.gov.pt/noticias/drones?utm_source=x&utm_medium=email"],
    ["upper-case UTM params removed", "https://agency.gov.pt/noticias/drones?UTM_Campaign=x"],
    ["fbclid / gclid / msclkid removed", "https://agency.gov.pt/noticias/drones?fbclid=1&gclid=2&msclkid=3"],
    ["Mailchimp and HubSpot params removed", "https://agency.gov.pt/noticias/drones?mc_cid=1&mc_eid=2&_hsenc=3&_hsmkt=4"],
    ["fragment dropped", "https://agency.gov.pt/noticias/drones#section-2"],
    ["leading www. stripped", "https://www.agency.gov.pt/noticias/drones"],
    ["trailing slash removed", "https://agency.gov.pt/noticias/drones/"],
    ["upper-case scheme and host lower-cased", "HTTPS://AGENCY.GOV.PT/noticias/drones"],
    ["default https port dropped", "https://agency.gov.pt:443/noticias/drones"],
    ["surrounding whitespace ignored", "  https://agency.gov.pt/noticias/drones \n"],
    ["everything at once", "HTTPS://WWW.Agency.gov.pt:443/noticias/drones/?utm_source=li&fbclid=9#top"],
  ])("%s", (_c, raw) => {
    expect(normalizeUrl(raw)).toBe(KEY);
  });

  it("default http port dropped; http stays http (scheme is part of the key)", () => {
    expect(normalizeUrl("http://www.agency.gov.pt:80/a/")).toBe("http://agency.gov.pt/a");
  });

  it("remaining query params are sorted by key, stable for repeated keys", () => {
    expect(normalizeUrl("https://a.org/p?b=2&a=1&utm_source=x&b=1")).toBe("https://a.org/p?a=1&b=2&b=1");
  });

  it("param order does not change the key", () => {
    expect(normalizeUrl("https://a.org/p?id=7&lang=pt")).toBe(normalizeUrl("https://a.org/p?lang=pt&id=7"));
  });

  it("root keeps its slash", () => {
    expect(normalizeUrl("https://www.a.org")).toBe("https://a.org/");
    expect(normalizeUrl("https://a.org/?utm_source=x")).toBe("https://a.org/");
  });
});

describe("FR-SRC-5 URL normalisation: different pages keep different keys", () => {
  it.each([
    ["different path", "https://agency.gov.pt/noticias/drones-2"],
    ["path case kept", "https://agency.gov.pt/Noticias/Drones"],
    ["real query param kept", "https://agency.gov.pt/noticias/drones?id=42"],
    ["non-default port kept", "https://agency.gov.pt:8443/noticias/drones"],
    ["other subdomain kept", "https://news.agency.gov.pt/noticias/drones"],
  ])("%s", (_c, raw) => {
    expect(normalizeUrl(raw)).not.toBe(KEY);
  });
});

describe("FR-SRC-5 URL normalisation: only http(s) URLs are source items", () => {
  it.each([
    ["ftp", "ftp://agency.gov.pt/file.pdf"],
    ["mailto", "mailto:press@agency.gov.pt"],
    ["javascript", "javascript:alert(1)"],
    ["no scheme", "agency.gov.pt/noticias"],
    ["empty", ""],
    ["garbage", "not a url"],
  ])("%s → TypeError", (_c, raw) => {
    expect(() => normalizeUrl(raw)).toThrow(TypeError);
  });
});

describe("tracking param list", () => {
  it.each([
    ["utm_source", true],
    ["utm_anything", true],
    ["GCLID", true],
    ["id", false],
    ["utm", false],
  ] as const)("%s → %s", (key, expected) => {
    expect(isTrackingParam(key)).toBe(expected);
  });
});
