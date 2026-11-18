/**
 * URL-driven column sorting for kit tables (owner, 18 Nov 2026: "add sorting buttons to table columns").
 * `?sort=<column key>&dir=asc|desc`; the page sorts its rows and passes `TableSort` to `DataTable`.
 */
import type { ListParams } from "./list-params";

export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir };

/** What DataTable needs to draw sortable headers. */
export type TableSort = SortState & {
  /** href that sorts by `key` in `dir`, keeping every other filter (page resets to 1). */
  href: (key: string, dir: SortDir) => string;
};

/** Reads `?sort=` / `?dir=`; an unknown column falls back to `fallback`. */
export function parseSort(lp: ListParams, allowed: readonly string[], fallback: SortState): SortState {
  const key = lp.get("sort");
  if (!allowed.includes(key)) return fallback;
  const dir = lp.get("dir");
  return { key, dir: dir === "asc" || dir === "desc" ? dir : fallback.dir };
}

/** The `TableSort` for a list page: hrefs keep every filter and go back to page 1. */
export function tableSort(lp: ListParams, state: SortState): TableSort {
  return { ...state, href: (key, dir) => lp.href({ sort: key, dir }) };
}

type Sortable = string | number | null | undefined;

/**
 * Sorts a copy of `rows` by `value(row)`. Empty values (null, undefined, "") always go last, whatever the
 * direction, so "Not found yet" rows never crowd the top. Text compares with the locale, ignoring case and accents.
 */
export function sortRows<T>(rows: readonly T[], value: (row: T) => Sortable, dir: SortDir): T[] {
  const sign = dir === "asc" ? 1 : -1;
  const empty = (v: Sortable) => v === null || v === undefined || v === "";
  return [...rows].sort((a, b) => {
    const x = value(a);
    const y = value(b);
    if (empty(x) || empty(y)) return empty(x) === empty(y) ? 0 : empty(x) ? 1 : -1;
    if (typeof x === "number" && typeof y === "number") return (x - y) * sign;
    return String(x).localeCompare(String(y), "en", { sensitivity: "base", numeric: true }) * sign;
  });
}
