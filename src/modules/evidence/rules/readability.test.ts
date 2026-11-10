import { describe, expect, it } from "vitest";
import { readability } from "./readability";

const long = "The police drone programme now runs from a docked station at the central site. ".repeat(40);

describe("readability (did the page save properly?)", () => {
  it.each([
    ["", false],
    ["Please enable JavaScript to view this page.", false],
    ["Short article text that is under two hundred characters long and says nothing about a wall.", false],
    [`We use cookies. ${"Accept all cookies. ".repeat(20)}`, false],
    [long, true],
    [`We use cookies to improve your experience. ${long}`, true],
  ])("%s → readable %s", (text, expected) => {
    expect(readability(text).readable).toBe(expected);
  });
  it("names the marker it found", () => {
    expect(readability("Subscribe to read the rest of this article.").note).toContain("subscribe to read");
  });
});
