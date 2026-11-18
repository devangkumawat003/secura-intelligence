import { DOCK_PRODUCT_WORDS } from "@/shared/dock-models";
import { DOCK_ONLY_AIRCRAFT, NATIVE_KEYWORDS, VENDOR_WORDS, keywordsFor, type LanguageKeywords } from "./keywords";
import type { WordSort } from "./vocab";

/**
 * The word sort (design › Precise rules 2): pure, deterministic, decides only the default view and whether the
 * pre-read check lets the page reader spend a read on the page (extraction/rules/pre-read.ts).
 *
 *   relevant = a drone word AND (a dock word or a vendor word); or a dock product named by itself ("DJI Dock 2",
 *              "Matrice 3TD", "Skydio Dock"); or a drone tender code (CPV 35613xxx, unmanned aerial vehicles)
 *   maybe    = a drone word only
 *   noise    = none of these. Noise is kept and hidden, never deleted.
 *
 * Word sort v2 (remediation plan Phase 4 item 3, 19 Nov 2026): the words are the PAGE's language, not the feed's
 * (a Google News search in Dutch finds French and English pages; a TED feed has no language at all). A page whose
 * language we have no list for is sorted with every language's words. English is always included, since many native
 * pages quote English product names. A generic dock word alone ("dock", "nest", "docking station", "first responder")
 * still needs a drone word: on its own it means harbours, laptops and paramedics.
 */
export type WordSortResult = { sort: WordSort; droneHits: string[]; dockHits: string[]; vendorHits: string[]; productHits: string[]; cpvHit: string | null };

/** The rule version these results follow (recorded with a re-sort, S-local-73). */
export const WORD_SORT_VERSION = 2;

const fold = (s: string) => s.normalize("NFKC").toLowerCase();

function hits(text: string, words: readonly string[]): string[] {
  const t = fold(text);
  return words.filter((w) => {
    const f = fold(w);
    if (!f) return false;
    // Whole-word for short tokens (avoid "uav" inside "guava"); substring for longer phrases.
    if (f.length <= 4) return new RegExp(`(^|[^\\p{L}\\p{N}])${escape(f)}([^\\p{L}\\p{N}]|$)`, "u").test(t);
    return t.includes(f);
  });
}
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Language codes the pages carry that our lists name differently (Bokmål / Nynorsk = Norwegian). */
const LANGUAGE_ALIAS: Record<string, string> = { nb: "no", nn: "no", bs: "hr", cnr: "hr", sh: "sr" };

/** "pl-PL" → "pl", "nb-NO" → "no"; null when we hold no list for it. */
export function sortLanguage(language: string | null | undefined): string | null {
  const l = (language ?? "").trim().toLowerCase().split(/[-_]/)[0] ?? "";
  if (!l) return null;
  const key = LANGUAGE_ALIAS[l] ?? l;
  return NATIVE_KEYWORDS[key] ? key : null;
}

/**
 * Dock products that say "dock" by themselves (dock-models.ts, provesDock, plus the dock-only DJI aircraft). Left out:
 * the bare "dock 2" / "dock 3" / "dock 4" (a harbour's Dock 3) and spellings of four letters or fewer ("m3d" is also a
 * 3D printer), which still count next to a drone word through the vendor list.
 */
export const DOCK_PRODUCT_ALONE: readonly string[] = [...new Set([...DOCK_PRODUCT_WORDS, ...DOCK_ONLY_AIRCRAFT].map((w) => w.toLowerCase()))].filter(
  (w) => w.length > 4 && !/^dock \d$/.test(w),
);

/** CPV 35613000 "Unmanned aerial vehicles" and its children (35613100 …): a drone tender whatever its words. */
export const DRONE_CPV_PREFIX = "35613";
export const isDroneCpv = (code: string) => code.replace(/\D/g, "").startsWith(DRONE_CPV_PREFIX);

export function wordSort(
  text: string,
  language: string | readonly (string | null | undefined)[] | null | undefined,
  override?: Partial<Record<string, Partial<LanguageKeywords>>> | null,
  opts: { cpvCodes?: readonly string[] | null } = {},
): WordSortResult {
  const asked = typeof language === "string" || language == null ? [language] : [...language];
  const known = asked.map(sortLanguage).filter((l): l is string => l !== null);
  // No list for the page's language (or no language at all): every language's words.
  const langs = known.length ? [...new Set([...known, "en"])] : Object.keys(NATIVE_KEYWORDS);
  const lists = langs.map((l) => keywordsFor(l, override));
  const drone = [...new Set(lists.flatMap((k) => k.drone))];
  const dock = [...new Set(lists.flatMap((k) => k.dock))];
  const sample = text.slice(0, 20_000);
  const droneHits = hits(sample, drone);
  const dockHits = hits(sample, dock);
  const vendorHits = hits(sample, VENDOR_WORDS);
  const productHits = hits(sample, DOCK_PRODUCT_ALONE);
  const cpvHit = (opts.cpvCodes ?? []).find(isDroneCpv) ?? null;
  const sort: WordSort =
    cpvHit || productHits.length > 0 || (droneHits.length > 0 && (dockHits.length > 0 || vendorHits.length > 0)) ? "relevant" : droneHits.length > 0 ? "maybe" : "noise";
  return { sort, droneHits, dockHits, vendorHits, productHits, cpvHit };
}
