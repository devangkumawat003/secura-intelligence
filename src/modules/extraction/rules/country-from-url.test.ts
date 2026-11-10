import { describe, expect, it } from "vitest";
import { countryFromUrl } from "./country-from-url";

describe("countryFromUrl", () => {
  it.each([
    ["https://www.politiet.no/om-politiet", "NO"],
    ["politi.dk", "DK"],
    ["https://www.met.police.uk/news", "GB"],
    ["https://www.gov.uk/x", "GB"],
    ["https://polisen.se", "SE"],
    ["https://www.politie.nl/nieuws", "NL"],
    ["https://www.polizei.bayern.de/", "DE"],
    ["https://example.com/a", null],
    ["https://ted.europa.eu/notice", null],
    ["https://startup.io", null],
    ["https://news.co", null],
    ["not a url at all", null],
    ["", null],
    [null, null],
  ])("%s → %s", (url, want) => {
    expect(countryFromUrl(url)).toBe(want);
  });
});
