import { z } from "zod";
import { checkQuote } from "./quote-check";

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

/** Headings whose list items (bullets and numbered) must cite a page; prose elsewhere (summary, next steps) may stand uncited. */
export const FACT_HEADINGS = /^(#+)\s*(what we know|facts|evidence|docks?|stage|money|who leads|people|timeline|dates)/i;

/** A list item: a bullet (`-`, `*`, `•`) or a numbered item (`1.`, `1)`). */
export const LIST_ITEM = /^\s*(?:[-*•]|\d+[.)])\s+/;

/** A quoted passage in a line ("…", “…”, „…“, «…»). Passages of 4+ words are checked against the cited page. */
export const KUNDLI_QUOTED = /["“”„«»]([^"“”„«»]{8,600})["“”„«»]/g;
export const quotedPassages = (line: string): string[] =>
  [...line.matchAll(KUNDLI_QUOTED)].map((m) => m[1] ?? "").filter((q) => q.trim().split(/\s+/).length >= 4);

/** A page the Kundli may cite: its id, and (to check quotes) its text and (to read link citations) its address. */
export type KundliPage = { id: string; text?: string | null; url?: string | null };

export type KundliDropReason = "uncited" | "unknown_page" | "quote_not_on_page";

export type KundliCheck = {
  markdown: string;
  cited: string[];
  unknown: string[];
  droppedLines: number;
  /** Every line left out, with why. */
  dropped: { line: string; reason: KundliDropReason }[];
  /** Quoted passages checked against page text, and how many were on a cited page. */
  quotes: number;
  quotesOnPage: number;
};

const ELISION = /\s*(?:\[\s*(?:\.\.\.|…)\s*\]|\(\s*(?:\.\.\.|…)\s*\)|\.\.\.|…)\s*/;
const UUID = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;
const LINK = /\]\((https?:\/\/[^)\s]+)\)/g;
/** An address for matching: no scheme, no www., no fragment, no trailing slash, lower-case. */
const normUrl = (u: string) => u.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/#.*$/, "").replace(/\/+$/, "");

/**
 * Remediation plan Phase 7 (19 Nov 2026). For every line (summary, prose, tables, bullets and numbered lists):
 *  - a `[page:<id>]` citation must be a page of the run, or the line is dropped (`unknown_page`);
 *  - the pages a line cites are its `[page:<id>]` ids, plus bare page ids and links whose address is a page of the run
 *    (the Dock Radar format cites by link and "saved <id>");
 *  - when page text is given, each quoted passage of 4+ words must be on one of the pages the line cites
 *    (`checkQuote`: NFKC, straight quotes, joined hyphenation, collapsed whitespace; with an elision "…" every part);
 *    a line that cites none (a
 *    summary sentence) must quote words found on some page of the run; otherwise the line is dropped
 *    (`quote_not_on_page`);
 *  - a list item under a fact heading must cite a page of the run (`uncited`).
 * `pages` may be bare ids (no quote check), as before.
 */
export function checkKundliDoc(markdown: string, pages: readonly (string | KundliPage)[]): KundliCheck {
  const given: KundliPage[] = pages.map((p) => (typeof p === "string" ? { id: p } : p));
  const allowed = new Set(given.map((p) => p.id.toLowerCase()));
  const textOf = new Map(given.filter((p) => p.text).map((p) => [p.id.toLowerCase(), p.text ?? ""]));
  const byUrl = new Map(given.filter((p) => p.url).map((p) => [normUrl(p.url ?? ""), p.id.toLowerCase()]));
  // A passage with an elision ("a ... b", "a […] b") is on a page when every part is.
  const onPage = (quote: string, ids: readonly string[]) => {
    const parts = quote.split(ELISION).map((x) => x.trim()).filter(Boolean);
    return ids.some((id) => parts.every((part) => checkQuote({ pageText: textOf.get(id) ?? "", quote: part }).found));
  };
  const out: string[] = [];
  const dropped: KundliCheck["dropped"] = [];
  let inFacts = false;
  let quotes = 0;
  let quotesOnPage = 0;
  for (const line of markdown.split("\n")) {
    if (/^(#+)\s*(.*)$/.test(line)) {
      inFacts = FACT_HEADINGS.test(line);
      out.push(line);
      continue;
    }
    const strict = citedPageIds(line);
    if (strict.some((id) => !allowed.has(id))) {
      dropped.push({ line, reason: "unknown_page" });
      continue;
    }
    const cited = [
      ...new Set([
        ...strict,
        ...[...line.matchAll(UUID)].map((m) => m[0].toLowerCase()).filter((id) => allowed.has(id)),
        ...[...line.matchAll(LINK)].map((m) => byUrl.get(normUrl(m[1] ?? ""))).filter((id): id is string => !!id),
      ]),
    ];
    if (inFacts && LIST_ITEM.test(line) && cited.length === 0) {
      dropped.push({ line, reason: "uncited" });
      continue;
    }
    if (textOf.size > 0) {
      const where = cited.length ? cited.filter((id) => textOf.has(id)) : [...textOf.keys()];
      const passages = quotedPassages(line);
      // A cited page whose text was not given cannot be checked: its quotes are not judged.
      const judged = cited.length === 0 || where.length > 0 ? passages : [];
      quotes += judged.length;
      const found = judged.filter((q) => onPage(q, where)).length;
      quotesOnPage += found;
      if (found < judged.length) {
        dropped.push({ line, reason: "quote_not_on_page" });
        continue;
      }
    }
    out.push(line);
  }
  const text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  const cited = citedPageIds(text);
  return {
    markdown: text,
    cited: cited.filter((id) => allowed.has(id)),
    // Unknown citations left in the text: none since every line citing one is dropped (see `dropped` for those lines).
    unknown: cited.filter((id) => !allowed.has(id)),
    droppedLines: dropped.length,
    dropped,
    quotes,
    quotesOnPage,
  };
}

/**
 * CRM data never goes into the search index or a saved Kundli (owner decisions 3 and 8; remediation plan Phase 7).
 * The Dock Radar-format Kundlis saved on 10 Nov 2026 carry a "2. Internal History (Secura CRM)" section filled from
 * Argus and warm paths, and a few CRM remarks elsewhere. Removed: every section whose heading names the CRM (with its
 * sub-sections), then any parenthesis that names it, then any line that still does. "Argus Interception" (a
 * counter-drone supplier) is not the CRM; "suppression" alone is not either (fire suppression). With `note`, a removed section keeps its heading and gets the note instead.
 * Pure; idempotent.
 */
const CRM_WORDS = /\bargus\b(?![-\s]interception)|flyt\s?force|\bcrm\b|warm[ -]?paths?\b|warm intro|nearby customer|account manager|open deal/i;
const CRM_HEADING = /^(#+)\s*(.*)$/;
const CRM_PAREN = /\s*\([^()]*\)/g;

export type CrmStrip = { markdown: string; removedLines: number; removedSections: number };

export function stripCrmLines(markdown: string, opts: { note?: string } = {}): CrmStrip {
  const out: string[] = [];
  let skipLevel = 0;
  let removedLines = 0;
  let removedSections = 0;
  for (const line of markdown.split("\n")) {
    const h = CRM_HEADING.exec(line);
    const level = h ? (h[1] ?? "").length : 0;
    if (skipLevel && h && level <= skipLevel) skipLevel = 0;
    if (skipLevel) {
      if (line.trim()) removedLines += 1;
      continue;
    }
    if (h && CRM_WORDS.test(h[2] ?? "")) {
      skipLevel = level;
      removedSections += 1;
      if (opts.note) out.push(line, "", opts.note, "");
      continue;
    }
    if (!CRM_WORDS.test(line)) {
      out.push(line);
      continue;
    }
    const cleaned = line.replace(CRM_PAREN, (m) => (CRM_WORDS.test(m) ? "" : m));
    removedLines += 1;
    if (!CRM_WORDS.test(cleaned) && cleaned.trim()) out.push(cleaned);
  }
  return { markdown: out.join("\n").replace(/\n{3,}/g, "\n\n").trim(), removedLines, removedSections };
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
