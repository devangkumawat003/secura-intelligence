import { describe, expect, it } from "vitest";
import { checkKundliDoc, citedPageIds } from "./kundli-doc";
import { agentCapsSchema, agentStopReason, availableTools, researchStepSchema } from "./research-step";

const caps = agentCapsSchema.parse({});
const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("research agent steps and caps (owner decision 10: a small agent with fixed tools)", () => {
  it("accepts only the fixed tools", () => {
    expect(researchStepSchema.safeParse({ tool: "news_search", input: '"Politiet" droner', why: "start wide" }).success).toBe(true);
    expect(researchStepSchema.safeParse({ tool: "web_fetch", input: "x", why: "y" }).success).toBe(false);
  });
  it.each([
    [{ steps: 0, searches: 0, pages: 0, costUsd: 0 }, "news_search", null],
    [{ steps: 12, searches: 0, pages: 0, costUsd: 0 }, "news_search", "steps_cap"],
    [{ steps: 3, searches: 6, pages: 0, costUsd: 0 }, "tender_search", "searches_cap"],
    [{ steps: 3, searches: 6, pages: 0, costUsd: 0 }, "open_and_save", null],
    [{ steps: 3, searches: 1, pages: 8, costUsd: 0 }, "open_and_save", "pages_cap"],
    [{ steps: 3, searches: 1, pages: 8, costUsd: 0 }, "read_saved", null],
    [{ steps: 1, searches: 0, pages: 0, costUsd: 0.5 }, "read_saved", "budget"],
  ] as const)("usage %j before %s → %s", (usage, tool, expected) => {
    expect(agentStopReason(caps, usage, tool)).toBe(expected);
  });
  it("the news lane switch removes the web searches (NFR-6)", () => {
    expect(availableTools({ newsOn: false })).toEqual(["tender_search", "open_and_save", "read_saved", "stop"]);
    expect(availableTools({ newsOn: true })[0]).toBe("news_search");
  });
});

describe("Kundli document citations (owner decision 3: cited or dropped)", () => {
  const md = `# Politiet\n\nSummary prose without a citation stays.\n\n## What we know\n- One DJI Dock 3 at Bergen [page:${A}]\n- Invented line without a page\n- Cited an unknown page [page:${B}]\n\n## Next steps\n- Ask about the tender (no citation needed here)\n`;
  it("drops uncited or unknown-cited bullets under fact headings, keeps prose and next steps", () => {
    const r = checkKundliDoc(md, [A]);
    expect(r.droppedLines).toBe(2);
    expect(r.markdown).toContain(`One DJI Dock 3 at Bergen [page:${A}]`);
    expect(r.markdown).not.toContain("Invented line");
    expect(r.markdown).toContain("Summary prose");
    expect(r.markdown).toContain("Ask about the tender");
    expect(r.cited).toEqual([A]);
    expect(r.unknown).toEqual([]);
  });
  it("citedPageIds dedupes and lower-cases", () => {
    expect(citedPageIds(`[page:${A.toUpperCase()}] and [page:${A}]`)).toEqual([A]);
  });
});
