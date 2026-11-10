import { describe, expect, it } from "vitest";
import { isWaybackUrl, parseWaybackAvailable, waybackLookupUrl, waybackRawUrl, waybackTitle, waybackViewUrl } from "./wayback";

describe("Wayback fallback (owner decision 16)", () => {
  it.each([
    ["a 200 capture", { archived_snapshots: { closest: { available: true, status: "200", timestamp: "20260805101500", url: "http://web.archive.org/web/20260805101500/https://x.be/a" } } }, { timestamp: "20260805101500", capturedOn: "2026-08-05" }],
    ["no capture", { archived_snapshots: {} }, null],
    ["not available", { archived_snapshots: { closest: { available: false, timestamp: "20260805101500", url: "u" } } }, null],
    ["a 404 capture", { archived_snapshots: { closest: { available: true, status: "404", timestamp: "20260805101500", url: "u" } } }, null],
    ["a bad timestamp", { archived_snapshots: { closest: { available: true, timestamp: "2026", url: "u" } } }, null],
    ["not JSON of that shape", "nope", null],
  ])("parses %s", (_name, json, want) => {
    expect(parseWaybackAvailable(json)).toEqual(want);
  });

  it("builds the lookup, raw and view addresses", () => {
    expect(waybackLookupUrl("https://www.hln.be/a?b=1")).toBe("https://archive.org/wayback/available?url=https%3A%2F%2Fwww.hln.be%2Fa%3Fb%3D1");
    expect(waybackRawUrl("20260805101500", "https://x.be/a")).toBe("https://web.archive.org/web/20260805101500id_/https://x.be/a");
    expect(waybackViewUrl("20260805101500", "https://x.be/a")).toBe("https://web.archive.org/web/20260805101500/https://x.be/a");
  });

  it("recognises archive addresses and labels the copy", () => {
    expect(isWaybackUrl("https://web.archive.org/web/20260805101500/https://x.be/a")).toBe(true);
    expect(isWaybackUrl("https://x.be/a")).toBe(false);
    expect(waybackTitle("Drones in de zone", "https://x.be/a", "2026-08-05")).toBe("Drones in de zone (Wayback Machine copy of 2026-08-05)");
    expect(waybackTitle(null, "https://x.be/a", "2026-08-05")).toBe("https://x.be/a (Wayback Machine copy of 2026-08-05)");
  });
});
