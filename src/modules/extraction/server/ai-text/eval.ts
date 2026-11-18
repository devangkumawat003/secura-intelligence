import "server-only";
import fs from "node:fs";
import path from "node:path";
import { citedFieldsJsonSchema, citedFieldsSchema, textFieldNames, validateText, type AiTextStep } from "../../rules/ai-text";
import { scoreTextCase, summariseText, textGoldSchema, type TextEvalScore } from "../../evals/text-score";
import { chatJson, type AiProviderConfig } from "../provider";

/**
 * The eval for one AI text step (V7-10): every gold case's saved input goes
 * to the model once (nothing is saved to the app), the answer is validated
 * exactly as in production, and scored (`evals/text-score.ts`). The cases'
 * recency rule uses the day the gold set was built, so a set stays stable.
 */
const EVALS_DIR = path.join(process.cwd(), "src", "modules", "extraction", "evals");

export function textGoldPath(step: AiTextStep): string {
  return path.join(EVALS_DIR, step, "cases.json");
}

export function loadTextGold(step: AiTextStep) {
  return textGoldSchema.parse(JSON.parse(fs.readFileSync(textGoldPath(step), "utf8")));
}

export async function evalText(config: AiProviderConfig, model: string, step: AiTextStep, body: string, log: (l: string) => void = () => {}): Promise<TextEvalScore> {
  const gold = loadTextGold(step);
  const now = new Date(gold.builtAt);
  const fields = textFieldNames(step);
  const parse = citedFieldsSchema(fields);
  const scores = [];
  for (const c of gold.cases) {
    // The gold message was built on its own day; the model sees that day as "today".
    try {
      const out = await chatJson(config, { model, system: body, user: c.user, schemaName: step, schema: citedFieldsJsonSchema(fields), maxTokens: 1500 }, (raw) => parse.parse(raw));
      const raw = out.json as Record<string, Array<{ text: string; cites: string[] }>>;
      const v = validateText(step, raw, c.inputs, now);
      const s = scoreTextCase(step, c.id, raw, v, c.inputs, now);
      scores.push(s);
      log(`  ${c.label}: raw ${s.raw}, kept ${s.kept}, invented refs ${s.rawInvented}`);
      for (const [name, f] of Object.entries(v.fields)) if (f.text) log(`     ${name}: ${f.text}`);
      for (const d of v.dropped) log(`     dropped (${d.reason}) ${d.field}: ${d.text}`);
    } catch (err) {
      log(`  ! ${c.label}: ${err instanceof Error ? err.message : String(err)}`);
      scores.push({ id: c.id, raw: 0, kept: 0, citationsValid: 0, uncited: 0, overLimit: 0, notRecent: 0, rawInvented: 0, hasFacts: c.inputs.some((f) => f.kind === "fact") });
    }
  }
  return summariseText(step, scores);
}
