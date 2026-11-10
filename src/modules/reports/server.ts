// Server-only public entry of the reports module (P12, PRD 15.2).
import "server-only";

export { getAiReport, getClaimQuality, getWeeklyOutput, REPORT_TABS, type AiReportView, type QualityView, type ReportTab, type WeeklyRow } from "./server/queries";
export { ReportsPanel } from "./ui/panels";
