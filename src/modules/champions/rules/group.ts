import { BUYING_ROLES, CHAMPION_STATUSES, type BuyingRole, type ChampionStatus } from "./vocab";

/**
 * Group-by for the champions operating table (Dock Radar style). Pure: the
 * caller passes the rows of one page; groups keep the ladder order for status
 * and buying role, and name order for agencies. Rows keep their order inside a group.
 */
export const CHAMPION_GROUP_BYS = ["none", "status", "agency", "buying_role"] as const;
export type ChampionGroupBy = (typeof CHAMPION_GROUP_BYS)[number];

export type GroupableChampionRow = {
  status: ChampionStatus;
  agency: { id: string; name: string };
  buyingRole: BuyingRole | null;
};

export type ChampionRowGroup<T> = {
  /** Stable key: the status / agency id / buying role, "none" for no buying role, "all" when not grouped. */
  key: string;
  rows: T[];
};

export function groupChampionRows<T extends GroupableChampionRow>(rows: readonly T[], by: ChampionGroupBy): ChampionRowGroup<T>[] {
  if (by === "none") return rows.length ? [{ key: "all", rows: [...rows] }] : [];

  const keyOf = (r: T): string =>
    by === "status" ? r.status : by === "agency" ? r.agency.id : (r.buyingRole ?? "none");

  const groups = new Map<string, T[]>();
  const names = new Map<string, string>();
  for (const r of rows) {
    const k = keyOf(r);
    const list = groups.get(k);
    if (list) list.push(r);
    else groups.set(k, [r]);
    if (by === "agency") names.set(k, r.agency.name);
  }

  const rank = (k: string): number => {
    if (by === "status") return CHAMPION_STATUSES.indexOf(k as ChampionStatus);
    if (by === "buying_role") return k === "none" ? BUYING_ROLES.length : BUYING_ROLES.indexOf(k as BuyingRole);
    return 0;
  };

  return [...groups.entries()]
    .sort(([a], [b]) =>
      by === "agency" ? (names.get(a) ?? "").localeCompare(names.get(b) ?? "") || a.localeCompare(b) : rank(a) - rank(b),
    )
    .map(([key, list]) => ({ key, rows: list }));
}
