import "server-only";
import { getAiMonitoring } from "../server/monitoring";
import { getAiRuns, getAiSettings } from "../server/queries";
import { AiFeaturesView, AiLogsView, AiPromptsView } from "./ai-settings-view";
import { AiMonitoringView } from "./monitoring-view";

/** Settings › AI features. Render inside <Suspense>. */
export async function AiFeaturesPanel() {
  return <AiFeaturesView view={await getAiSettings()} />;
}

/** Settings › AI › Logs (filters and page from the URL). Render inside <Suspense>. */
export async function AiLogsPanel({ searchParams }: { searchParams: Promise<{ page?: string; step?: string; status?: string }> }) {
  return <AiLogsView runs={await getAiRuns(await searchParams)} />;
}

/** Settings › AI › Prompts. Render inside <Suspense>. */
export async function AiPromptsPanel() {
  return <AiPromptsView view={await getAiSettings()} />;
}

/** Settings › AI › Monitoring (P11a). Render inside <Suspense>. */
export async function AiMonitoringPanel() {
  return <AiMonitoringView view={await getAiMonitoring()} />;
}
