import { describe, expect, it } from "vitest";
import { checkKundliDoc, stripCrmLines } from "./kundli-doc";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const X = "99999999-9999-4999-8999-999999999999";
const pages = [
  { id: A, url: "https://www.politiet.no/nyheter/droner/", text: "Politiet har tatt i bruk tre DJI Dock 2 i Oslo siden mars 2026, sa politimesteren." },
  { id: B, url: "https://nrk.no/oslo/1", text: "The police will deploy drones at the border next year, the minister said." },
];
const doc = (summary: string, facts: string) => `# Politiet — Kundli\n\n## Summary\n${summary}\n\n## What we know\n${facts}\n\n## Next steps for the researcher\n- Look for the tender.`;
const check = (summary: string, facts: string) => checkKundliDoc(doc(summary, facts), pages);
const kept = (r: ReturnType<typeof check>, needle: string) => r.markdown.includes(needle);

describe("checkKundliDoc: cited, and the cited words on that page (remediation plan Phase 7)", () => {
  it.each([
    ["a cited bullet with its words on the page stays", "Three docks.", `- "tatt i bruk tre DJI Dock 2" [page:${A}]`, `tatt i bruk`, true, null],
    ["a bullet whose quote is not on the cited page is dropped", "Three docks.", `- "tatt i bruk fem DJI Dock 3" [page:${A}]`, "fem DJI", false, "quote_not_on_page"],
    ["a quote cited to the wrong page of the run is dropped", "Three docks.", `- "will deploy drones at the border" [page:${A}]`, "border", false, "quote_not_on_page"],
    ["a numbered fact item must cite", "Three docks.", "1. Three DJI Dock 2 in Oslo", "1. Three", false, "uncited"],
    ["a numbered fact item with its quote on the page stays", "Three docks.", `1) "tatt i bruk tre DJI Dock 2" [page:${A}]`, "1) ", true, null],
    ["a citation to a page not of the run drops the line", "Three docks.", `- Three docks [page:${A}] [page:${X}]`, "Three docks [", false, "unknown_page"],
    ["a summary with a citation to an unknown page is dropped", `They run docks [page:${X}].`, `- Three DJI Dock 2 [page:${A}]`, "They run docks", false, "unknown_page"],
    ["a summary quote found on no page of the run is dropped", `The chief said "we bought ten docks last year".`, `- Three DJI Dock 2 [page:${A}]`, "ten docks", false, "quote_not_on_page"],
    ["an uncited summary quote found on a page of the run stays", `The minister said the police "will deploy drones at the border".`, `- Three DJI Dock 2 [page:${A}]`, "minister said", true, null],
    ["a link to a saved page counts as its citation", "Three docks.", `- "tatt i bruk tre DJI Dock 2" ([politiet.no](https://politiet.no/nyheter/droner))`, "politiet.no]", true, null],
    ["a link to a saved page with the words of another page is dropped", "Three docks.", `- "will deploy drones at the border" ([politiet.no](https://politiet.no/nyheter/droner))`, "border", false, "quote_not_on_page"],
    ["short quotes (names) are not judged", "Three docks.", `- The "Dock 2" units [page:${A}]`, "The \"Dock 2\"", true, null],
  ])("%s", (_name, summary, facts, needle, stays, reason) => {
    const r = check(summary, facts);
    expect(kept(r, needle)).toBe(stays);
    if (reason) expect(r.dropped.map((d) => d.reason)).toContain(reason);
    else expect(r.dropped).toEqual([]);
  });

  it("bare ids still work (no quote check) and report unknown citations", () => {
    const r = checkKundliDoc(doc("Three docks.", `- "tatt i bruk fem DJI Dock 3" [page:${A}]\n- Two more [page:${X}]\n- No citation`), [A, B]);
    expect(r.markdown).toContain("fem DJI Dock 3");
    expect(r.unknown).toEqual([]);
    expect(r.dropped.map((d) => d.reason)).toEqual(["unknown_page", "uncited"]);
    expect(r.cited).toEqual([A]);
  });

  it("next steps need no citation", () => {
    expect(check("Three docks.", `- Three DJI Dock 2 [page:${A}]`).markdown).toContain("Look for the tender.");
  });
});

describe("stripCrmLines: no CRM data in a Kundli or the index (owner decisions 3, 8)", () => {
  const md = [
    "# Hamburg Police",
    "",
    "## 1. Executive Summary",
    "",
    "Hamburg's counter-drone money went to Argus Interception ([militaeraktuell.at](https://militaeraktuell.at/en/hamburg-police-procure-counter-uas-drones-from-argus-interception/)).",
    "Wildfire suppression drones are tested.",
    "",
    "## 2. Internal History (Secura CRM)",
    "",
    "Read from Secura's CRM link table (Argus, read-only) on 2026-11-10.",
    "",
    "- Argus: no record linked to this agency (not a customer, partner, prospect or contact on file).",
    "- FlytForce: not in FlytForce.",
    "### 2.1 Warm paths",
    "- Warm path (former colleague, strong): via our customer X",
    "",
    "## 3. Organisation Deep Dive",
    "",
    "First-touch prospect (CRM to be checked by the main session). TOPR owns a DJI Dock 3.",
    "- Our account manager is Jane.",
    "- Two DJI Dock 3 on a trailer.",
  ].join("\n");

  it("removes the CRM section, CRM remarks and CRM lines, keeps the rest", () => {
    const r = stripCrmLines(md);
    expect(r.markdown).not.toMatch(/Internal History|FlytForce|Argus:|Warm path|account manager|CRM/);
    expect(r.markdown).toContain("Argus Interception");
    expect(r.markdown).toContain("argus-interception");
    expect(r.markdown).toContain("Wildfire suppression drones are tested.");
    expect(r.markdown).toContain("First-touch prospect. TOPR owns a DJI Dock 3.");
    expect(r.markdown).toContain("## 3. Organisation Deep Dive");
    expect(r.markdown).toContain("- Two DJI Dock 3 on a trailer.");
    expect(r.removedSections).toBe(1);
    expect(r.removedLines).toBe(7);
  });

  it("with a note, the section keeps its heading and gets the note; idempotent", () => {
    const r = stripCrmLines(md, { note: "Not kept in the Kundli." });
    expect(r.markdown).toContain("## 2. Internal History (Secura CRM)\n\nNot kept in the Kundli.\n\n## 3.");
    expect(stripCrmLines(stripCrmLines(md).markdown).markdown).toBe(stripCrmLines(md).markdown);
  });

  it("a Kundli without CRM data is unchanged", () => {
    const clean = "# A\n\n## Summary\nThree docks.";
    expect(stripCrmLines(clean)).toEqual({ markdown: clean, removedLines: 0, removedSections: 0 });
  });
});

describe("checkKundliDoc: elisions", () => {
  it("a quote with an elision is on the page when every part is", () => {
    const md = doc("Three docks.", `- "Politiet har tatt i bruk ... DJI Dock 2 i Oslo" [page:${A}]\n- "Politiet har […] fem droner" [page:${A}]`);
    const r = checkKundliDoc(md, pages);
    expect(r.markdown).toContain("tatt i bruk ... DJI Dock 2");
    expect(r.markdown).not.toContain("fem droner");
  });
});
