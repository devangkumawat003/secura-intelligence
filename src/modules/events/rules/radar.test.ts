import { describe, expect, it } from "vitest";
import { missingFields, nextEditionOnPage, nextEditionYear, onOfficialSite, radarQueries } from "./radar";

describe("events radar: missing fields", () => {
  it("lists every field still to find", () => {
    expect(missingFields({ website: null, organiser: false, venue: true, dated: false, cfs: false, attendees: null, partners: 0, speakers: 3 })).toEqual(["website", "organiser", "dates", "cfs", "size", "partners"]);
  });
  it("nothing missing → empty", () => {
    expect(missingFields({ website: "https://x.org", organiser: true, venue: true, dated: true, cfs: true, attendees: 500, partners: 1, speakers: 2 })).toEqual([]);
  });
  it("at most three searches, website and dates share one", () => {
    expect(radarQueries("BEDEX", 2027, ["website", "dates", "size", "partners", "speakers"])).toEqual(['"BEDEX" 2027 official website', '"BEDEX" 2027 visitors exhibitors', '"BEDEX" 2027 exhibitors']);
  });
});

describe("events radar: next edition year", () => {
  const today = "2026-11-19";
  it.each([
    ["annual, last edition over", "annual", [{ year: 2026, start: "2026-06-10", end: "2026-06-12", status: "confirmed" }], 2027],
    ["annual, ends within 120 days", "annual", [{ year: 2027, start: "2027-02-16", end: "2027-02-17", status: "confirmed" }], 2028],
    ["annual, next edition far away", "annual", [{ year: 2027, start: "2027-10-13", end: "2027-10-14", status: "confirmed" }], null],
    ["biennial over → +2", "biennial", [{ year: 2026, start: "2026-04-01", end: "2026-04-03", status: "past" }], 2028],
    ["irregular skipped", "irregular", [{ year: 2025, start: "2025-04-01", end: "2025-04-03", status: "past" }], null],
    ["undated next edition already held", "annual", [{ year: 2025, start: "2025-05-01", end: "2025-05-02", status: "past" }, { year: 2027, start: null, end: null, status: "expected" }], null],
  ] as const)("%s", (_n, cadence, eds, want) => {
    expect(nextEditionYear(cadence, eds, today)).toBe(want);
  });
});

describe("events radar: the event's official website only", () => {
  it.each([
    ["https://www.bedex.brussels/en/news", "https://www.bedex.brussels/en/", true],
    ["https://bedex.brussels/2027", "https://www.bedex.brussels/en/", true],
    ["https://www.securityindustry.org/2026/isc-west", "https://www.iscevents.com/isc/en-us.html", false],
    ["https://x.org", null, false],
  ] as const)("%s on %s → %s", (page, site, want) => {
    expect(onOfficialSite(page, site)).toBe(want);
  });
});

describe("events radar: next edition on the official page", () => {
  it("finds the sentence naming the event and the year, with its dates", () => {
    const text = "Welcome.\nBEDEX 2027 takes place from 12 April 2027 to 14 April 2027 at Brussels Expo.\nTickets soon.";
    expect(nextEditionOnPage(text, ["BEDEX"], 2027)).toEqual({ words: "BEDEX 2027 takes place from 12 April 2027 to 14 April 2027 at Brussels Expo.", name: "BEDEX", start: "2027-04-12", end: "2027-04-14" });
  });
  it("the year alone or the name alone is not enough", () => {
    expect(nextEditionOnPage("See you in 2027!\nBEDEX was a success.", ["BEDEX"], 2027)).toBeNull();
  });
  it("no date in the sentence → no dates", () => {
    expect(nextEditionOnPage("Save the date: Trygg & Säker 2027 in Helsingborg.", ["Trygg & Säker"], 2027)).toEqual({ words: "Save the date: Trygg & Säker 2027 in Helsingborg.", name: "Trygg & Säker", start: null, end: null });
  });
});
