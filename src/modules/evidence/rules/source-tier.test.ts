import { describe, expect, it } from "vitest";
import {
  DEFAULT_SOURCE_TIER_PARAMS,
  decideSourceTier,
  documentKey,
  hostSuffixes,
  isCopyCandidate,
  sourceHost,
  sourceTierParamsSchema,
  type SourceTierName,
  type SourceTierReason,
} from "./source-tier";

const agencies = ["politie.be", "police.hu", "gov.ie", "northyorksfire.gov.uk"];

describe("sourceHost", () => {
  it.each([
    ["https://www.Politie.be/5998/nieuws", "politie.be"],
    ["http://police.hu:8080/hu/hirek", "police.hu"],
    ["https://user@news.example.org/x", "news.example.org"],
    ["https://web.archive.org/web/20240101000000/https://www.politie.be/x", "politie.be"],
    ["https://web.archive.org/web/20240101000000id_/http:/police.hu/a", "police.hu"],
    ["https://web.archive.org/web/20240101000000/police.hu/a", "police.hu"],
    ["secura://pasted_text/abc", null],
    ["not a url", null],
  ])("%s → %s", (url, host) => {
    expect(sourceHost(url)).toBe(host);
  });

  it("suffixes stop before the top-level domain", () => {
    expect(hostSuffixes("a.b.police.hu")).toEqual(["a.b.police.hu", "b.police.hu", "police.hu"]);
  });
});

describe("decideSourceTier (rule 9.1 v2, S-local-72)", () => {
  const rows: { name: string; url: string; kind?: string; requested: SourceTierName; tier: SourceTierName; reason: SourceTierReason }[] = [
    { name: "agency's own site found by a search", url: "https://www.politie.be/5998/nieuws/drones", requested: "strong", tier: "primary", reason: "own_site" },
    { name: "sub-domain of the agency's site", url: "https://kecskemet.police.hu/hirek/x", requested: "strong", tier: "primary", reason: "own_site" },
    { name: "Wayback copy of the agency's site", url: "https://web.archive.org/web/20250101000000/https://www.politie.be/x", requested: "strong", tier: "primary", reason: "own_site" },
    { name: "a look-alike host is not the agency", url: "https://notpolitie.be/x", requested: "strong", tier: "strong", reason: "requested" },
    { name: "portal domain on an account row is not one agency's site", url: "https://www.gov.ie/en/press-release/x", requested: "strong", tier: "strong", reason: "requested" },
    { name: "DJI case study counts like news", url: "https://enterprise.dji.com/news/detail/x", requested: "strong", tier: "strong", reason: "vendor" },
    { name: "vendor is never Primary, even when asked", url: "https://www.heliguy.com/blogs/x", requested: "primary", tier: "strong", reason: "vendor" },
    { name: "news site keeps the requested tier", url: "https://www.vrt.be/vrtnws/nl/x", requested: "strong", tier: "strong", reason: "requested" },
    { name: "register feed keeps Primary", url: "https://ted.europa.eu/en/notice/x", requested: "primary", tier: "primary", reason: "requested" },
    { name: "a requested Weak is floored to Strong (S-local-81)", url: "https://blog.example.com/x", requested: "weak", tier: "strong", reason: "floor" },
    { name: "news saved as Weak by a research script is Strong", url: "https://www.bbc.co.uk/news/x", requested: "weak", tier: "strong", reason: "floor" },
    { name: "agency's site even when Weak was asked", url: "https://politie.be/x", requested: "weak", tier: "primary", reason: "own_site" },
    { name: "a video keeps its requested tier on YouTube", url: "https://youtube.com/watch?v=abc", kind: "video", requested: "strong", tier: "strong", reason: "requested" },
    { name: "pasted text is not judged by address", url: "secura://pasted_text/abc", kind: "pasted_text", requested: "primary", tier: "primary", reason: "requested" },
    { name: "pasted text asked Weak is Strong", url: "secura://pasted_text/abc", kind: "pasted_text", requested: "weak", tier: "strong", reason: "floor" },
    { name: "a file asked Weak is Strong", url: "secura://file/abc", kind: "file", requested: "weak", tier: "strong", reason: "floor" },
    { name: "a team note is Primary, whatever was asked", url: "secura://team_note/abc", kind: "team_note", requested: "weak", tier: "primary", reason: "team_note" },
    { name: "a team note asked Strong is still Primary", url: "secura://team_note/abc", kind: "team_note", requested: "strong", tier: "primary", reason: "team_note" },
    { name: "a CRM carrier stays Weak (never proof)", url: "secura://crm/abc", kind: "crm", requested: "strong", tier: "weak", reason: "crm" },
    { name: "a FlytForce call is Primary, whatever was asked (S-local-85)", url: "secura://crm-call/abc", kind: "crm_call", requested: "strong", tier: "primary", reason: "crm_record" },
    { name: "a FlytForce note asked Weak is still Primary (S-local-85)", url: "secura://crm-note/abc", kind: "crm_note", requested: "weak", tier: "primary", reason: "crm_record" },
    { name: "an image keeps its page's tier", url: "https://example.org/a.jpg", kind: "image", requested: "weak", tier: "weak", reason: "requested" },
    { name: "a video asked Weak is Strong", url: "https://youtube.com/watch?v=abc", kind: "video", requested: "weak", tier: "strong", reason: "floor" },
  ];
  it.each(rows)("$name", ({ url, kind, requested, tier, reason }) => {
    expect(decideSourceTier({ url, captureKind: kind ?? "web", requested, agencyDomains: agencies })).toEqual({ tier, reason });
  });

  describe("weakHosts: Weak only by the owner's explicit choice (S-local-81)", () => {
    const params = { ...DEFAULT_SOURCE_TIER_PARAMS, weakHosts: ["content-farm.example", "dji.com", "politie.be"] };
    const decide = (url: string, requested: SourceTierName, kind = "web") =>
      decideSourceTier({ url, captureKind: kind, requested, agencyDomains: agencies, params });
    it("a listed host is Weak, even when Strong or Primary was asked", () => {
      expect(decide("https://www.content-farm.example/x", "primary")).toEqual({ tier: "weak", reason: "weak_host" });
      expect(decide("https://news.content-farm.example/x", "strong")).toEqual({ tier: "weak", reason: "weak_host" });
    });
    it("the weak list wins over the vendor list and the agency's own site", () => {
      expect(decide("https://enterprise.dji.com/x", "strong")).toEqual({ tier: "weak", reason: "weak_host" });
      expect(decide("https://politie.be/x", "strong")).toEqual({ tier: "weak", reason: "weak_host" });
    });
    it("the weak list never touches pasted text or team notes", () => {
      expect(decide("secura://pasted_text/abc", "weak", "pasted_text")).toEqual({ tier: "strong", reason: "floor" });
      expect(decide("secura://team_note/abc", "weak", "team_note")).toEqual({ tier: "primary", reason: "team_note" });
    });
    it("with the default (empty) list nothing web is ever Weak", () => {
      for (const url of ["https://blog.example.com/x", "https://forum.example.org/t/1", "https://www.content-farm.example/x"]) {
        expect(decideSourceTier({ url, captureKind: "web", requested: "weak", agencyDomains: agencies }).tier).toBe("strong");
      }
      expect(DEFAULT_SOURCE_TIER_PARAMS.weakHosts).toEqual([]);
    });
  });

  it("vendor beats an agency domain on the same host", () => {
    expect(decideSourceTier({ url: "https://dji.com/x", captureKind: "web", requested: "strong", agencyDomains: ["dji.com"] })).toEqual({ tier: "strong", reason: "vendor" });
  });
});

describe("isCopyCandidate", () => {
  it.each([
    { name: "long text, one earlier address", textBytes: 5000, addressesWithText: 1, ok: true },
    { name: "short shell", textBytes: 300, addressesWithText: 1, ok: false },
    { name: "no stored text", textBytes: null, addressesWithText: 1, ok: false },
    { name: "text shared by many addresses (site shell)", textBytes: 5000, addressesWithText: 10, ok: false },
    { name: "just under the shell limit", textBytes: 5000, addressesWithText: 9, ok: true },
    { name: "no earlier address", textBytes: 5000, addressesWithText: 0, ok: false },
  ])("$name", ({ textBytes, addressesWithText, ok }) => {
    expect(isCopyCandidate({ textBytes, addressesWithText })).toBe(ok);
  });
});

it("defaults satisfy the params schema", () => {
  expect(sourceTierParamsSchema.parse(DEFAULT_SOURCE_TIER_PARAMS)).toEqual(DEFAULT_SOURCE_TIER_PARAMS);
});

describe("documentKey (S-local-72 part 2)", () => {
  it.each([
    ["https://danskindustri.dk/globalassets/x/dronekonference-2026.pdf?v=260903", "https://danskindustri.dk/globalassets/x/dronekonference-2026.pdf"],
    ["https://danskindustri.dk/globalassets/x/dronekonference-2026.pdf", "https://danskindustri.dk/globalassets/x/dronekonference-2026.pdf"],
    ["https://example.org/Plan.DOCX#page=2", "https://example.org/plan.docx"],
    ["https://youtube.com/watch?v=abc", null],
    ["https://boamp.fr/pages/avis?q=idweb%3A22-45229", null],
    ["https://example.org/report.pdf.html", null],
    ["secura://file/abc", null],
  ])("%s → %s", (url, key) => {
    expect(documentKey(url)).toBe(key);
  });
});
