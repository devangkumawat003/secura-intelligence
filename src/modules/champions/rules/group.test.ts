import { describe, expect, it } from "vitest";
import { groupChampionRows, type GroupableChampionRow } from "./group";

const row = (id: string, status: GroupableChampionRow["status"], agency: string, buyingRole: GroupableChampionRow["buyingRole"]) => ({
  id,
  status,
  agency: { id: `acc-${agency}`, name: agency },
  buyingRole,
});

const rows = [
  row("1", "lost", "Zeta Police", "user"),
  row("2", "candidate", "Alpha Fire", null),
  row("3", "champion", "Zeta Police", "champion"),
  row("4", "candidate", "Alpha Fire", "economic_buyer"),
];

describe("groupChampionRows (champions table group-by)", () => {
  it.each([
    ["none", [["all", ["1", "2", "3", "4"]]]],
    ["status", [["candidate", ["2", "4"]], ["champion", ["3"]], ["lost", ["1"]]]],
    ["agency", [["acc-Alpha Fire", ["2", "4"]], ["acc-Zeta Police", ["1", "3"]]]],
    ["buying_role", [["champion", ["3"]], ["economic_buyer", ["4"]], ["user", ["1"]], ["none", ["2"]]]],
  ] as const)("group by %s keeps ladder / name order and row order", (by, expected) => {
    const out = groupChampionRows(rows, by).map((g) => [g.key, g.rows.map((r) => r.id)]);
    expect(out).toEqual(expected);
  });

  it("an empty page has no groups", () => {
    expect(groupChampionRows([], "status")).toEqual([]);
    expect(groupChampionRows([], "none")).toEqual([]);
  });
});
