import { z } from "zod";

/**
 * The Kundli document (owner decision 3): markdown written by the agent from
 * the pages it read, every claim-like line citing a saved page as
 * `[page:<uuid>]`. Pure checks: citations must point at pages the run saved
 * or read; lines under a "Facts"-type heading without a citation are dropped
 * (the Dock Radar validateBrief pattern). The document is never a fact.
 */
export const KUNDLI_CITE = /\[page:([0-9a-f-]{36})\]/gi;

export const kundliOutputSchema = z.object({ markdown: z.string().min(50).max(40_000) });
export const KUNDLI_JSON_SCHEMA: Record<string, unknown> = { type: "object", additionalProperties: false, required: ["markdown"], properties: { markdown: { type: "string" } } };

export function citedPageIds(markdown: string): string[] {
  return [...new Set([...markdown.matchAll(KUNDLI_CITE)].map((m) => (m[1] ?? "").toLowerCase()))];
}

/** Headings whose bullet lines must cite a page; prose elsewhere (summary, next steps) may stand uncited. */
export const FACT_HEADINGS = /^(#+)\s*(what we know|facts|evidence|docks?|stage|money|who leads|people|timeline|dates)/i;

export type KundliCheck = { markdown: string; cited: string[]; unknown: string[]; droppedLines: number };

export function checkKundliDoc(markdown: string, allowedIds: readonly string[]): KundliCheck {
  const allowed = new Set(allowedIds.map((s) => s.toLowerCase()));
  const lines = markdown.split("\n");
  const out: string[] = [];
  let inFacts = false;
  let dropped = 0;
  for (const line of lines) {
    const h = /^(#+)\s*(.*)$/.exec(line);
    if (h) {
      inFacts = FACT_HEADINGS.test(line);
      out.push(line);
      continue;
    }
    if (inFacts && /^\s*[-*•]\s+/.test(line)) {
      const ids = citedPageIds(line);
      const ok = ids.filter((id) => allowed.has(id));
      if (ok.length === 0) {
        dropped += 1;
        continue;
      }
    }
    out.push(line);
  }
  const text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const cited = citedPageIds(text);
  return { markdown: text, cited: cited.filter((id) => allowed.has(id)), unknown: cited.filter((id) => !allowed.has(id)), droppedLines: dropped };
}

/** The user message for the Kundli writer: the agency, the accepted facts, then each page with its id. Shared by the research agent and the eval. */
export function kundliUserMessage(account: { name: string; country: string | null }, known: readonly string[], pages: readonly { id: string; title: string | null; url: string; text: string }[]): string {
  return [
    `## Agency\n${account.name} (${account.country ?? "?"})`,
    `## Already accepted facts\n${known.map((k) => `- ${k}`).join("\n") || "- none"}`,
    ...pages.map((p) => `## Page ${p.id}\nTitle: ${p.title ?? "(none)"}\nURL: ${p.url}\n\n${p.text.slice(0, 5000)}`),
  ].join("\n\n");
}

/** The system prompt: the live (or candidate) kundli prompt plus today's date (the model has no clock). */
export function kundliSystemPrompt(promptBody: string, today: string): string {
  return `${promptBody.trim()}\n\nToday is ${today}.`;
}
