import { describe, expect, it } from "vitest";
import { approvalFor, isApprovalTool, RADAR_TOOLS } from "./approval-policy";
import { parseSkillFile, rawSkillUrl, skillsIndex } from "./skill-file";
import { WRITE_TOOLS } from "./write-tools";

const good = `---
name: find-dock-evidence
description: Find proof that an agency uses a drone dock, with the page's own words.
---
# Find dock evidence

Search the database first, then the radar sources.`;

describe("parseSkillFile", () => {
  it("reads name, description and body", () => {
    const r = parseSkillFile(good);
    expect(r).toEqual({ ok: true, skill: { name: "find-dock-evidence", description: "Find proof that an agency uses a drone dock, with the page's own words.", body: "# Find dock evidence\n\nSearch the database first, then the radar sources." } });
  });

  it("joins a folded description", () => {
    const r = parseSkillFile(`---\nname: a-b\ndescription: >\n  first line\n  second line here\n---\n${"x".repeat(30)}`);
    expect(r.ok && r.skill.description).toBe("first line second line here");
  });

  it.each([
    ["no front matter", "# Just markdown", "No front matter"],
    ["bad name", good.replace("find-dock-evidence", "Find Dock"), "not lower-case"],
    ["short description", good.replace(/description: .*/, "description: short"), "description"],
    ["empty body", "---\nname: a\ndescription: a long enough description\n---\n", "empty"],
  ])("refuses %s", (_n, text, reason) => {
    const r = parseSkillFile(text);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toContain(reason);
  });
});

describe("rawSkillUrl", () => {
  it.each([
    ["https://github.com/acme/skills/blob/main/x/SKILL.md", "https://raw.githubusercontent.com/acme/skills/main/x/SKILL.md"],
    ["https://example.org/SKILL.md", "https://example.org/SKILL.md"],
  ])("%s → %s", (input, url) => {
    expect(rawSkillUrl(input)).toEqual({ ok: true, url });
  });

  it.each(["http://example.org/SKILL.md", "https://localhost/SKILL.md", "https://10.0.0.1/a", "not a url"])("refuses %s", (input) => {
    expect(rawSkillUrl(input).ok).toBe(false);
  });
});

describe("approval policy", () => {
  it.each(RADAR_TOOLS.map((t) => [t] as const))("radar tool %s asks, or runs when the session auto-approves", (tool) => {
    expect(approvalFor(tool, { autoApproveRadar: false })).toBe("user-approval");
    expect(approvalFor(tool, { autoApproveRadar: true })).toBe("approved");
  });

  it("saving a skill always asks, even with auto-approve on", () => {
    expect(approvalFor("save_skill", { autoApproveRadar: true })).toBe("user-approval");
  });

  it.each([["search_database"], ["get_account"], ["load_skill"]])("database tool %s runs at once", (tool) => {
    expect(approvalFor(tool, { autoApproveRadar: false })).toBe("not-applicable");
  });

  it("record changes are never in the auto-approvable set (they always use approval cards)", () => {
    for (const w of WRITE_TOOLS) {
      expect(isApprovalTool(w)).toBe(false);
      expect(approvalFor(w, { autoApproveRadar: true })).toBe("not-applicable");
    }
  });

  it("the skills index lists names and descriptions only", () => {
    expect(skillsIndex([{ name: "a-b", description: "Does a thing." }])).toBe("- a-b: Does a thing.");
    expect(skillsIndex([])).toContain("No skills");
  });
});
