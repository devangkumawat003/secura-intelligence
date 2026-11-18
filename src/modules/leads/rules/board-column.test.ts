import { describe, expect, it } from "vitest";
import { boardColumn, leadState, type BoardInput } from "./board-column";

const base: BoardInput = { leadStatus: null, tier: 1, missing: [], inActiveCampaign: false, hasOpenCrmDeal: false };

describe("S-local-34 Leads board: lead state and board column", () => {
  const rows: Array<[string, Partial<BoardInput>, ReturnType<typeof leadState>, ReturnType<typeof boardColumn>]> = [
    ["candidate: nothing missing, no lead → Researching", {}, "candidate", "researching"],
    ["one step away: Tier 2, only the champion missing → Researching", { tier: 2, missing: ["approachable_champion"] }, "one_step_away", "researching"],
    ["one step away: only the dock missing → Researching", { missing: ["confirmed_dji_dock"] }, "one_step_away", "researching"],
    ["two parts missing → not on the board", { missing: ["confirmed_dji_dock", "approachable_champion"] }, null, null],
    ["Tier 3 with only the tier missing → not on the board", { tier: 3, missing: ["scuba_tier"] }, null, null],
    ["not scored, only the tier missing → not on the board", { tier: null, missing: ["scuba_tier"] }, null, null],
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
