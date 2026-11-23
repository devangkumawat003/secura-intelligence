// Server-only public entry of the researcher module (the chat route, conversations, panels).
import "server-only";

export { researcherChatResponse, MAX_STEPS } from "./server/agent";
export { listThreads, loadThreadMessages, type ThreadRow } from "./server/threads";
export { ResearcherPagePanel } from "./ui/panel";
export { ResearcherDock } from "./ui/dock";
export { SkillsPanel } from "./ui/skills-panel"; // owner decision 22: Settings › AI › Skills
// S-local-111: the MCP server offers the Researcher's read tools (same queries, CRM removed, outputs capped).
export { researcherTools, type ToolOutput, type ToolTrace } from "./server/tools";
