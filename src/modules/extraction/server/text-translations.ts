import "server-only";
import { createHash } from "node:crypto";
import { inChunks } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { normalizeForKey, worthTranslating } from "../rules/text-key";
import type { Db } from "./db";

/**
 * S-local-70 (owner-approved 18 Nov 2026): English for every text that is not English. A shared cache keyed by
 * the original text (`text_translation`); the original stays the proof, the English is a reading aid.
 * - `getEnglish(texts)`: the English for each text that has one (screens show it first, the original under it).
 * Owner decision 29 (23 Nov 2026): the cache is filled by the browser (Chrome's built-in Translator,
 * `@/shared/ui/english`, model `chrome-translator`), not by the AI model; the hourly AI job is retired.
 */
export const TEXT_TRANSLATE_JOB = "text_translate";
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

/* ---------------- the retired job ---------------- */

export type TextTranslateResult =
  | { outcome: "off" | "disabled" | "already_running"; message: string }
  | { outcome: "succeeded" | "failed"; message: string; saved: number; batches: number; costUsd: number };

/** Retired by owner decision 29: translation runs in the browser now. Kept so old callers get a plain answer. */
export async function runTextTranslateJob(_opts: { trigger: "job" | "ui"; maxTexts?: number } = { trigger: "job" }): Promise<TextTranslateResult> {
  void _opts;
  return { outcome: "off", message: "Translation runs in Chrome when a screen is opened (owner decision 29); the AI translation job is retired." };
}
