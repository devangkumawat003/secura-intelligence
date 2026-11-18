import "server-only";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { passesGate, scoreCase, summarise, type EvalScore, type ScoredRow } from "../evals/score";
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

export const goldCaseSchema = z.object({
  id: z.string(),
  url: z.url(),
  page: z.string(),
  agency: z.object({ name: z.string(), country: z.string() }),
  people: z.array(z.string()),
  expected: z.array(
    z.object({ question: z.enum(ANSWER_QUESTIONS), field: z.string(), value: z.union([z.string(), z.number()]), words: z.string(), person: z.string().nullable().optional() }),
  ),
  audited: z.string().optional(),
});
export type GoldCase = z.infer<typeof goldCaseSchema>;
export const goldSchema = z.object({ version: z.number(), note: z.string().optional(), cases: z.array(goldCaseSchema) });
export type Gold = z.infer<typeof goldSchema>;

export function loadGold(): Gold {
  return goldSchema.parse(JSON.parse(fs.readFileSync(path.join(GOLD_DIR, "cases.json"), "utf8")));
}

export function goldPageText(c: GoldCase): string {
  return fs.readFileSync(path.join(GOLD_DIR, c.page), "utf8");
}

type Log = (line: string) => void;

export async function evalReader(config: AiProviderConfig, model: string, body: string, log: Log = () => {}): Promise<EvalScore> {
  const gold = loadGold();
  const scores = [];
  for (const c of gold.cases) {
    const text = goldPageText(c);
    // Exactly what production sends from reader v3 on: the page only (owner, 4 Nov 2026). Before, the eval named the
    // gold agency, which production never did, so scores read better than real use.
    const user = readerUserMessage({ url: c.url, title: null, text });
    let proposed: ScoredRow[] = [];
    const statuses: string[] = [];
    try {
      const out = await chatJson(config, { model, system: body, user, schemaName: "reader_output", schema: READER_JSON_SCHEMA, maxTokens: 6000 }, (raw) => readerOutputSchema.parse(raw));
      for (const agency of out.json.agencies) {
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
      log(`  ! ${c.id}: ${err instanceof Error ? err.message : String(err)}`);
      proposed = [];
    }
    const s = scoreCase(c.id, c.expected.map((e) => ({ ...e, person: e.person ?? null })), proposed, text);
    scores.push(s);
    log(`  ${c.id}: expected ${s.expected}, proposed ${s.proposed}, matched ${s.matched}, quotes ${s.quotesFound}/${s.proposed}, overstated ${s.overstated}, invented dates ${s.inventedDates}`);
    for (const m of s.missed) log(`     missed  ${m.question}.${m.field}=${String(m.value)}`);
    for (const e of s.extra) log(`     extra   ${e.question}.${e.field}=${String(e.value)}`);
    for (const st of statuses) log(`     status  ${st}`);
  }
  return summarise(scores);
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
export const storedReaderScore = (s: EvalScore) => ({ precision: s.precision, recall: s.recall, quotesFound: s.quotesFound, overstated: s.overstated, inventedDates: s.inventedDates, cases: s.cases });

const storedReader = z.object({ precision: z.number(), recall: z.number(), quotesFound: z.number().catch(1), overstated: z.number().catch(0), inventedDates: z.number().catch(0), cases: z.number().catch(0) });

/** The gate against a stored score (drift check and the script's --gate). */
export function readerGate(candidate: EvalScore, stored: unknown): { ok: boolean; why: string[] } {
  const live = storedReader.safeParse(stored);
  return passesGate(candidate, live.success ? { ...live.data, byCase: [] } : null);
}

export async function loadPromptVersion(db: Db, step: AiStep, id: string | null) {
  const q = db.from("prompt_version").select("id, label, body, model, eval_score, status").eq("step", step);
  const { data, error } = id ? await q.eq("id", id) : await q.eq("status", "live");
  if (error) throw new Error(error.message);
  return data?.[0] ?? null;
}
