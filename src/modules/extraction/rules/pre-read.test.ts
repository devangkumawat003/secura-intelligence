import { describe, expect, it } from "vitest";
import { preReadDecision, preReadParamsSchema, titleKey, type PreReadPage, type ReadTitle } from "./pre-read";

const params = preReadParamsSchema.parse({});
const page = (over: Partial<PreReadPage>): PreReadPage => ({ id: "p1", title: "Lokale politie zet drone-in-a-box in op dak van commissariaat", wordSort: "relevant", fetchedAt: "2026-11-10T08:00:00Z", ...over });
const read = (over: Partial<ReadTitle>): ReadTitle => ({ id: "r1", key: titleKey("Lokale politie zet drone-in-a-box in op dak van commissariaat - HLN"), at: "2026-11-05T08:00:00Z", ...over });

describe("titleKey", () => {
  it.each([
    ["Police drone docks expand - The Standard", "police drone docks expand"],
    ["Police drone docks expand | Reuters", "police drone docks expand"],
    ["ＤＪＩ Dock 3 arrives", "dji dock 3 arrives"],
    ["Полиция получила дроны", "полиция получила дроны"],
    ["Pompiers: un drone-in-a-box à Lyon", "pompiers un drone in a box à lyon"],
    [null, ""],
  ])("%s → %s", (title, key) => expect(titleKey(title)).toBe(key));
});

describe("preReadDecision (rule pre_read)", () => {
  it.each<[string, PreReadPage, ReadTitle[], string]>([
    ["relevant page, nothing read yet → read", page({}), [], "read"],
    ["maybe page → read", page({ wordSort: "maybe" }), [], "read"],
    ["no triage row → read", page({ wordSort: null }), [], "read"],
    ["noise page → skip", page({ wordSort: "noise" }), [], "noise"],
    // Pre-read v2 (Phase 4 item 5): the second outlet is read; only a copy of the same text is skipped.
    ["same headline, another outlet's own text → read", page({ contentHash: "h1", originId: "p1" }), [read({ contentHash: "h2", originId: "r1" })], "read"],
    ["same headline, no text known on either side → read", page({}), [read({})], "read"],
    ["same headline, same text (content hash) → skip", page({ contentHash: "h1", originId: "p1" }), [read({ contentHash: "h1", originId: "r1" })], "same_title"],
    ["same headline, linked to the same origin (syndicated copy) → skip", page({ contentHash: "h1", originId: "r1" }), [read({ contentHash: "h2", originId: "r1" })], "same_title"],
    ["same text but another headline → read", page({ title: "Another headline about the police drone-in-a-box", contentHash: "h1" }), [read({ contentHash: "h1" })], "read"],
    ["same copy 20 days earlier → read", page({ contentHash: "h1" }), [read({ contentHash: "h1", at: "2026-10-21T08:00:00Z" })], "read"],
    ["the page itself in the read list → read", page({}), [read({ id: "p1" })], "read"],
    ["short generic headline is never a duplicate", page({ title: "Drones - BBC" }), [read({ key: titleKey("Drones - CNN") })], "read"],
    ["Zipline delivery story → skip", page({ title: "Zipline starts drone delivery in Dallas suburbs" }), [], "delivery"],
    ["Wing delivery story → skip", page({ title: "Wing drone delivery comes to a third Walmart store" }), [], "delivery"],
    ["delivery story with police words → read", page({ title: "Police and Zipline test drone delivery of defibrillators for first responders" }), [], "read"],
    ["'fixed-wing' delivery is still delivery → skip", page({ title: "Fixed-wing drone delivery trial for blood samples in Norway" }), [], "delivery"],
    ["Wing Loong is not the company → read", page({ title: "Wing Loong drone seen over border" }), [], "read"],
  ])("%s", (_name, p, titles, want) => {
    const d = preReadDecision(p, titles, params);
    expect(d.read ? "read" : d.reason).toBe(want);
  });

  it("switches off by parameter", () => {
    const off = preReadParamsSchema.parse({ skipNoise: false, sameTitleDays: 0, skipDelivery: false });
    expect(preReadDecision(page({ wordSort: "noise", title: "Zipline drone delivery" }), [read({})], off)).toEqual({ read: true });
  });

  it("v1 behaviour (headline only) when the rule version says so", () => {
    const v1 = preReadParamsSchema.parse({ sameTitleSameTextOnly: false });
    expect(preReadDecision(page({ contentHash: "h1" }), [read({ contentHash: "h2" })], v1)).toMatchObject({ read: false, reason: "same_title" });
  });

  it("names the page it duplicates", () => {
    const d = preReadDecision(page({ contentHash: "h1" }), [read({ id: "r9", contentHash: "h1" })], params);
    expect(d).toMatchObject({ read: false, reason: "same_title", sameAs: "r9" });
  });
});
