import { describe, expect, it } from "vitest";
import { scoreKundliTrial, summariseKundli } from "./kundli-score";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const X = "99999999-9999-4999-8999-999999999999";
const pages = [
  { id: A, text: "Politiet has deployed three DJI Dock 2 units in Oslo since March 2026." },
  { id: B, text: "The police will deploy drones at the border next year, the minister said." },
];
const doc = (body: string) => `# Politiet — Kundli\n\n## Summary\nThree docks, more planned.\n\n## What we know\n${body}\n\n## Next steps for the researcher\n- Look for the tender.`;
const score = (body: string) => scoreKundliTrial({ markdown: doc(body), pages });

describe("Kundli automatic checks (P11a)", () => {
  it.each([
    ["a cited line passes", `- Three DJI Dock 2 units in Oslo [page:${A}]`, { factLines: 1, uncited: 0, unknownCites: 0, overstated: 0 }],
    ["an uncited fact line is counted", "- Three DJI Dock 2 units in Oslo", { factLines: 1, uncited: 1 }],
    ["a citation to a page not given is counted", `- Three docks [page:${X}]`, { unknownCites: 1, uncited: 1 }],
    ["a quote on the cited page is found", `- "deployed three DJI Dock 2 units in Oslo" [page:${A}]`, { quotes: 1, quotesOnPage: 1 }],
    ["a quote not on the cited page is not found", `- "deployed five DJI Dock 3 units in Bergen" [page:${A}]`, { quotes: 1, quotesOnPage: 0 }],
    ["a quote on another page than the one cited is not found", `- "will deploy drones at the border" [page:${A}]`, { quotes: 1, quotesOnPage: 0 }],
    ["deployed from future-intent words is overstated", `- Drones are deployed at the border: "will deploy drones at the border next year" [page:${B}]`, { overstated: 1 }],
    ["a line that itself says planned is not overstated", `- Drones will be deployed at the border: "will deploy drones at the border next year" [page:${B}]`, { overstated: 0 }],
    ["next steps need no citation", `- Three DJI Dock 2 units [page:${A}]`, { factLines: 1, uncited: 0 }],
  ])("%s", (_name, body, want) => {
    expect(score(body)).toMatchObject(want);
  });

  it("the gate passes only with no uncited lines, all quotes found and nothing overstated", () => {
    const good = summariseKundli([score(`- "deployed three DJI Dock 2 units in Oslo" [page:${A}]`)]);
    expect(good).toMatchObject({ gatePassed: true, quotesFound: 1, trials: 1 });
    const bad = summariseKundli([score("- Three docks"), score(`- Deployed: "will deploy drones at the border next year" [page:${B}]`)]);
    expect(bad.gatePassed).toBe(false);
    expect(bad.why).toEqual(["1 fact line without a citation", "1 line saying deployed from future-intent words"]);
  });

  it("no trials never passes", () => {
    expect(summariseKundli([])).toMatchObject({ gatePassed: false, why: ["no trial Kundli was written"] });
  });
});
