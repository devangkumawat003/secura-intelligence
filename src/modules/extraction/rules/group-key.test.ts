import { describe, expect, it } from "vitest";
import { aiGroupKey, aiGroupOwner } from "./group-key";

describe("aiGroupKey: one group per fact, per agency", () => {
  it.each([
    ["a named group", { runId: "r", ownerId: "a1", group: "dock-1", index: 0 }, "ai:r:a1:dock-1"],
    ["an ungrouped row gets its own key", { runId: "r", ownerId: "a1", group: null, index: 0 }, "ai:r:a1:row-1"],
    ["blank group counts as none", { runId: "r", ownerId: "a1", group: "  ", index: 4 }, "ai:r:a1:row-5"],
  ] as const)("%s", (_c, k, want) => expect(aiGroupKey(k)).toBe(want));

  it("two ungrouped rows → two groups", () => {
    expect(aiGroupKey({ runId: "r", ownerId: "a1", group: undefined, index: 0 })).not.toBe(aiGroupKey({ runId: "r", ownerId: "a1", group: undefined, index: 1 }));
  });

  it("the same group name for two agencies on one page → two groups", () => {
    expect(aiGroupKey({ runId: "r", ownerId: "a1", group: "g1", index: 0 })).not.toBe(aiGroupKey({ runId: "r", ownerId: "a2", group: "g1", index: 0 }));
  });

  it("parked rows key on their pending name", () => {
    expect(aiGroupOwner(null, "m9")).toBe("m-m9");
    expect(aiGroupOwner("a1", "m9")).toBe("a1");
  });
});
