import { describe, expect, it } from "vitest";
import { boardColumn, countOneStepParts, leadState, type BoardInput } from "./board-column";

const base: BoardInput = { leadStatus: null, tier: 1, missing: [], inActiveCampaign: false, hasOpenCrmDeal: false };

describe("S-local-34 Leads board: lead state and board column", () => {
  const rows: Array<[string, Partial<BoardInput>, ReturnType<typeof leadState>, ReturnType<typeof boardColumn>]> = [
    ["candidate: nothing missing, no lead → Researching", {}, "candidate", "researching"],
    ["one step away: Tier 2, only the champion missing → Researching", { tier: 2, missing: ["approachable_champion"] }, "one_step_away", "researching"],
    ["one step away: only the dock missing → Researching", { missing: ["confirmed_dji_dock"] }, "one_step_away", "researching"],
    ["two parts missing → not on the board", { missing: ["confirmed_dji_dock", "approachable_champion"] }, null, null],
    ["S-local-77: Tier 3 with only the tier missing → one step away", { tier: 3, missing: ["tier"] }, "one_step_away", "researching"],
    ["S-local-77: not scored, only the tier missing → one step away", { tier: null, missing: ["tier"] }, "one_step_away", "researching"],
    ["Tier 3, tier and champion missing → not on the board", { tier: 3, missing: ["approachable_champion", "tier"] }, null, null],
    ["Tier 2, DJI dock too old → one step away", { tier: 2, missing: ["dji_dock_too_old"] }, "one_step_away", "researching"],
    ["MQL in no campaign → Ready to contact", { leadStatus: "qualified" }, "mql", "ready_to_contact"],
    ["MQL with a contact in a Ready/Running campaign → In outreach", { leadStatus: "qualified", inActiveCampaign: true }, "mql", "in_outreach"],
    ["MQL even if a part went missing since → still MQL", { leadStatus: "qualified", missing: ["approachable_champion"] }, "mql", "ready_to_contact"],
    ["disqualified → Not now", { leadStatus: "disqualified" }, "disqualified", "not_now"],
    ["disqualified with a campaign contact → Not now (campaign only counts for MQL)", { leadStatus: "disqualified", inActiveCampaign: true }, "disqualified", "not_now"],
    ["open CRM deal beats Researching → Handed to sales", { tier: 2, missing: ["approachable_champion"], hasOpenCrmDeal: true }, "one_step_away", "handed_to_sales"],
    ["open CRM deal beats In outreach", { leadStatus: "qualified", inActiveCampaign: true, hasOpenCrmDeal: true }, "mql", "handed_to_sales"],
    ["open CRM deal beats Not now", { leadStatus: "disqualified", hasOpenCrmDeal: true }, "disqualified", "handed_to_sales"],
    ["open CRM deal on an account not on the board → not on the board", { missing: ["confirmed_dji_dock", "approachable_champion"], hasOpenCrmDeal: true }, null, null],
  ];
  it.each(rows)("%s", (_name, patch, state, column) => {
    const input = { ...base, ...patch };
    expect(leadState(input)).toBe(state);
    expect(boardColumn(input)).toBe(column);
  });
});

describe("S-local-77 one-step parts", () => {
  it("counts each one-step-away row's one missing part, and nothing else", () => {
    expect(
      countOneStepParts([
        { state: "one_step_away", missing: ["tier"] },
        { state: "one_step_away", missing: ["tier"] },
        { state: "one_step_away", missing: ["approachable_champion"] },
        { state: "candidate", missing: [] },
        { state: "mql", missing: ["tier"] },
        { state: null, missing: ["tier", "approachable_champion"] },
      ]),
    ).toEqual({ tier: 2, approachable_champion: 1 });
  });
});
