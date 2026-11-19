import { describesInstalledDrone, isDockServiceCompany, productOf, productsIn, provesDock, type DockProduct } from "@/shared/dock-models";
import type { AnswerRow } from "./answer-schema";
import { mentionsDock } from "./dock-words";

/**
 * Is a dock suggestion about a dock? (owner, 18 Nov 2026: "we care more about docks, not just drones", "especially
 * DJI Docks".) Pure; used by `checkAnswerSet` before the per-row checks.
 *
 * Measured 18 Nov 2026 on 2,315 dock suggestions: only about 320 named a real dock; 466 were drone counts given as
 * dock counts, 305 hand-flown DJI drones given as the dock model, 229 had maker DJI with no dock in the words. Before
 * this rule only a dock with maker "Unknown" had to name a dock.
 *
 * - A dock GROUP (the rows of one fact: maker, model, count, site) names a dock when any of its rows' words name one
 *   (`mentionsDock`, every language we hold), or name a dock product (`@/shared/dock-models`), or its model value is
 *   one. A group that names no dock is refused whole: it is about drones. An aircraft that flies only from a dock
 *   (Matrice 3TD, M4TD, M5TD…) does NOT name a dock (owner, 19 Nov 2026: "don't treat dock aircraft as docks"); it may
 *   still be the model row and tell the maker (DJI) once other words name the dock.
 * - Each row then has to be the kind of thing its field asks for:
 *   - model: never a hand-flown drone, another aircraft or a counter-drone system (a drone named next to a dock is
 *     the dock's aircraft, not the dock model); a dock-only aircraft is allowed (it says which DJI dock);
 *   - maker: never a service company or reseller.
 */

export type DockRowProblem = { detail: string } | null;

// The installed-drone phrases live in the shared list (one definition for this check and the stage scope).
export { describesInstalledDrone, INSTALLED_DRONE_PATTERNS } from "@/shared/dock-models";

/** The group key a row belongs to; rows with no group are each their own fact. */
export const dockGroupKey = (row: AnswerRow, index: number) => row.group ?? `#row-${index}`;

/** The products a row names, in its words and (for a model) its value. */
function rowProducts(row: AnswerRow): DockProduct[] {
  const fromValue = row.field === "model" ? productsIn(String(row.value)) : [];
  return [...fromValue, ...productsIn(row.words)];
}

/** For each dock group: does any of its rows name a dock? */
export function dockGroupsNamingADock(answers: readonly AnswerRow[]): Map<string, boolean> {
  const out = new Map<string, boolean>();
  answers.forEach((row, i) => {
    if (row.question !== "dock") return;
    const key = dockGroupKey(row, i);
    const names = mentionsDock(row.words) || describesInstalledDrone(row.words) || rowProducts(row).some(provesDock);
    out.set(key, (out.get(key) ?? false) || names);
  });
  return out;
}

const KIND_WORDS: Record<string, string> = {
  dji_drone: "a hand-flown DJI drone",
  other_aircraft: "an aircraft",
  counter_drone: "a counter-drone or detection system",
};

/** Why this dock row is not about a dock, or null when it is. */
export function dockRowProblem(row: AnswerRow, groupNamesADock: boolean): DockRowProblem {
  if (row.question !== "dock") return null;
  if (row.field === "vendor" && isDockServiceCompany(String(row.value))) return { detail: `${String(row.value)} runs or sells drones; it is not the dock maker` };
  if (row.field === "model") {
    const p = productOf(String(row.value));
    if (p && !provesDock(p) && p.kind !== "dji_dock_aircraft") return { detail: `${String(row.value)} is ${KIND_WORDS[p.kind] ?? "not a dock"}, not a dock` };
  }
  if (!groupNamesADock) return { detail: "the words name no dock (a drone is not a dock)" };
  return null;
}

/** Every dock row's problem, by row index (null = fine). For the eval and the clean-up report. */
export function dockProblems(answers: readonly AnswerRow[]): DockRowProblem[] {
  const groups = dockGroupsNamingADock(answers);
  return answers.map((row, i) => dockRowProblem(row, groups.get(dockGroupKey(row, i)) ?? false));
}
