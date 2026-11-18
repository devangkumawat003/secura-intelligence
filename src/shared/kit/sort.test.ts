import { describe, expect, it } from "vitest";
import { listParams } from "./list-params";
import { parseSort, sortRows, tableSort } from "./sort";

describe("sortRows", () => {
  const rows = [
    { n: "b", v: 2 },
    { n: "Á", v: null },
    { n: "a", v: 10 },
    { n: "", v: 1 },
  ];
  it.each([
    ["numbers asc, empty last", (r: (typeof rows)[number]) => r.v, "asc", [1, 2, 10, null]],
    ["numbers desc, empty still last", (r: (typeof rows)[number]) => r.v, "desc", [10, 2, 1, null]],
  ] as const)("%s", (_, value, dir, expected) => {
    expect(sortRows(rows, value, dir).map((r) => r.v)).toEqual(expected);
  });
  it("text ignores case and accents, empty last", () => {
    expect(sortRows(rows, (r) => r.n, "asc").map((r) => r.n)).toEqual(["Á", "a", "b", ""]);
    expect(sortRows(rows, (r) => r.n, "desc").map((r) => r.n)[3]).toBe("");
  });
  it("does not change the input", () => {
    const copy = [...rows];
    sortRows(rows, (r) => r.v, "asc");
    expect(rows).toEqual(copy);
  });
});

describe("parseSort / tableSort", () => {
  const fallback = { key: "editions", dir: "desc" } as const;
  it.each([
    [{}, fallback],
    [{ sort: "name", dir: "asc" }, { key: "name", dir: "asc" }],
    [{ sort: "name" }, { key: "name", dir: "desc" }],
    [{ sort: "nope", dir: "asc" }, fallback],
    [{ sort: "name", dir: "sideways" }, { key: "name", dir: "desc" }],
  ])("%j", (sp, expected) => {
    expect(parseSort(listParams("/x", sp), ["name", "editions"], fallback)).toEqual(expected);
  });
  it("href keeps filters and resets the page", () => {
    const lp = listParams("/events", { view: "series", page: "3" });
    expect(tableSort(lp, fallback).href("name", "asc")).toBe("/events?view=series&sort=name&dir=asc");
  });
});
