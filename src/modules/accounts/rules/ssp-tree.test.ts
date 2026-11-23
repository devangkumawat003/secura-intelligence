import { describe, expect, it } from "vitest";
import { buildTree, countNodes, descendants, filterTree, type TreeRow } from "./ssp-tree";

const r = (id: string, parentId: string | null, name = id): TreeRow => ({ id, parentId, name });

describe("SSP hierarchy (owner decision 31)", () => {
  const rows = [r("g4s", null, "G4S"), r("g4s-be", "g4s", "G4S Belgium"), r("g4s-uk", "g4s", "G4S UK"), r("alpha", null, "Alpha"), r("branch", "g4s-be", "G4S Antwerp")];

  it.each([
    ["a group is a top-level row with its children underneath", rows, ["g4s", "alpha"], { g4s: ["g4s-be", "g4s-uk"] }],
    ["a parent outside the list makes the row top-level", [r("x", "missing")], ["x"], {}],
    ["groups come first, then names A to Z", [r("b", null, "B"), r("a", null, "A"), r("p", null, "P"), r("c", "p")], ["p", "a", "b"], { p: ["c"] }],
    ["a cycle is cut so every row shows once", [r("a", "b"), r("b", "a")], ["a"], { a: ["b"] }],
    ["a row that is its own parent is top-level", [r("a", "a")], ["a"], {}],
  ] as const)("%s", (_, input, roots, kids) => {
    const tree = buildTree([...input]);
    expect(tree.map((n) => n.row.id)).toEqual(roots);
    for (const [id, children] of Object.entries(kids)) expect(tree.find((n) => n.row.id === id)?.children.map((c) => c.row.id)).toEqual(children);
    expect(countNodes(tree)).toBe(input.length);
  });

  it("descendants walk every level with its depth", () => {
    const g4s = buildTree(rows).find((n) => n.row.id === "g4s")!; // safe: g4s is a root in `rows`
    expect(descendants(g4s).map((d) => [d.row.id, d.depth])).toEqual([["g4s-be", 1], ["branch", 2], ["g4s-uk", 1]]);
  });

  it.each([
    ["a matching child keeps its parent, without the other children", (x: TreeRow) => x.id === "g4s-uk", { g4s: ["g4s-uk"] }],
    ["a matching parent keeps all its children", (x: TreeRow) => x.id === "g4s", { g4s: ["g4s-be", "g4s-uk"] }],
    ["a deep match keeps the whole path", (x: TreeRow) => x.id === "branch", { g4s: ["g4s-be"] }],
    ["no match leaves nothing", () => false, {}],
  ] as const)("filter: %s", (_, match, kept) => {
    const out = filterTree(buildTree(rows), match);
    expect(Object.fromEntries(out.map((n) => [n.row.id, n.children.map((c) => c.row.id)]))).toEqual(kept);
  });
});
