"use client";

import { saveBrowserTranslationsAction } from "./actions";

/**
 * Owner decision 29 (23 Nov 2026): every screen shows English, translated in the browser by Chrome's built-in
 * Translator and LanguageDetector (on-device Google Translate models; no key, no network call, no AI budget).
 * The database keeps the original words: they stay the proof. Each translation is saved to the shared English
 * cache (`text_translation`), so the next screen, the next person and the search index see it without translating.
 *
 * A language pack downloads once per laptop, and Chrome asks for one click for that first download
 * (`downloadLanguage`, called from a button). After that, translation runs by itself.
 */

type Availability = "unavailable" | "downloadable" | "downloading" | "available";
type ChromeTranslator = { translate(text: string): Promise<string> };
type ChromeDetector = { detect(text: string): Promise<Array<{ detectedLanguage: string; confidence: number }>> };
type TranslatorApi = {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<Availability>;
  create(o: { sourceLanguage: string; targetLanguage: string; monitor?: (m: EventTarget) => void }): Promise<ChromeTranslator>;
};
type DetectorApi = { availability(): Promise<Availability>; create(): Promise<ChromeDetector> };

const g = globalThis as unknown as { Translator?: TranslatorApi; LanguageDetector?: DetectorApi };

export type EnglishResult =
  | { status: "english" }
  | { status: "translated"; english: string; language: string }
  /** The language pack for `language` is not on this laptop yet: one click downloads it. */
  | { status: "needs_download"; language: string }
  /** This browser has no built-in translator (not Chrome desktop), or Chrome cannot translate this language. */
  | { status: "unsupported"; language: string | null };

/** True for English codes (en, en-GB, en-US …). */
export const isEnglishCode = (code: string | null | undefined) => !!code && /^en(\b|-|_)/i.test(code);

export const browserCanTranslate = () => typeof g.Translator !== "undefined" && typeof g.LanguageDetector !== "undefined";

/** The page's own words never change, so the same text always gives the same English: cache it for the tab. */
const results = new Map<string, Promise<EnglishResult>>();
const translators = new Map<string, Promise<ChromeTranslator | null>>();
let detector: Promise<ChromeDetector | null> | null = null;
const listeners = new Set<() => void>();

const key = (text: string) => text.normalize("NFKC").replace(/\s+/g, " ").trim();

function getDetector(): Promise<ChromeDetector | null> {
  if (!detector) {
    detector = (async () => {
      const api = g.LanguageDetector;
      if (!api) return null;
      try {
        const a = await api.availability();
        return a === "available" ? await api.create() : null;
      } catch {
        return null;
      }
    })();
  }
  return detector;
}

/** Chrome's detector says "no" for Norwegian; its translator knows Bokmål as "nb". */
const SOURCE_ALIASES: Record<string, string[]> = { no: ["nb", "no"], nb: ["nb", "no"], nn: ["nb", "no"], iw: ["he"], zh: ["zh", "zh-Hant"] };
const sourceCodes = (lang: string) => {
  const base = lang.toLowerCase().split(/[-_]/)[0] ?? lang;
  return [...new Set([...(SOURCE_ALIASES[base] ?? []), lang, base])];
};

async function availability(lang: string): Promise<{ code: string; state: Availability } | null> {
  const api = g.Translator;
  if (!api) return null;
  let best: { code: string; state: Availability } | null = null;
  for (const code of sourceCodes(lang)) {
    try {
      const state = await api.availability({ sourceLanguage: code, targetLanguage: "en" });
      if (state === "available") return { code, state };
      if (state !== "unavailable" && !best) best = { code, state };
    } catch {
      /* an unknown code: try the next */
    }
  }
  return best;
}

/** A ready translator for `lang`, or null when the pack still needs its one-time download (or Chrome lacks it). */
function readyTranslator(lang: string): Promise<ChromeTranslator | null> {
  const have = translators.get(lang);
  if (have) return have;
  const p = (async () => {
    const a = await availability(lang);
    if (!a || a.state !== "available" || !g.Translator) return null;
    try {
      return await g.Translator.create({ sourceLanguage: a.code, targetLanguage: "en" });
    } catch {
      return null;
    }
  })();
  translators.set(lang, p);
  // A miss is not kept: after a download the same language must be tried again.
  void p.then((t) => {
    if (!t) translators.delete(lang);
  });
  return p;
}

async function detect(text: string, hint?: string | null): Promise<string | null> {
  if (hint && !/^(und|x-|mul)/i.test(hint) && text.length < 40) return hint;
  const d = await getDetector();
  if (!d) return hint ?? null;
  try {
    const [top] = await d.detect(text.slice(0, 2000));
    if (!top || top.detectedLanguage === "und") return hint ?? null;
    // Short texts (titles) are hard to detect: trust the page's own language tag over a weak guess.
    if (top.confidence < 0.5 && hint) return hint;
    return top.detectedLanguage;
  } catch {
    return hint ?? null;
  }
}

/** Long texts are translated paragraph by paragraph (Chrome's on-device model works best on short inputs). */
async function translateLong(t: ChromeTranslator, text: string): Promise<string> {
  const paras = text.split(/\n{2,}/);
  const out: string[] = [];
  for (const p of paras) out.push(p.trim() ? await t.translate(p) : p);
  return out.join("\n\n");
}

/**
 * English for one text. `languageHint` is the page's language tag when known (helps short titles).
 * `save: false` for page text (saved through its own action, not the short-text cache).
 */
export function toEnglish(text: string, opts: { languageHint?: string | null; save?: boolean } = {}): Promise<EnglishResult> {
  const k = key(text);
  const cached = results.get(k);
  if (cached) return cached;
  const p = (async (): Promise<EnglishResult> => {
    if (!browserCanTranslate()) return { status: "unsupported", language: null };
    if ((k.match(/\p{L}/gu) ?? []).length < 2) return { status: "english" };
    const lang = await detect(k, opts.languageHint);
    if (!lang) return { status: "unsupported", language: null };
    if (isEnglishCode(lang)) {
      if (opts.save !== false) queueSave({ original: k, english: null, isEnglish: true });
      return { status: "english" };
    }
    const t = await readyTranslator(lang);
    if (!t) {
      const a = await availability(lang);
      return a && a.state !== "unavailable" ? { status: "needs_download", language: lang } : { status: "unsupported", language: lang };
    }
    try {
      const english = (text.length > 1500 ? await translateLong(t, text) : await t.translate(k)).trim();
      const same = key(english) === k;
      if (opts.save !== false) queueSave({ original: k, english: same ? null : english, isEnglish: same });
      return same ? { status: "english" } : { status: "translated", english, language: lang };
    } catch {
      return { status: "unsupported", language: lang };
    }
  })();
  results.set(k, p);
  // Not kept when the pack is missing, so the text is tried again after the download.
  void p.then((r) => {
    if (r.status !== "needs_download") return;
    results.delete(k);
    if (!needed.has(r.language)) {
      needed.add(r.language);
      neededListeners.forEach((l) => l());
    }
  });
  return p;
}

/** Languages seen on screen whose pack is not downloaded yet (the app bar offers one click for all of them). */
const needed = new Set<string>();
const neededListeners = new Set<() => void>();
let neededSnapshot: string[] = [];
neededListeners.add(() => {
  neededSnapshot = [...needed];
});
const NO_LANGUAGES: string[] = [];
/** A stable list for `useSyncExternalStore` (a new array only when the set changes). */
export const languagesNeeded = () => neededSnapshot;
export const languagesNeededOnServer = () => NO_LANGUAGES;
export function onLanguagesNeeded(listener: () => void): () => void {
  neededListeners.add(listener);
  return () => neededListeners.delete(listener);
}

/**
 * The one-time download of a language pack. Must run inside a click (Chrome needs a user gesture). Downloads every
 * language in `languages` at once, then tells every waiting text on the screen to try again.
 */
export async function downloadLanguages(languages: string[]): Promise<{ ok: boolean; message?: string }> {
  const api = g.Translator;
  if (!api) return { ok: false, message: "This browser has no built-in translator. Open the app in Chrome." };
  const wanted = [...new Set(languages)];
  // Start every create() inside the click before awaiting anything else (the gesture must still be active).
  const jobs = wanted.map(async (lang) => {
    for (const code of sourceCodes(lang)) {
      try {
        await api.create({ sourceLanguage: code, targetLanguage: "en" });
        return true;
      } catch {
        /* next code */
      }
    }
    return false;
  });
  const done = await Promise.all(jobs);
  wanted.forEach((lang, i) => {
    translators.delete(lang);
    if (done[i]) needed.delete(lang);
  });
  neededListeners.forEach((l) => l());
  results.forEach((r, k) => void r.then((x) => x.status === "needs_download" && results.delete(k)));
  listeners.forEach((l) => l());
  return done.every(Boolean) ? { ok: true } : { ok: false, message: "Chrome could not download every language. Try again." };
}

/** Screens re-try their texts after a download. */
export function onLanguagesChanged(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* ---------------- saving to the shared English cache ---------------- */

type Row = { original: string; english: string | null; isEnglish: boolean };
const pending: Row[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;

function queueSave(row: Row) {
  pending.push(row);
  if (timer) return;
  timer = setTimeout(flush, 1500);
}

async function flush() {
  timer = null;
  const rows = pending.splice(0, 200);
  if (rows.length === 0) return;
  try {
    await saveBrowserTranslationsAction({ rows });
  } catch {
    /* a reading aid: a failed save only means the next screen translates again */
  }
  if (pending.length > 0) timer = setTimeout(flush, 1500);
}
