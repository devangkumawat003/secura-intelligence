import { describe, expect, it } from "vitest";
import { originOf, rootOrigin, validateOriginLink, type OriginLinkInput } from "./origin";

/** Items keyed by id; value = origin_item_id. */
function lookupFrom(items: Record<string, string | null>) {
  return (id: string) => (id in items ? { originItemId: items[id] ?? null } : undefined);
}

describe("9.1 origin = coalesce(origin_item_id, id)", () => {
  it.each([
    ["an original is its own origin", { id: "itm-101", originItemId: null }, "itm-101"],
    ["a translation's origin is the root", { id: "itm-103", originItemId: "itm-101" }, "itm-101"],
  ] as const)("%s", (_c, item, expected) => {
    expect(originOf(item)).toBe(expected);
  });
});

describe("FR-SRC-6 rootOrigin follows links to the root", () => {
  const items = lookupFrom({
    press: null,
    copy1: "press",
    copyOfCopy: "copy1",
    deep: "copyOfCopy",
  });

  it.each([
    ["root resolves to itself", "press", "press"],
    ["one hop", "copy1", "press"],
    ["copy of a copy resolves through the chain", "copyOfCopy", "press"],
    ["three hops", "deep", "press"],
  ])("%s", (_c, id, expected) => {
    expect(rootOrigin(id, items)).toBe(expected);
  });

  it.each([
    ["self cycle", { a: "a" }, "a"],
    ["two-item cycle", { a: "b", b: "a" }, "a"],
    ["cycle further down the chain", { x: "a", a: "b", b: "c", c: "a" }, "x"],
  ])("%s → throws", (_c, map, start) => {
    expect(() => rootOrigin(start, lookupFrom(map))).toThrow(/cycle/i);
  });

  it("unknown item in the chain → throws", () => {
    expect(() => rootOrigin("copy", lookupFrom({ copy: "missing" }))).toThrow(/Unknown/);
  });
});

describe("G.4 origin link may only point at a root original, with a derivation", () => {
  const root = { id: "itm-101", originItemId: null };
  const copy = { id: "itm-103", originItemId: "itm-101" };

  it.each([
    ["copy → root", { itemId: "itm-104", target: root, derivation: "copy" }, null],
    ["translation → root", { itemId: "itm-104", target: root, derivation: "translation" }, null],
    ["summary → root", { itemId: "itm-104", target: root, derivation: "summary" }, null],
    ["copy of a copy rejected (point at the root)", { itemId: "itm-104", target: copy, derivation: "copy" }, "target_not_root"],
    ["self link rejected", { itemId: "itm-101", target: root, derivation: "copy" }, "self_link"],
    ["missing derivation rejected", { itemId: "itm-104", target: root, derivation: null }, "missing_derivation"],
    ["undefined derivation rejected", { itemId: "itm-104", target: root, derivation: undefined }, "missing_derivation"],
  ] as const satisfies readonly (readonly [string, OriginLinkInput, string | null])[])(
    "%s",
    (_c, input, code) => {
      const result = validateOriginLink(input);
      if (code === null) expect(result).toEqual({ ok: true });
      else expect(result).toMatchObject({ ok: false, code });
    },
  );

  it("a derivation outside the closed list is rejected at runtime", () => {
    const input = { itemId: "itm-104", target: root, derivation: "quote" } as unknown as OriginLinkInput;
    expect(validateOriginLink(input)).toMatchObject({ ok: false, code: "missing_derivation" });
  });

  it("the rejection message names the root to link to instead", () => {
    const result = validateOriginLink({ itemId: "itm-104", target: copy, derivation: "copy" });
    expect(result.ok === false && result.message).toContain("itm-101");
  });
});
