// Client-safe entry of the researcher module (rules, vocab).
export { pageContext, type PageContext } from "./rules/page-context";
export { compact, compactJson } from "./rules/compact";
export { WRITE_TOOLS, WRITE_TOOL_TITLES, WRITE_TOOL_INPUTS, isWriteTool, type WriteToolName, type WriteToolInput, type WriteToolOutput } from "./rules/write-tools";
// Owner decision 22 (12 Nov 2026): approval policy, skills and the chat eval scorer.
export { RADAR_TOOLS, SKILL_WRITE_TOOLS, APPROVAL_TOOLS, APPROVAL_TITLES, approvalFor, isApprovalTool, isRadarTool, type RadarToolName, type SkillWriteToolName, type ApprovalDecision } from "./rules/approval-policy";
export { parseSkillFile, rawSkillUrl, skillsIndex, skillInputSchema, SKILL_NAME, SKILL_MAX_CHARS, type ParsedSkill, type SkillInput } from "./rules/skill-file";
export { scoreChat, CHAT_GATE, type ChatCase, type ChatCaseResult, type ChatScore } from "./rules/chat-eval";
// S-local-111: the MCP server strips CRM data the same way.
export { withoutCrm } from "./rules/no-crm";
