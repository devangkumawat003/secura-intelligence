import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SCORER_VERSION, goldAgencyMatches, passesGate, scoreCase, summarise, type EvalScore, type ScoredRow, type ScorerVersion } from "../evals/score";
import { canonicalDockRows } from "../evals/dock-canonical";
import { answerSetUrls, checkAnswerSet } from "../rules/answer-check";
import { ANSWER_QUESTIONS, answerSetSchema } from "../rules/answer-schema";
import { KUNDLI_JSON_SCHEMA, kundliOutputSchema, kundliSystemPrompt, kundliUserMessage } from "../rules/kundli-doc";
import { scoreKundliTrial, summariseKundli, type KundliEvalScore, type KundliTrialScore } from "../rules/kundli-score";
import { READER_JSON_SCHEMA, readerAgencyToAnswerSet, readerOutputSchema, readerUserMessage } from "../rules/reader-output";
import type { Db } from "./db";
import { chatJson, type AiProviderConfig, type AiStep } from "./provider";

/**
 * The test set and its scoring runs (FR-AIC-7/8, PRD 10.7, 15.2), shared by
 * `npm run eval` (evals/run.ts) and the monthly drift check (quality.ts).
 * Nothing is proposed to the app: answers are scored in memory only.
 *  - reader: every gold page through the candidate reader prompt → the same
 *    grounding checks as a live run → precision, recall, quotes found,
 *    overstated stages, invented dates (`evals/score.ts`).
 *  - kundli: one trial Kundli per gold agency from its gold pages → the
 *    automatic checks (`rules/kundli-score.ts`).
 */
export const GOLD_DIR = path.join(process.cwd(), "src", "modules", "extraction", "evals", "gold");

const goldRowSchema = z.object({ question: z.enum(ANSWER_QUESTIONS), field: z.string(), value: z.union([z.string(), z.number()]), words: z.string(), person: z.string().nullable().optional() });

export const goldCaseSchema = z.object({
  id: z.string(),
  url: z.url(),
  page: z.string(),
  /** `aliases`: the agency's other names, for scorer 2's own-agency filter (`goldAgencyMatches`). */
  agency: z.object({ name: z.string(), country: z.string(), aliases: z.array(z.string()).optional() }),
  people: z.array(z.string()),
  expected: z.array(goldRowSchema),
  /** Rows a person rejected on this page (cases from review decisions): proposing one again is counted. */
  mustNot: z.array(goldRowSchema).optional(),
  audited: z.string().optional(),
  /** Where the case came from: "audit" (the 31 Oct owner audit) or "decisions" (review decisions, 19 Nov 2026). */
  source: z.string().optional(),
});
export type GoldCase = z.infer<typeof goldCaseSchema>;
export const goldSchema = z.object({ version: z.number(), note: z.string().optional(), cases: z.array(goldCaseSchema) });
export type Gold = z.infer<typeof goldSchema>;

/** The test set: `gold/cases.json`, or another set in the same format (`--gold <file>`, e.g. `evals/dock/cases.json`). */
export function loadGold(file?: string): Gold {
  return goldSchema.parse(JSON.parse(fs.readFileSync(file ?? path.join(GOLD_DIR, "cases.json"), "utf8")));
}

/** A case's page text; `page` is relative to its set's folder. */
export function goldPageText(c: GoldCase, file?: string): string {
  return fs.readFileSync(path.join(file ? path.dirname(file) : GOLD_DIR, c.page), "utf8");
}

type Log = (line: string) => void;

export type EvalReaderOptions = {
  /** Scorer version (default the current one, `SCORER_VERSION`). */
  scorer?: ScorerVersion;
  /** Pages read at the same time (default 1). */
  concurrency?: number;
  /** Only the first N cases (a quick check; never recorded). */
  limit?: number;
  /** Save each page's raw model output as `<dir>/<case index>.json`, so the run can be scored again later. */
  saveRawDir?: string;
  /** Score saved raw outputs from `<dir>` instead of calling the model (a page with no file counts as failed). */
  fromRawDir?: string;
  /** Another test set in the gold format (never recorded by the runner). */
  goldFile?: string;
  /** Score only these questions (expected, mustNot and proposed rows of other questions are left out). */
  questions?: readonly string[];
  /** Compare dock rows on the product's name (`evals/dock-canonical.ts`; the dock set only). */
  canonicalDock?: boolean;
};

export async function evalReader(config: AiProviderConfig, model: string, body: string, log: Log = () => {}, opts: EvalReaderOptions = {}): Promise<EvalScore> {
  const gold = loadGold(opts.goldFile);
  const scorer = opts.scorer ?? SCORER_VERSION;
  const keep = <T extends { question: string }>(rows: T[]) => (opts.questions ? rows.filter((r) => opts.questions!.includes(r.question)) : rows); // safe: checked
  const canon = <T extends ScoredRow>(rows: T[]) => (opts.canonicalDock ? canonicalDockRows(rows) : rows);
  const cases = opts.limit ? gold.cases.slice(0, opts.limit) : gold.cases;
  let failedCases = 0;
  if (opts.saveRawDir) fs.mkdirSync(opts.saveRawDir, { recursive: true });
  const scoreOne = async (c: GoldCase, index: number) => {
    const lines: string[] = [];
    const text = goldPageText(c, opts.goldFile);
    // Exactly what production sends from reader v3 on: the page only (owner, 4 Nov 2026). Before, the eval named the
    // gold agency, which production never did, so scores read better than real use.
    const user = readerUserMessage({ url: c.url, title: null, text });
    let proposed: ScoredRow[] = [];
    const statuses: string[] = [];
    try {
      // A dropped connection ("fetch failed", "terminated") is retried, up to 3 tries per page with a pause; a page that
      // still fails is counted in failedCases and the run is not recorded.
      let out: { json: ReturnType<typeof readerOutputSchema.parse> } | null = null;
      if (opts.fromRawDir) {
        const file = path.join(opts.fromRawDir, `${index}.json`);
        if (!fs.existsSync(file)) throw new Error(`no saved output ${file}`);
        out = { json: readerOutputSchema.parse(JSON.parse(fs.readFileSync(file, "utf8"))) };
      }
      for (let attempt = 1; !out; attempt++) {
        try {
          out = await chatJson(config, { model, system: body, user, schemaName: "reader_output", schema: READER_JSON_SCHEMA, maxTokens: 6000 }, (raw) => readerOutputSchema.parse(raw));
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (attempt >= 3 || !/fetch failed|terminated|timeout|aborted|ECONNRESET|socket/i.test(msg)) throw err;
          await new Promise((r) => setTimeout(r, 15_000 * attempt));
        }
      }
      if (opts.saveRawDir && !opts.fromRawDir) fs.writeFileSync(path.join(opts.saveRawDir, `${index}.json`), JSON.stringify(out.json));
      for (const agency of out.json.agencies) {
        // Scorer 2: only the case's own agency counts (other agencies on the page are neither right nor wrong here).
        if (scorer >= 2 && !goldAgencyMatches(agency, c.agency)) continue;
        const set = readerAgencyToAnswerSet(agency, c.url, c.agency.country);
        const check = checkAnswerSet(answerSetSchema.parse(set), (url) => (answerSetUrls(set).includes(url) ? text : null));
        // Only rows that pass the grounding checks would ever be proposed; score those.
        // Contact status (reader v4) is a judgement about a person, not a fact the gold set labels: it is
        // counted apart (statuses) and kept out of precision / recall, so facts are compared like for like.
        for (const r of check.ok) {
          if (r.field === "contact_status") statuses.push(`${r.person ?? "?"}=${String(r.value)}`);
          else proposed.push({ question: r.question, field: r.field, value: r.value, words: r.words, person: r.person ?? null });
        }
      }
    } catch (err) {
      lines.push(`  ! ${c.id}: ${err instanceof Error ? err.message : String(err)}`);
      failedCases++;
      proposed = [];
    }
    const row = (e: GoldCase["expected"][number]) => ({ ...e, person: e.person ?? null });
    const s = scoreCase(c.id, canon(keep(c.expected.map(row))), canon(keep(proposed)), text, { scorer, mustNot: canon(keep((c.mustNot ?? []).map(row))) });
    lines.push(`  ${c.id}: expected ${s.expected}, proposed ${s.proposed}, matched ${s.matched}, quotes ${s.quotesFound}/${s.proposed}, overstated ${s.overstated}, invented dates ${s.inventedDates}${scorer >= 2 ? `, rejected again ${s.rejectedProposed}` : ""}`);
    for (const m of s.missed) lines.push(`     missed  ${m.question}.${m.field}=${String(m.value)}`);
    for (const e of s.extra) lines.push(`     extra   ${e.question}.${e.field}=${String(e.value)} | ${e.words.slice(0, 100)}`);
    for (const st of statuses) lines.push(`     status  ${st}`);
    for (const l of lines) log(l);
    return s;
  };
  // A few pages at a time, results kept in test-set order.
  const scores = new Array<Awaited<ReturnType<typeof scoreOne>>>(cases.length);
  let next = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(opts.concurrency ?? 1, cases.length)) }, async () => {
    for (let i = next++; i < cases.length; i = next++) scores[i] = await scoreOne(cases[i] as GoldCase, i);
  });
  await Promise.all(workers);
  return { ...summarise(scores, { scorer, goldVersion: gold.version }), failedCases };
}

/** A gold page hash (12 hex) as the uuid-shaped id the Kundli citation format needs. */
export const goldPageId = (c: GoldCase) => `00000000-0000-4000-8000-${path.basename(c.page, ".txt").padStart(12, "0").slice(-12)}`;

export async function evalKundli(config: AiProviderConfig, model: string, body: string, log: Log = () => {}): Promise<KundliEvalScore> {
  const gold = loadGold();
  const byAgency = new Map<string, GoldCase[]>();
  for (const c of gold.cases) byAgency.set(c.agency.name, [...(byAgency.get(c.agency.name) ?? []), c]);
  const trials: KundliTrialScore[] = [];
  const today = new Date().toISOString().slice(0, 10);
  for (const [name, cases] of byAgency) {
    const pages = cases.slice(0, 8).map((c) => ({ id: goldPageId(c), title: null, url: c.url, text: goldPageText(c).slice(0, 5000) }));
    try {
      const out = await chatJson(
        config,
        { model, system: kundliSystemPrompt(body, today), user: kundliUserMessage({ name, country: cases[0]?.agency.country ?? null }, [], pages), schemaName: "kundli", schema: KUNDLI_JSON_SCHEMA, maxTokens: 4000, timeoutMs: 180_000 },
        (raw) => kundliOutputSchema.parse(raw),
      );
      const t = scoreKundliTrial({ markdown: out.json.markdown, pages });
      trials.push(t);
      log(`  ${name}: ${t.factLines} fact lines, ${t.uncited} uncited, ${t.unknownCites} unknown citations, quotes ${t.quotesOnPage}/${t.quotes}, overstated ${t.overstated}`);
    } catch (err) {
      log(`  ! ${name}: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  return summariseKundli(trials);
}

/** The reader score as stored on prompt_version.eval_score (without the per-case detail). */
export const storedReaderScore = (s: EvalScore) => ({
  precision: s.precision,
  recall: s.recall,
  quotesFound: s.quotesFound,
  overstated: s.overstated,
  inventedDates: s.inventedDates,
  rejectedProposed: s.rejectedProposed,
  cases: s.cases,
  scorer: s.scorer,
  goldVersion: s.goldVersion ?? 1,
});

const storedReader = z.object({
  precision: z.number(),
  recall: z.number(),
  quotesFound: z.number().catch(1),
  overstated: z.number().catch(0),
  inventedDates: z.number().catch(0),
  rejectedProposed: z.number().catch(0),
  cases: z.number().catch(0),
  // A score stored before 19 Nov 2026 has no scorer or test-set version: version 1 of both.
  scorer: z.union([z.literal(1), z.literal(2), z.literal(3)]).catch(1),
  goldVersion: z.number().catch(1),
});

/** A stored reader score, parsed (null when it is not one). */
export const parseStoredReaderScore = (stored: unknown) => {
  const s = storedReader.safeParse(stored);
  return s.success ? s.data : null;
};

/** The gate against a stored score (drift check and the script's --gate). Scores from another scorer or test set never compare. */
export function readerGate(candidate: EvalScore, stored: unknown): { ok: boolean; why: string[] } {
  const live = parseStoredReaderScore(stored);
  return passesGate(candidate, live ? { ...live, byCase: [] } : null);
}

export async function loadPromptVersion(db: Db, step: AiStep, id: string | null) {
  const q = db.from("prompt_version").select("id, label, body, model, eval_score, status").eq("step", step);
  const { data, error } = id ? await q.eq("id", id) : await q.eq("status", "live");
  if (error) throw new Error(error.message);
  return data?.[0] ?? null;
}
