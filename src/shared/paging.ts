/**
 * NFR-12 paging. PostgREST returns at most `max_rows` (1000, supabase/config.toml)
 * per request, whatever `.limit()` asks for: a `.limit(5000)` silently stops at
 * 1000. `selectAll` reads a query page by page with `.range()` until a short
 * page, up to `cap` rows, and fails loudly past the cap instead of cutting.
 *
 * Remediation plan Phase 6 (19 Nov 2026): this is the one paging helper.
 * - The query must be ordered, last by a unique key (`.order("id")`): pages of an unordered or tied order can skip or
 *   repeat rows. `selectAll` refuses a query builder with no `order` (checked on the first page); the lint rule
 *   `secura/select-all-ordered` checks the last column is a key.
 * - Long id lists go through `selectIn` (chunks of `IN_CHUNK` ids, each paged), never one `.in(column, ids)`: a long
 *   list overflows the request URL. The lint rule `secura/in-list-chunked` flags `.in()` with a run-time list.
 */
export const MAX_ROWS = 1000;
/** Ids per `.in()` request: 150 uuids ≈ 5.6 KB of URL, under PostgREST's and proxies' limits. */
export const IN_CHUNK = 150;

type PageResult<T> = { data: T[] | null; error: { message: string } | null };
type Page<T> = PromiseLike<PageResult<T>>;

/** The PostgREST URL a supabase-js query builder will call (a protected field at run time), when there is one. */
function builderUrl(q: unknown): URL | null {
  if (!q || typeof q !== "object" || !("url" in q)) return null;
  const url = (q as { url: unknown }).url;
  return url instanceof URL ? url : null;
}

/**
 * Page speed (S-local-95, 19 Nov 2026): the first page is read alone (most reads fit in it: one request), then the
 * next pages `parallel` at a time (default 4) instead of one after another. Every request costs ~200 ms, so a
 * 3,200-row read takes 2 round trips instead of 4. Pages are appended in order and the rules per page are unchanged:
 * a short page ends the read (later pages of its wave are past the end and dropped), the cap still fails loudly.
 */
export async function selectAll<T>(
  page: (from: number, to: number) => Page<T>,
  opts: { cap?: number; what?: string; parallel?: number; large?: boolean } = {},
): Promise<T[]> {
  const cap = opts.cap ?? 20_000;
  const parallel = Math.max(1, opts.parallel ?? 4);
  const out: T[] = [];
  const first = page(0, MAX_ROWS - 1);
  const url = builderUrl(first);
  if (url && !url.searchParams.get("order")) throw new Error(`selectAll ${opts.what ?? "query"}: order the query by a unique key (.order("id")), or pages can skip or repeat rows.`);
  // `large`: a read known to span several pages (e.g. the Signals window) starts with a whole wave, saving the trip
  // that page 0 alone would cost. Pages past the end come back empty and are dropped.
  const firstWave = opts.large ? parallel : 1;
  let wave: Array<Page<T>> = [first, ...Array.from({ length: firstWave - 1 }, (_, i) => page((i + 1) * MAX_ROWS, (i + 2) * MAX_ROWS - 1))];
  for (let next = firstWave; ; ) {
    for (const { data, error } of await Promise.all(wave)) {
      if (error) throw new Error(`Could not load ${opts.what ?? "the rows"}: ${error.message}`);
      const rows = data ?? [];
      out.push(...rows);
      if (rows.length < MAX_ROWS) return out;
      if (out.length >= cap) throw new Error(`More than ${cap} ${opts.what ?? "rows"}: narrow the query.`);
    }
    wave = Array.from({ length: parallel }, (_, i) => page((next + i) * MAX_ROWS, (next + i + 1) * MAX_ROWS - 1));
    next += parallel;
  }
}

/** Splits a list into chunks of `size` (distinct values, in order). */
export function chunks<T>(values: readonly T[], size: number = IN_CHUNK): T[][] {
  const list = [...new Set(values)];
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += Math.max(1, size)) out.push(list.slice(i, i + Math.max(1, size)));
  return out;
}

/**
 * Every row for a long id list: one paged `selectAll` per chunk of ids, chunks read `parallel` at a time (default 4).
 *   selectIn(ids, (chunk, from, to) => db.from("claim").select("id, x").in("subject_account_id", chunk).order("id").range(from, to))
 */
export async function selectIn<T, V = string>(
  values: readonly V[],
  page: (chunk: V[], from: number, to: number) => Page<T>,
  opts: { cap?: number; what?: string; size?: number; parallel?: number } = {},
): Promise<T[]> {
  const parts = chunks(values, opts.size ?? IN_CHUNK);
  const out: T[] = [];
  const parallel = Math.max(1, opts.parallel ?? 4);
  for (let i = 0; i < parts.length; i += parallel) {
    // The order is the caller's `page` (checked by the lint rule at the selectIn call and by selectAll at run time).
    // eslint-disable-next-line secura/select-all-ordered -- forwards the caller's ordered query
    const got = await Promise.all(parts.slice(i, i + parallel).map((part) => selectAll((from, to) => page(part, from, to), { cap: opts.cap, what: opts.what })));
    for (const rows of got) out.push(...rows);
    if (opts.cap && out.length > opts.cap) throw new Error(`More than ${opts.cap} ${opts.what ?? "rows"}: narrow the query.`);
  }
  return out;
}

/**
 * The same for reads that are not paged by range (an RPC taking an id array, a read that returns one row per id):
 * `read` runs once per chunk and its rows are joined. `read` must throw on its own error.
 */
export async function inChunks<T, V = string>(values: readonly V[], read: (chunk: V[]) => Promise<T[]>, opts: { size?: number; parallel?: number } = {}): Promise<T[]> {
  const parts = chunks(values, opts.size ?? IN_CHUNK);
  const out: T[] = [];
  const parallel = Math.max(1, opts.parallel ?? 4);
  for (let i = 0; i < parts.length; i += parallel) for (const rows of await Promise.all(parts.slice(i, i + parallel).map(read))) out.push(...rows);
  return out;
}

/** A screen list's page (≤ MAX_ROWS) from a 1-based page number and a size. */
export function pageRange(page: number, size: number): { from: number; to: number } {
  const s = Math.min(Math.max(1, Math.floor(size)), MAX_ROWS);
  const p = Math.max(1, Math.floor(page) || 1);
  return { from: (p - 1) * s, to: p * s - 1 };
}
