import "server-only";
import { getAiReport, getClaimQuality, getWeeklyOutput, REPORT_TABS, type ReportTab } from "../server/queries";
import { ReportsView } from "./reports-view";

/** `/reports` (P12). Render inside <Suspense>. */
export async function ReportsPanel({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.tab) ? sp.tab[0] : sp.tab;
  const tab: ReportTab = (REPORT_TABS as readonly string[]).includes(raw ?? "") ? (raw as ReportTab) : "weekly";
  const [weekly, quality, ai] = await Promise.all([tab === "weekly" ? getWeeklyOutput() : null, tab === "quality" ? getClaimQuality() : null, tab === "ai" ? getAiReport() : null]);
  return <ReportsView tab={tab} weekly={weekly} quality={quality} ai={ai} />;
}
