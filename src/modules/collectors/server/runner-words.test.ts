import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
const { titleWordsFromNote } = await import("./runner");

describe("newsroom title words (owner decision 16)", () => {
  it.each([
    ["Newsroom RSS. [title words: drone, drohne, rpas]", ["drone", "drohne", "rpas"]],
    ["[Title Words: Drone]", ["drone"]],
    ["no marker", []],
    [null, []],
  ])("%s", (note, want) => expect(titleWordsFromNote(note)).toEqual(want));
});
