import { FUTURE_WORDS } from "./answer-check";
import { foldForMatch } from "./grounding";
import { checkKundliDoc, citedPageIds, FACT_HEADINGS } from "./kundli-doc";

/**
 * The Kundli prompt's automatic checks (P11a, owner decision 3, FR-AIC-8),
 * pure. A trial Kundli is written for each test-set agency from its saved
 * pages; the version may go live only when, across all of them:
 *  - every bullet under a fact heading cites a page that was given (uncited
 *    and unknown citations = 0);
 *  - every quoted passage in a fact bullet ("…" or “…”, 4+ words) is on one
 *    of the pages that bullet cites (quotes found = 100%);
 *  - no bullet says deployed / operational while its quoted words are
 *    future intent ("will", "plans to" …; overstated = 0).
 * A person also reviews one trial (set_prompt_live checks it).
 */
export type KundliTrial = { markdown: string; pages: readonly { id: string; text: string }[] };

export type KundliTrialScore = {
  factLines: number;
  uncited: number;
  unknownCites: number;
  quotes: number;
  quotesOnPage: number;
  overstated: number;
};

export type KundliEvalScore = KundliTrialScore & { trials: number; quotesFound: number; gatePassed: boolean; why: string[] };

const QUOTED = /["“”„«»]([^"“”„«»]{8,600})["“”„«»]/g;
const DEPLOYED = /\b(deployed|deploys|operational|in operation|in service|went live|in use|is using|are using|runs|operates)\b/i;

export function scoreKundliTrial(trial: KundliTrial): KundliTrialScore {
  const ids = trial.pages.map((p) => p.id.toLowerCase());
  const text = new Map(trial.pages.map((p) => [p.id.toLowerCase(), foldForMatch(p.text)]));
  const checked = checkKundliDoc(trial.markdown, ids);
  let factLines = 0;
  let quotes = 0;
  let quotesOnPage = 0;
  let overstated = 0;
  let unknownCites = 0;
  let inFacts = false;
  for (const line of trial.markdown.split("\n")) {
    if (/^#+\s/.test(line)) {
      inFacts = FACT_HEADINGS.test(line);
      continue;
    }
    if (!inFacts || !/^\s*[-*•]\s+/.test(line)) continue;
    factLines += 1;
    const all = citedPageIds(line);
    unknownCites += all.filter((id) => !text.has(id)).length;
    const cited = all.filter((id) => text.has(id));
    const quoted = [...line.matchAll(QUOTED)].map((m) => m[1] ?? "").filter((q) => q.trim().split(/\s+/).length >= 4);
    for (const q of quoted) {
      quotes += 1;
      const fq = foldForMatch(q);
      if (cited.some((id) => (text.get(id) ?? "").includes(fq))) quotesOnPage += 1;
    }
    const lineWithoutQuotes = line.replace(QUOTED, " ");
    if (DEPLOYED.test(lineWithoutQuotes) && !FUTURE_WORDS.test(lineWithoutQuotes) && quoted.some((q) => FUTURE_WORDS.test(q))) overstated += 1;
  }
  return { factLines, uncited: checked.droppedLines, unknownCites, quotes, quotesOnPage, overstated };
}

export function summariseKundli(trials: readonly KundliTrialScore[]): KundliEvalScore {
  const sum = (f: (t: KundliTrialScore) => number) => trials.reduce((n, t) => n + f(t), 0);
  const s: KundliTrialScore = {
    factLines: sum((t) => t.factLines),
    uncited: sum((t) => t.uncited),
    unknownCites: sum((t) => t.unknownCites),
    quotes: sum((t) => t.quotes),
    quotesOnPage: sum((t) => t.quotesOnPage),
    overstated: sum((t) => t.overstated),
  };
  const quotesFound = s.quotes ? Math.round((s.quotesOnPage / s.quotes) * 1000) / 1000 : 1;
  const why: string[] = [];
  if (trials.length === 0) why.push("no trial Kundli was written");
  if (s.factLines === 0 && trials.length > 0) why.push("no fact lines were written");
  if (s.uncited > 0) why.push(`${s.uncited} fact line${s.uncited === 1 ? "" : "s"} without a citation`);
  if (s.unknownCites > 0) why.push(`${s.unknownCites} citation${s.unknownCites === 1 ? "" : "s"} to pages that were not given`);
  if (quotesFound < 1) why.push(`quotes found ${Math.round(quotesFound * 100)}% (must be 100%)`);
  if (s.overstated > 0) why.push(`${s.overstated} line${s.overstated === 1 ? "" : "s"} saying deployed from future-intent words`);
  return { ...s, trials: trials.length, quotesFound, gatePassed: why.length === 0, why };
}
