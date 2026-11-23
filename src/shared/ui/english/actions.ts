"use server";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { createHash } from "node:crypto";
import { normalizeForKey } from "@/shared/text-key";

/**
 * Owner decision 29 (23 Nov 2026): the browser translates (Chrome's built-in Translator) and saves the English here,
 * so every screen and every person sees it next time. A reading aid, never proof: the original words stay the
 * evidence and are never changed. Same RPCs as before (`save_text_translations`, `save_page_translation`), with
 * the signed-in person's client (permission `evidence.write`).
 */
const BROWSER_TRANSLATOR_MODEL = "chrome-translator";

/** The cache key: the same as extraction's `textHash` (sha256 of the normalised text). */
const textHash = (text: string) => createHash("sha256").update(normalizeForKey(text)).digest("hex");

const rowsSchema = z.object({
  rows: z
    .array(z.object({ original: z.string().min(1).max(20_000), english: z.string().max(40_000).nullable(), isEnglish: z.boolean() }))
    .min(1)
    .max(200),
});

export async function saveBrowserTranslationsAction(input: unknown): Promise<{ ok: boolean; saved: number }> {
  try {
    await requireUser();
    const parsed = rowsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, saved: 0 };
    const seen = new Set<string>();
    const rows = [];
    for (const r of parsed.data.rows) {
      const original = normalizeForKey(r.original);
      const english = r.english?.trim() || null;
      const isEnglish = r.isEnglish || !english || english === original;
      const hash = textHash(original);
      if (!original || seen.has(hash)) continue;
      seen.add(hash);
      rows.push({ hash, original, english: isEnglish ? null : english, is_english: isEnglish });
    }
    if (rows.length === 0) return { ok: true, saved: 0 };
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("save_text_translations", { p_rows: rows, p_model: BROWSER_TRANSLATOR_MODEL });
    if (error) return { ok: false, saved: 0 };
    return { ok: true, saved: data ?? 0 };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, saved: 0 };
  }
}

const pageSchema = z.object({ itemId: z.uuid(), text: z.string().trim().min(1).max(200_000) });

/** A whole saved page in English, translated in the browser the first time someone opens it. */
export async function saveBrowserPageTranslationAction(input: unknown): Promise<{ ok: boolean }> {
  try {
    await requireUser();
    const parsed = pageSchema.safeParse(input);
    if (!parsed.success) return { ok: false };
    const supabase = await createClient();
    const { error } = await supabase.rpc("save_page_translation", { p_source_item_id: parsed.data.itemId, p_text: parsed.data.text, p_model: BROWSER_TRANSLATOR_MODEL });
    return { ok: !error };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false };
  }
}
