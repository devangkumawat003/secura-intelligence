/**
 * Which Researcher tool calls wait for a person (owner decision 22, 12 Nov 2026). Pure; table-tested.
 *
 * - Database tools (search, read): run at once.
 * - Radar tools (they spend search credits and save pages): ask each time, unless the person switched on
 *   "Auto-approve radar searches" for this conversation.
 * - Skill saves: always ask (the card shows the full text); a skill becomes instructions for every later answer.
 * - Record changes (accept or reject suggestions, link names, leads, briefs, bids, runs) are not decided here: they
 *   have no execute and always go through an approval card and the screen's own action (CLAUDE.md "No auto-accept,
 *   ever"; owner decision 12). Auto-approve never covers them.
 */
export const RADAR_TOOLS = ["radar_news_search", "radar_web_search", "radar_tender_search", "radar_open_and_save", "run_radar_feed"] as const;
export type RadarToolName = (typeof RADAR_TOOLS)[number];

export const SKILL_WRITE_TOOLS = ["save_skill"] as const;
export type SkillWriteToolName = (typeof SKILL_WRITE_TOOLS)[number];

/** Tools whose call is held for an Approve / Decline in the chat (the SDK's native approval). */
export const APPROVAL_TOOLS: readonly string[] = [...RADAR_TOOLS, ...SKILL_WRITE_TOOLS];
export const isApprovalTool = (name: string): boolean => APPROVAL_TOOLS.includes(name);
export const isRadarTool = (name: string): name is RadarToolName => (RADAR_TOOLS as readonly string[]).includes(name);

export type ApprovalDecision = "not-applicable" | "user-approval" | "approved";

export function approvalFor(toolName: string, session: { autoApproveRadar: boolean }): ApprovalDecision {
  if (isRadarTool(toolName)) return session.autoApproveRadar ? "approved" : "user-approval";
  if ((SKILL_WRITE_TOOLS as readonly string[]).includes(toolName)) return "user-approval";
  return "not-applicable";
}

/** The card title for a call that waits (plain words, the action it will take). */
export const APPROVAL_TITLES: Record<RadarToolName | SkillWriteToolName, string> = {
  radar_news_search: "Search the news",
  radar_web_search: "Search the web",
  radar_tender_search: "Search the tender register",
  radar_open_and_save: "Open and save a page",
  run_radar_feed: "Run a source now",
  save_skill: "Save a skill",
};
