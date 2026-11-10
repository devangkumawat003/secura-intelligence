// Server-only public entry of the extraction module (P10a): the provider,
// the page reader, the second reader, the worker, settings. Client code
// imports `@/modules/extraction` instead.
import "server-only";

export { aiProviderConfig, chatJson, modelFor, AiOffError, AiCallError, type AiProviderConfig, type AiJsonResult, type AiStep } from "./server/provider";
export { readPage, type ReadPageResult } from "./server/reader";
export { verifyPage, type VerifyPageResult } from "./server/verifier";
export { judgeRelevance, type RelevanceVerdict } from "./server/relevance";
export { runResearch, playbookText, isPlaybook, type ResearchTools, type ResearchContext, type ResearchRunResult, type ToolResult } from "./server/research/agent";
export { runDiscovery, loadDiscoveryCaps, type DiscoveryCountry, type DiscoveryTools, type DiscoveryResult } from "./server/research/discovery";
export { parseAsk } from "./server/research/ask";
export { translatePage, type TranslateResult } from "./server/translate";
export { runExtractJob, loadAiBudget, loadAiUsage, AI_EXTRACT_JOB, type ExtractJobResult } from "./server/worker";
export { livePrompt, promptFile } from "./server/prompts";
export { beginRun, finishRun, type DroppedRow } from "./server/runs";
export { readSnapshot, type Db } from "./server/db";
export { getAiRuns, getAiSettings, STEP_WORDS } from "./server/queries";
export {
  createPromptVersionAction,
  markPromptReviewedAction,
  readPageWithAiAction,
  resolveAiAlertAction,
  retirePromptVersionAction,
  runExtractNowAction,
  setAiSwitchAction,
  setPromptLiveAction,
} from "./server/actions";
export { AiFeaturesPanel, AiLogsPanel, AiMonitoringPanel, AiPromptsPanel } from "./ui/panels";
export { runAiQualityJob, runDriftJob, AI_QUALITY_JOB, AI_DRIFT_JOB, type QualityJobResult } from "./server/quality";
