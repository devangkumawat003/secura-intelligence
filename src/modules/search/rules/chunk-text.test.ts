import { describe, expect, it } from "vitest";
import { accountText, chunkText, cleanText, claimText, countryFactText, suggestionText, tenderText, valueText } from "./chunk-text";
import { DEFAULT_SEARCH_PARAMS, entityPath, isTransient, parseSearchParams } from "./vocab";

describe("chunkText", () => {
  it.each([
    ["empty text → no chunks", "", 100, 10, 0],
    ["whitespace only → no chunks", "  \n\n \t ", 100, 10, 0],
    ["short text → one chunk", "Politiezone Antwerpen test a drone dock.", 100, 10, 1],
  ])("%s", (_name, text, size, overlap, n) => {
    expect(chunkText(text, size, overlap)).toHaveLength(n);
  });

  it("covers the whole text with overlapping windows no longer than the size", () => {
    const sentences = Array.from({ length: 60 }, (_, i) => `Sentence number ${i} about the DJI Dock 2 pilot.`);
    const text = sentences.join(" ");
    const chunks = chunkText(text, 400, 80);
    expect(chunks.length).toBeGreaterThan(1);
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(400);
    for (const s of sentences) expect(chunks.some((c) => c.includes(s))).toBe(true);
  });

  it("prefers to end a chunk at a sentence end", () => {
    const text = `${"a".repeat(350)}. ${"b".repeat(300)}`;
    const [first] = chunkText(text, 400, 50);
    expect(first?.endsWith(".")).toBe(true);
  });

  it("always moves forward, even with an overlap as big as the size", () => {
    const chunks = chunkText("x".repeat(5000), 500, 5000);
    expect(chunks.length).toBeLessThan(20);
    expect(chunks.length).toBeGreaterThan(9);
  });
});

describe("text builders", () => {
  it("account: names, aliases without repeats, labels in the app's words", () => {
    const b = accountText({ name: "Police zone Antwerpen", nativeName: "Politiezone Antwerpen", aliases: ["PZ Antwerpen", "Police zone Antwerpen"], country: "BE", agencyType: "local_police", tier: 2 });
    expect(b.title).toBe("Police zone Antwerpen");
    expect(b.text).toContain("Native name: Politiezone Antwerpen");
    expect(b.text).toContain("Also known as: PZ Antwerpen");
    expect(b.text).not.toContain("Also known as: PZ Antwerpen, Police zone Antwerpen");
    expect(b.text).toContain("Agency type: local police");
    expect(b.text).toContain("Tier: Tier 2");
  });

  it("claim: value as plain words, quotes kept", () => {
    const b = claimText({ claimType: "dock_deployment", value: { vendor: "DJI", model: "Dock 2" }, stage: "pilot", confidence: "verified", accountName: "PZ Antwerpen", quotes: ["De politie test een DJI Dock 2."] });
    expect(b.title).toBe("dock deployment · PZ Antwerpen");
    expect(b.text).toContain("Value: vendor: DJI; model: Dock 2");
    expect(b.text).toContain('Quote: "De politie test een DJI Dock 2."');
  });

  it("suggestion: always says Pending review, never proof", () => {
    const b = suggestionText({ question: "dock", value: { vendor: "DJI" }, words: "drone in a box" });
    expect(b.text.startsWith("AI suggestion, Pending review (not proof)")).toBe(true);
  });

  it("country fact: proposed ones say Pending review", () => {
    expect(countryFactText({ country: "BE", section: "rules", label: "BVLOS", fact: "Needs an authorisation", status: "proposed" }).text).toContain("Pending review");
    expect(countryFactText({ country: "BE", section: "rules", label: "BVLOS", fact: "Needs an authorisation", status: "accepted" }).text).not.toContain("Pending review");
  });

  it("tender: waiver vs tender words, register in capitals", () => {
    expect(tenderText({ kind: "tender", register: "ted", title: "Drone services" }).text).toContain("Register: TED");
    expect(tenderText({ kind: "waiver", register: "faa", title: "107.39" }).text).toContain("Waiver: 107.39");
  });

  it("valueText flattens nested values and skips empties", () => {
    expect(valueText({ a: null, b: "", c: { d: 1 }, e: [1, 2] })).toBe("c: d: 1; e: 1, 2");
  });
});

describe("search params and links", () => {
  it("falls back to the Supabase hybrid-search defaults on bad params", () => {
    expect(parseSearchParams({ rrfK: -1 })).toEqual(DEFAULT_SEARCH_PARAMS);
    expect(DEFAULT_SEARCH_PARAMS.rrfK).toBe(50);
  });

  it.each([
    ["page", "/pages/1"],
    ["account", "/accounts/1"],
    ["person", "/people/1"],
    ["claim", "/claims/1"],
  ] as const)("%s links to %s", (kind, path) => {
    expect(entityPath(kind, "1")).toBe(path);
  });

  it("suggestions link to their account, else the Review queue", () => {
    expect(entityPath("suggestion", "s", "a")).toBe("/accounts/a");
    expect(entityPath("suggestion", "s")).toBe("/review");
  });
});

describe("isTransient", () => {
  it.each([
    ["TypeError: fetch failed", true],
    ["page: upstream request timeout", true],
    ["canceling statement due to statement timeout", true],
    ["HTTP 503", true],
    ["<title>supabase.co | 521: Web server is down</title>", true],
    ["<title>supabase.co | 520: Web server is returning an unknown error</title>", true],
    ["permission denied for function search_chunk_replace", false],
    ["invalid input syntax for type uuid", false],
  ])("%s → %s", (msg, want) => {
    expect(isTransient(msg)).toBe(want);
  });
});

describe("cleanText", () => {
  it.each([
    ["NUL removed", "Dock\u00002", "Dock2"],
    ["lone surrogate removed", "a\uD800b", "ab"],
    ["valid emoji kept", "drone 🚁", "drone 🚁"],
    ["control characters become spaces, tab and newline kept", "a\u0007b\tc\nd", "a b\tc\nd"],
  ])("%s", (_n, input, want) => {
    expect(cleanText(input)).toBe(want);
  });

  it("chunkText never returns a NUL", () => {
    expect(chunkText("politie\u0000 drone").join("")).not.toContain("\u0000");
  });
});
