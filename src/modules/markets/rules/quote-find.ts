import type { QuoteCheckInput, QuoteCheckResult } from "@/modules/extraction";

/** The app's quote check (extraction `checkQuote`), passed in so this file has no runtime imports and scripts can load it. */
export type QuoteChecker = (input: QuoteCheckInput) => QuoteCheckResult;

/**
 * Loader helper (scripts/research/load-country-facts.ts): find words on a saved
 * page that back a research-file fact, so every country_fact proposal carries a
 * quote that is really on its page ("quote or nothing", FR-SIG-6). Pure.
 *
 * 1. Quoted words from the research file (often the page's own language) are
 *    tried first; "…" splits a quote into parts and the longest part found wins.
 * 2. Otherwise the page sentence that holds the most anchors from the fact
 *    (amounts of 3+ digits count 2, years and capitalised names 1) is taken if
 *    it holds an amount and one more anchor, and is mostly words.
 * The returned quote is always a slice of the page text. A person still
 * reviews the proposal: the words are on the page, not proof that they say
 * what the fact says.
 */

const ELLIPSIS = /\s*(?:…|\.\.\.)\s*/;

/** Quoted words inside a research-file line ("…", “…”, «…»). */
export function quotedWords(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/["“«„]([^"”»“]{8,400})["”»“]/g)) {
    if (m[1]) out.push(m[1].trim());
  }
  return out;
}

const digitsOnly = (s: string) => s.replace(/(\d)[\s.,'  ](?=\d)/g, "$1");

/** Number anchors: 3+ digit numbers with separators removed ("30,000" → "30000"), and years. */
export function numberAnchors(text: string): string[] {
  const set = new Set<string>();
  for (const m of digitsOnly(text).matchAll(/\d{3,}/g)) set.add(m[0]);
  return [...set];
}

const STOP = new Set([
  "the", "and", "for", "from", "with", "only", "each", "every", "this", "that", "they", "their", "since", "under", "over", "until",
  "police", "fire", "state", "page", "pages", "none", "some", "most", "also", "both", "when", "where", "which", "while",
]);

/** Name anchors: capitalised or mixed-case words of 4+ letters that are not common words. */
export function nameAnchors(text: string): string[] {
  const set = new Set<string>();
  for (const m of text.matchAll(/\p{L}[\p{L}\p{M}\-]{3,}/gu)) {
    const w = m[0];
    if (!/\p{Lu}/u.test(w)) continue;
    if (STOP.has(w.toLowerCase())) continue;
    set.add(w);
  }
  return [...set];
}

function sentences(page: string): Array<{ text: string; start: number }> {
  const out: Array<{ text: string; start: number }> = [];
  const re = /[^\n.!?]+(?:[.!?](?!\d)|\n|$)/g;
  for (const m of page.matchAll(re)) {
    const raw = m[0];
    const lead = raw.length - raw.trimStart().length;
    const t = raw.trim();
    if (t.length >= 30 && t.length <= 400) out.push({ text: t, start: (m.index ?? 0) + lead });
  }
  return out;
}

export type FoundQuote = { quote: string; how: "quoted_words" | "anchors"; score?: number };

export function findQuoteOnPage(pageText: string, fact: { text: string; quoted?: string[] }, checkQuote: QuoteChecker): FoundQuote | null {
  // 1. The research file's own quoted words.
  const candidates = [...(fact.quoted ?? []), ...quotedWords(fact.text)];
  let best: string | null = null;
  for (const c of candidates) {
    for (const part of c.split(ELLIPSIS)) {
      const p = part.trim().replace(/^[,;:]+|[,;:]+$/g, "").trim();
      if (p.length < 12) continue;
      const r = checkQuote({ pageText, quote: p });
      if (r.found) {
        const slice = pageText.slice(r.start, r.end);
        if (!best || slice.length > best.length) best = slice;
      }
    }
  }
  if (best) return { quote: best, how: "quoted_words" };

  // 2. The page sentence with the most anchors.
  const nums = numberAnchors(fact.text);
  const names = nameAnchors(fact.text).map((n) => n.toLowerCase());
  if (nums.length === 0) return null;
  let top: { text: string; score: number } | null = null;
  for (const s of sentences(pageText)) {
    const flat = digitsOnly(s.text);
    const lower = s.text.toLowerCase();
    const hits = nums.filter((n) => new RegExp(`(?<!\\d)${n}(?!\\d)`).test(flat));
    if (hits.length === 0) continue;
    const isYear = (n: string) => /^(19|20)\d\d$/.test(n);
    const amountHits = hits.filter((n) => !isYear(n)).length;
    const nameHits = names.filter((n) => lower.includes(n)).length;
    const score = amountHits * 2 + (hits.length - amountHits) + nameHits;
    // An amount must match, plus a second anchor; number lists and reference lines are not words.
    const letters = (s.text.match(/\p{L}/gu) ?? []).length / s.text.length;
    const enough = amountHits > 0 && score >= 3 && letters >= 0.6;
    if (enough && (!top || score > top.score)) top = { text: s.text, score };
  }
  if (!top) return null;
  // Confirm it is on the page under the same normalisation the app uses.
  return checkQuote({ pageText, quote: top.text }).found ? { quote: top.text, how: "anchors", score: top.score } : null;
}
