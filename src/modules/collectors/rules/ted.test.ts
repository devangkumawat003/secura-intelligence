import { describe, expect, it } from "vitest";
import { tedLanguage, tedNoticeToPage, tedSearchBody, TED_WORDS } from "./ted";

describe("TED search words (Phase 4 item 4)", () => {
  it.each(["UAS", "RPAS", "SAPR", "pilotaggio remoto", "bezzałogowy", "bezzałogowe", "DJI Dock", "drone-in-a-box"])("searches %s exactly", (w) => {
    expect(TED_WORDS).toContain(w);
    expect(tedSearchBody({ country: "PL", sinceYyyymmdd: "20261101" }).query).toContain(`FT="${w}"`);
  });
  it("leaves out APR (case-insensitive full text: Hungarian 'ápr.' = April)", () => expect(TED_WORDS).not.toContain("APR"));
  it("asks for the page it is given", () => expect(tedSearchBody({ country: "AT", sinceYyyymmdd: "20261101", limit: 100, page: 3 })).toMatchObject({ limit: 100, page: 3 }));
});

describe("TED page language (word sort v2 reads the page's language)", () => {
  it.each<[string | null, string | null]>([["ENG", "en"], ["pol", "pl"], ["DEU", "de"], ["xyz", null], [null, null]])("%s → %s", (k, want) => expect(tedLanguage(k)).toBe(want));
  it("a Polish-only notice is saved as Polish", () => {
    const p = tedNoticeToPage({ "publication-number": "1-2026", "title-proc": { pol: "Dostawa dronów" }, "description-proc": { pol: "Bezzałogowy statek powietrzny" }, "buyer-name": { pol: "Komenda" } });
    expect(p?.language).toBe("pl");
  });
});
