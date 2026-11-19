import { productOf, provesDock } from "@/shared/dock-models";
import type { ScoredRow } from "./score";

/**
 * The dock test set's value matching (evals/dock, 19 Nov 2026). Pure. Used only when `npm run eval -- --gold <file>
 * --questions dock` scores a non-default set, never by the go-live gate's scorer (`score.ts` is unchanged).
 * The same dock is written many ways ("DJI Dock 3", "Dock 3", "DOCK3", "dock3"; maker "DJI", "DJIs", "DJI Enterprise"),
 * and an aircraft that flies only from a dock stands for that dock ("M4TD" next to dock words = DJI Dock 3, owner rule
 * 19 Nov 2026: with dock words the aircraft tells which DJI dock). Rows are compared on the product's name.
 */
export function canonicalDockRow<T extends ScoredRow>(row: T): T {
  if (row.question !== "dock") return row;
  const v = String(row.value).trim();
  if (row.field === "model") {
    const p = productOf(v);
    if (p && provesDock(p)) return { ...row, value: p.name };
    if (p?.kind === "dji_dock_aircraft" && p.dock) return { ...row, value: p.dock };
    return row;
  }
  if (row.field === "vendor" && /^dji(?:s|'s|’s)?(?:\s+(?:enterprise|technology|co\.?,?\s*ltd\.?))?$/i.test(v)) return { ...row, value: "DJI" };
  if (row.field === "count") {
    const n = Number(v.replace(/[^\d]/g, ""));
    return Number.isFinite(n) && /\d/.test(v) && !/[^\d\s+]/.test(v.replace(/\(.*\)/g, "")) ? { ...row, value: n } : row;
  }
  return row;
}

/** Canonical rows, one per (field, value, person): two spellings of the same dock count once. */
export function canonicalDockRows<T extends ScoredRow>(rows: readonly T[]): T[] {
  const out = new Map<string, T>();
  for (const r of rows.map(canonicalDockRow)) {
    const k = `${r.question}|${r.field}|${String(r.value).toLowerCase()}|${r.person ?? ""}`;
    if (!out.has(k)) out.set(k, r);
  }
  return [...out.values()];
}
