import { VENDOR_WORDS, keywordsFor, type LanguageKeywords } from "./keywords";
import type { WordSort } from "./vocab";

/**
 * The word sort (design › Precise rules 2): pure, deterministic, decides only
 * the default view. `relevant` = drone words AND (dock words or a vendor
 * word); `maybe` = drone words only; `noise` = no drone word at all. Noise is
 * kept and hidden, never deleted. English lists are always included, since
 * many native pages quote English product names.
 */
export type WordSortResult = { sort: WordSort; droneHits: string[]; dockHits: string[]; vendorHits: string[] };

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

export function wordSort(text: string, language: string, override?: Partial<Record<string, Partial<LanguageKeywords>>> | null): WordSortResult {
  const native = keywordsFor(language, override);
  const en = keywordsFor("en", override);
  const drone = [...new Set([...native.drone, ...en.drone])];
  const dock = [...new Set([...native.dock, ...en.dock])];
  const sample = text.slice(0, 20_000);
  const droneHits = hits(sample, drone);
  const dockHits = hits(sample, dock);
  const vendorHits = hits(sample, VENDOR_WORDS);
  const sort: WordSort = droneHits.length === 0 ? "noise" : dockHits.length > 0 || vendorHits.length > 0 ? "relevant" : "maybe";
  return { sort, droneHits, dockHits, vendorHits };
}
