/**
 * The Accounts table's columns (S-local-18): which exist, which sort on the
 * server, their default and minimum widths, which show by default, and the
 * person's saved choice (widths and hidden columns, per browser). Pure.
 */
import type { AccountSort } from "../server/types";

export const COLUMN_KEYS = ["account", "type", "country", "stage", "dockVendor", "tier", "pending", "facts", "lastFact", "added", "wayIn", "crm", "owner"] as const;
export type ColumnKey = (typeof COLUMN_KEYS)[number];

export type ColumnDef = { key: ColumnKey; label: string; sort: AccountSort | null; width: number; min: number; shown: boolean; help?: string };

export const COLUMNS: readonly ColumnDef[] = [
  { key: "account", label: "Account", sort: "name", width: 280, min: 200, shown: true },
  { key: "type", label: "Type", sort: "type", width: 170, min: 100, shown: true },
  { key: "country", label: "Country", sort: "country", width: 130, min: 90, shown: true },
  { key: "stage", label: "Stage", sort: null, width: 150, min: 100, shown: true },
  { key: "dockVendor", label: "Dock vendor", sort: null, width: 170, min: 110, shown: true, help: "Who makes the agency's docks, from accepted facts. Unknown: the page proves a dock but not its vendor." },
  { key: "tier", label: "Tier", sort: "tier", width: 150, min: 100, shown: true },
  { key: "pending", label: "Pending", sort: "pending", width: 110, min: 80, shown: true, help: "AI suggestions waiting for review" },
  { key: "facts", label: "Facts", sort: "facts", width: 90, min: 70, shown: true, help: "Accepted facts" },
  { key: "lastFact", label: "Last fact", sort: "last_claim", width: 130, min: 100, shown: true },
  { key: "added", label: "Added", sort: "added", width: 130, min: 100, shown: true },
  { key: "wayIn", label: "Warm introduction", sort: null, width: 140, min: 90, shown: false },
  { key: "crm", label: "CRM", sort: null, width: 130, min: 80, shown: false },
  { key: "owner", label: "Owner", sort: null, width: 140, min: 90, shown: true },
];

export const MAX_WIDTH = 720;
export type ColumnPrefs = { widths: Partial<Record<ColumnKey, number>>; hidden: ColumnKey[] };
export const DEFAULT_PREFS: ColumnPrefs = { widths: {}, hidden: COLUMNS.filter((c) => !c.shown).map((c) => c.key) };

const def = (key: ColumnKey) => COLUMNS.find((c) => c.key === key) as ColumnDef; // every key is in COLUMNS

export const clampWidth = (key: ColumnKey, px: number) => Math.round(Math.min(MAX_WIDTH, Math.max(def(key).min, px)));

/** The columns to show, in order; Account always. */
export function visibleColumns(prefs: ColumnPrefs): ColumnDef[] {
  return COLUMNS.filter((c) => c.key === "account" || !prefs.hidden.includes(c.key));
}

/** Blade Table's grid-template-columns for these columns and widths. */
export function gridTemplate(prefs: ColumnPrefs): string {
  return visibleColumns(prefs)
    .map((c) => `${prefs.widths[c.key] ?? c.width}px`)
    .join(" ");
}

export function setWidth(prefs: ColumnPrefs, key: ColumnKey, px: number): ColumnPrefs {
  return { ...prefs, widths: { ...prefs.widths, [key]: clampWidth(key, px) } };
}

export function resetWidth(prefs: ColumnPrefs, key: ColumnKey): ColumnPrefs {
  const widths = { ...prefs.widths };
  delete widths[key];
  return { ...prefs, widths };
}

export function setShown(prefs: ColumnPrefs, shown: readonly string[]): ColumnPrefs {
  const keep = new Set(shown);
  return { ...prefs, hidden: COLUMNS.filter((c) => c.key !== "account" && !keep.has(c.key)).map((c) => c.key) };
}

/** A stored value back to prefs; anything unknown or out of range is dropped. */
export function parsePrefs(raw: unknown): ColumnPrefs {
  if (!raw || typeof raw !== "object") return DEFAULT_PREFS;
  const r = raw as { widths?: unknown; hidden?: unknown };
  const widths: Partial<Record<ColumnKey, number>> = {};
  if (r.widths && typeof r.widths === "object") {
    for (const [k, v] of Object.entries(r.widths as Record<string, unknown>)) {
      if ((COLUMN_KEYS as readonly string[]).includes(k) && typeof v === "number" && Number.isFinite(v)) widths[k as ColumnKey] = clampWidth(k as ColumnKey, v);
    }
  }
  const hidden = Array.isArray(r.hidden) ? (r.hidden.filter((k) => (COLUMN_KEYS as readonly string[]).includes(k) && k !== "account") as ColumnKey[]) : DEFAULT_PREFS.hidden;
  return { widths, hidden };
}
