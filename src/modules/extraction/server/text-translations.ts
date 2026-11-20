import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { inChunks } from "@/shared/paging";
import { beginJob, jobsStopping } from "@/shared/jobs";
import { createAdminClient } from "@/shared/supabase/admin";
import { createClient } from "@/shared/supabase/server";
import { normalizeForKey, worthTranslating } from "../rules/text-key";
import type { Db } from "./db";
import { livePrompt } from "./prompts";
import { chatJson, modelFor } from "./provider";
import { beginRun, finishRun } from "./runs";
import { plainTranslateError, translateReady } from "./translate";

/**
 * S-local-70 (owner-approved 18 Nov 2026): English for every text that is not English. A shared cache keyed by
 * the original text (`text_translation`); the original stays the proof, the English is a reading aid.
 * - `getEnglish(texts)`: the English for each text that has one (screens show it first, the original under it).
 * - `runTextTranslateJob()`: the radar's `translating` lane. Contact titles first, then country facts, proofs and
 *   open suggestions that have no English, about 40 short texts per call; the model marks text already in English.
 */
export const TEXT_TRANSLATE_JOB = "text_translate";
const BATCH = 40;
const PER_RUN = 400;
const CHUNK_HASHES = 200;

export const textHash = (text: string) => createHash("sha256").update(normalizeForKey(text)).digest("hex");

/** English for each given text that has one (texts already English, or not yet translated, are left out). */
export async function getEnglish(texts: ReadonlyArray<string | null | undefined>, db?: Db): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const byHash = new Map<string, string[]>();
  for (const t of texts) {
    if (!t || !worthTranslating(t)) continue;
    const h = textHash(t);
    byHash.set(h, [...(byHash.get(h) ?? []), t]);
  }
  if (byHash.size === 0) return out;
  const client = db ?? (await createClient());
  const hashes = [...byHash.keys()];
  // S-local-95: four chunks at a time (was one after another). One row per hash, so a chunk stays under 1,000 rows.
  const rows = await inChunks(
    hashes,
    async (part) => {
      const { data, error } = await client.from("text_translation").select("text_hash, english, is_english").in("text_hash", part);
      if (error) throw new Error(`Could not load translations: ${error.message}`);
      return data ?? [];
    },
    { size: CHUNK_HASHES },
  );
  for (const r of rows) {
    if (r.is_english || !r.english) continue;
    for (const t of byHash.get(r.text_hash) ?? []) out.set(t, r.english);
  }
  return out;
}

/* ---------------- the job ---------------- */

const itemsSchema = z.object({ items: z.array(z.object({ i: z.number().int(), english: z.string(), is_english: z.boolean() })) });
const ITEMS_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["items"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["i", "english", "is_english"],
        properties: { i: { type: "integer" }, english: { type: "string" }, is_english: { type: "boolean" } },
      },
    },
  },
};
/** The batch format, added to the live `translate` prompt (one job: translation; the format is code, not a new prompt). */
const BATCH_FORMAT = `You get a JSON list of short texts (job titles, quotes, facts, snippets) from public-safety pages in many languages.
For each item return { "i": <its number>, "english": <the English>, "is_english": <true when the text is already English> }.
Translate faithfully: keep names, ranks, units, numbers, dates and quotation marks; never add or explain. When is_english is true, return the text unchanged as english.`;

/** Texts that still need English, in the owner's order: contact titles, country facts, proofs, open suggestions. */
async function candidates(db: Db): Promise<string[]> {
  const seen = new Set<string>();
  const out: string[] = [];
  const add = (t: string | null | undefined) => {
    if (!t || !worthTranslating(t)) return;
    const k = normalizeForKey(t);
    if (seen.has(k)) return;
    seen.add(k);
    out.push(t);
  };
  // At most 1,000 candidates per read (PostgREST's cap: the `.limit(5000)` / `(3000)` / `(8000)` before returned 1,000
  // anyway); a run translates at most 400 texts, and the next run reads the next candidates.
  const reads = await Promise.all([
    db.from("employment").select("title").not("title", "is", null).is("end_date", null).order("id").limit(1000),
    db.from("country_fact").select("quote").neq("status", "rejected").order("id").limit(1000),
    db.from("claim_evidence").select("quote").is("quote_translation", null).order("id").limit(1000),
    db.from("research_answer").select("words").eq("status", "proposed").is("words_en", null).order("id").limit(1000),
  ]);
  for (const r of reads) if (r.error) throw new Error(`text candidates: ${r.error.message}`);
  for (const r of reads[0].data ?? []) add(r.title);
  for (const r of reads[1].data ?? []) add(r.quote);
  for (const r of reads[2].data ?? []) add(r.quote);
  for (const r of reads[3].data ?? []) add(r.words);
  // Leave out what is already in the cache.
  const todo: string[] = [];
  for (let i = 0; i < out.length && todo.length < PER_RUN; i += CHUNK_HASHES) {
    const slice = out.slice(i, i + CHUNK_HASHES);
    const { data, error } = await db.from("text_translation").select("text_hash").in("text_hash", slice.map(textHash));
    if (error) throw new Error(`translation cache: ${error.message}`);
    const have = new Set((data ?? []).map((r) => r.text_hash));
    for (const t of slice) if (!have.has(textHash(t)) && todo.length < PER_RUN) todo.push(t);
  }
  return todo;
}

export type TextTranslateResult =
  | { outcome: "off" | "disabled" | "already_running"; message: string }
  | { outcome: "succeeded" | "failed"; message: string; saved: number; batches: number; costUsd: number };

export async function runTextTranslateJob(opts: { trigger: "job" | "ui"; maxTexts?: number } = { trigger: "job" }): Promise<TextTranslateResult> {
  const db = createAdminClient();
  const ready = await translateReady(db);
  if (!ready.ok) return { outcome: "off", message: ready.message };
  // Remediation plan Phase 6: beginJob (heartbeat, closed when the worker stops, S-local-83).
  const claim = await beginJob(db, TEXT_TRANSLATE_JOB);
  if (claim.outcome === "failed") return { outcome: "failed", message: claim.message.replace(`Could not start ${TEXT_TRANSLATE_JOB}: `, "Could not start: "), saved: 0, batches: 0, costUsd: 0 };
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "A translation run is already going." };
  if (claim.outcome !== "started") return { outcome: "disabled", message: "The translation job is switched off." };
  let saved = 0;
  let batches = 0;
  let costUsd = 0;
  try {
    const prompt = await livePrompt(db, "translate");
    const model = modelFor(ready.config, "reader", prompt.model);
    if (!model) throw new Error("AI is not set up for this step. An admin sets it in Settings \u203a AI features.");
    const texts = (await candidates(db)).slice(0, opts.maxTexts ?? PER_RUN);
    for (let i = 0; i < texts.length && !jobsStopping.aborted; i += BATCH) {
      const batch = texts.slice(i, i + BATCH);
      const runId = await beginRun(db, { step: "translate", promptVersionId: prompt.id, model, trigger: opts.trigger, goal: "text translations (S-local-70)" });
      try {
        const r = await chatJson(
          ready.config,
          {
            model,
            system: `${prompt.body}\n\n${BATCH_FORMAT}`,
            user: JSON.stringify(batch.map((text, n) => ({ i: n, text: normalizeForKey(text).slice(0, 1500) }))),
            schemaName: "translations",
            schema: ITEMS_JSON_SCHEMA,
            maxTokens: 6000,
            timeoutMs: 120_000,
          },
          (raw) => itemsSchema.parse(raw),
        );
        const rows = r.json.items
          .filter((it) => it.i >= 0 && it.i < batch.length)
          .map((it) => {
            const original = normalizeForKey(batch[it.i] ?? "");
            const english = it.english.trim();
            const isEnglish = it.is_english || english === original;
            return { hash: textHash(original), original, english: isEnglish ? null : english, is_english: isEnglish };
          })
          .filter((row) => row.original && (row.is_english || row.english));
        const save = await db.rpc("save_text_translations", { p_rows: rows, p_model: model, p_ai_run_id: runId });
        if (save.error) throw new Error(save.error.message);
        saved += save.data ?? 0;
        batches += 1;
        costUsd += r.costUsd;
        await finishRun(db, runId, { status: "succeeded", tokensIn: r.tokensIn, tokensOut: r.tokensOut, costUsd: r.costUsd });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        await finishRun(db, runId, { status: "failed", error: msg });
        throw new Error(plainTranslateError(msg));
      }
    }
    const message = texts.length === 0 ? "Nothing left to translate." : `Translated ${saved} texts in ${batches} batches (${costUsd.toFixed(2)} USD).`;
    await claim.finish("succeeded", { rowsIn: texts.length, rowsOut: saved });
    return { outcome: "succeeded", message, saved, batches, costUsd };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await claim.finish("failed", { rowsIn: 0, rowsOut: saved, note: message });
    return { outcome: "failed", message, saved, batches, costUsd };
  }
}
