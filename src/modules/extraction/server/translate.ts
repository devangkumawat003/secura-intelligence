import "server-only";
import type { Db } from "./db";

/**
 * A whole saved page in English, cached in `source_item_translation`. Owner decision 29 (23 Nov 2026): pages are
 * translated in the browser by Chrome's built-in Translator the first time someone opens them
 * (`@/shared/ui/english`), never by the AI model on the server, so this only reads the cache. The original text
 * stays the proof; the English is a reading aid.
 */
export type TranslateResult = { ok: true; chars: number; costUsd: number; cached: boolean } | { ok: false; message: string };

export async function translatePage(db: Db, itemId: string, _trigger: "ui" | "job"): Promise<TranslateResult> {
  void _trigger;
  const { data: have, error } = await db.from("source_item_translation").select("text").eq("source_item_id", itemId).maybeSingle();
  if (error) return { ok: false, message: `Could not load the translation: ${error.message}` };
  if (have?.text) return { ok: true, chars: have.text.length, costUsd: 0, cached: true };
  return { ok: false, message: "This page has no English yet. It is translated in Chrome the first time someone opens it in the app." };
}
