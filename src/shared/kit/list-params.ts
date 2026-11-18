/**
 * URL list state for V7 list pages (all filters live in the URL). Parses the
 * page's `searchParams` and builds hrefs that keep every other filter.
 */
export const PAGE_SIZE = 50;

export type ListParams = {
  /** First value of a param, trimmed; "" when absent. */
  get: (name: string) => string;
  page: number;
  pageSize: number;
  offset: number;
  /** href for this path with `changes` applied (null/"" deletes); drops `page` unless set. */
  href: (changes: Record<string, string | number | null | undefined>) => string;
  /** The current query string as a record (for forms and exports). */
  all: Record<string, string>;
};

export function listParams(
  path: string,
  searchParams: Record<string, string | string[] | undefined>,
  pageSize = PAGE_SIZE,
): ListParams {
  const all: Record<string, string> = {};
  for (const [k, v] of Object.entries(searchParams)) {
    const first = Array.isArray(v) ? v[0] : v;
    if (first !== undefined && first !== "") all[k] = first.trim();
  }
  const page = Math.max(1, Number.parseInt(all.page ?? "1", 10) || 1);
  return {
    get: (name) => all[name] ?? "",
    page,
    pageSize,
    offset: (page - 1) * pageSize,
    all,
    href: (changes) => {
      const next = new URLSearchParams(all);
      if (!("page" in changes)) next.delete("page");
      for (const [k, v] of Object.entries(changes)) {
        if (v === null || v === undefined || v === "") next.delete(k);
        else next.set(k, String(v));
      }
      if (next.get("page") === "1") next.delete("page");
      const qs = next.toString();
      return qs ? `${path}?${qs}` : path;
    },
  };
}
