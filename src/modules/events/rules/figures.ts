/**
 * S-local-90: an event size figure is kept only when its value is written, in digits, inside the words that state it.
 * "plus de 4.000 visiteurs" → 4000, "12 000 Besucher" → 12000, "4,000+ attendees" → 4000, "2.5k delegates" → 2500.
 * Numbers in words ("zwölftausend") are not read. A bare four-digit value from 1990 to 2035 is refused as a likely year.
 */
export const FIGURE_METRICS = ["attendees", "exhibitors", "speakers", "sessions", "countries", "floor_space"] as const;
export const FIGURE_BOUNDS = ["exact", "at_least", "about", "up_to"] as const;
export const FIGURE_BASES = ["reported", "expected", "typical"] as const;
export const FIGURE_UNITS = ["m2", "sq_ft"] as const;
export type FigureMetric = (typeof FIGURE_METRICS)[number];
export type FigureBound = (typeof FIGURE_BOUNDS)[number];
export type FigureBasis = (typeof FIGURE_BASES)[number];

const TOKEN = /\d+(?:[.,]\d+)?\s?[kK](?![\p{L}])|\d{1,3}(?:[.,   '’]\d{3})+(?!\d)|\d+/gu;

/** Every number written in digits in the text, as integers (thousands separators removed, "2.5k" → 2500). */
export function numbersIn(text: string): Array<{ value: number; raw: string }> {
  const out: Array<{ value: number; raw: string }> = [];
  for (const m of text.matchAll(TOKEN)) {
    const raw = m[0];
    if (/[kK]$/.test(raw)) {
      const n = Number(raw.replace(/\s?[kK]$/, "").replace(",", "."));
      if (Number.isFinite(n)) out.push({ value: Math.round(n * 1000), raw });
      continue;
    }
    const n = Number(raw.replace(/[.,   '’]/g, ""));
    if (Number.isFinite(n)) out.push({ value: n, raw });
  }
  return out;
}

export type FigureCheck = { ok: true } | { ok: false; reason: "not_in_words" | "looks_like_year" | "unit" };

export function checkFigure(f: { metric: FigureMetric; value: number; words: string; unit?: string | null }): FigureCheck {
  if ((f.metric === "floor_space") !== Boolean(f.unit)) return { ok: false, reason: "unit" };
  const hits = numbersIn(f.words).filter((n) => n.value === f.value);
  if (!hits.length) return { ok: false, reason: "not_in_words" };
  if (hits.every((h) => /^\d{4}$/.test(h.raw) && h.value >= 1990 && h.value <= 2035)) return { ok: false, reason: "looks_like_year" };
  return { ok: true };
}
