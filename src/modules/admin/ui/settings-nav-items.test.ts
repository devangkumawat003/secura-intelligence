import { describe, expect, it } from "vitest";
import { activeSettingsHref } from "./settings-nav-items";

describe("activeSettingsHref", () => {
  it.each([
    ["/settings/profile", "/settings/profile"],
    ["/settings/ai", "/settings/ai"],
    ["/settings/ai/logs", "/settings/ai/logs"],
    ["/settings/ai/prompts", "/settings/ai/prompts"],
    ["/settings/ai/skills", "/settings/ai/skills"],
    ["/settings/data-sources", "/settings/data-sources"],
    ["/settings", null],
    ["/settings/unknown", null],
    [null, null],
  ] as const)("%s → %s", (path, want) => {
    expect(activeSettingsHref(path)).toBe(want);
  });
});
