/**
 * Saved views (S-local-37): a named set of list filters. The filters are the
 * list page's URL params (without `page`), so a view is just a link.
 */
export const SAVED_VIEW_PAGES = ["accounts", "contacts", "leads", "signals", "events"] as const;
export type SavedViewPage = (typeof SAVED_VIEW_PAGES)[number];

export type SavedViewFilters = Record<string, string>;

export type SavedViewItem = {
  id: string;
  page: SavedViewPage;
  name: string;
  filters: SavedViewFilters;
  shared: boolean;
  mine: boolean;
  createdAt: string;
};

/** Keep only plain string params; drop paging and empty values. */
export function cleanFilters(raw: Record<string, unknown>): SavedViewFilters {
  const out: SavedViewFilters = {};
  for (const [k, v] of Object.entries(raw)) {
    const first = Array.isArray(v) ? v[0] : v;
    if (k === "page" || typeof first !== "string" || first.trim() === "") continue;
    out[k] = first.trim();
  }
  return out;
}

/** The list URL a view opens: `/accounts?country=NO&stage=deployed`. */
export function viewHref(basePath: string, filters: SavedViewFilters): string {
  const qs = new URLSearchParams(Object.entries(filters).sort(([a], [b]) => a.localeCompare(b))).toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
