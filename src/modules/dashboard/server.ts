import "server-only";
// Server entry of the dashboard module (V7-9): the `/dashboard` panel and its reads.
export { DashboardPanel } from "./ui/widgets";
export { getDashboardKpis, type DashboardKpis } from "./server/queries";
