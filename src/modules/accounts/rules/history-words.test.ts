import { describe, expect, it } from "vitest";
import { historyFieldWord, historyValue } from "./history-words";

const names = new Map([["8eb30f82-5db7-4559-9973-6ea67833aa44", "Devang"]]);

describe("History in screen words (remediation plan Phase 5 item 6)", () => {
  it.each([
    ["claim_type", "Fact type"],
    ["confidence_override", "Evidence (set by hand)"],
    ["set_parent", "Parent account"],
    ["some_new_field", "Some new field"],
    [null, "Record"],
  ] as const)("field %s → %s", (field, word) => expect(historyFieldWord(field)).toBe(word));

  it.each([
    ["a stored code", "dock_deployment", "Dock deployment"],
    ["an evidence word", "sources_disagree", "Sources disagree"],
    ["a contact status", "decision_maker", "Decision maker"],
    ["a user id", "8eb30f82-5db7-4559-9973-6ea67833aa44", "Devang"],
    ["another id", "05b61bcd-c9c2-40d8-b6c9-413b620c3203", "Another record"],
    ["a whole fact", { type: "stage", stage: "intent", person: null, account: "73858db1-d6c2-48e0-843d-fd3790647c93", event_date: null }, "Type: Stage; Stage: Intent"],
    ["one key", { scope: "dock" }, "Dock stage"],
    ["ids and counters only", { person_id: "21484c56-9d3d-4630-9fe7-59376549509a", best_score: 0.8 }, "—"],
    ["nothing", null, "—"],
  ] as const)("%s", (_name, value, text) => expect(historyValue(value, names)).toBe(text));
});
