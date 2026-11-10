/**
 * NFR-12 paging. PostgREST returns at most `max_rows` (1000, supabase/config.toml)
 * per request, whatever `.limit()` asks for: a `.limit(5000)` silently stops at
 * 1000. `selectAll` reads a query page by page with `.range()` until a short
 * page, up to `cap` rows, and fails loudly past the cap instead of cutting.
 */
export const MAX_ROWS = 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

export async function selectAll<T>(page: (from: number, to: number) => Page<T>, opts: { cap?: number; what?: string } = {}): Promise<T[]> {
  const cap = opts.cap ?? 20_000;
  const out: T[] = [];
  for (let from = 0; ; from += MAX_ROWS) {
    const { data, error } = await page(from, from + MAX_ROWS - 1);
    if (error) throw new Error(`Could not load ${opts.what ?? "the rows"}: ${error.message}`);
    const rows = data ?? [];
    out.push(...rows);
    if (rows.length < MAX_ROWS) return out;
    if (out.length >= cap) throw new Error(`More than ${cap} ${opts.what ?? "rows"}: narrow the query.`);
  }
}

/** A screen list's page (≤ MAX_ROWS) from a 1-based page number and a size. */
export function pageRange(page: number, size: number): { from: number; to: number } {
  const s = Math.min(Math.max(1, Math.floor(size)), MAX_ROWS);
  const p = Math.max(1, Math.floor(page) || 1);
  return { from: (p - 1) * s, to: p * s - 1 };
}
