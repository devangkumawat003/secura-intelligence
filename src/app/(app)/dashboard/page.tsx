import type { Metadata } from "next";
import { DashboardPanel } from "@/modules/dashboard/server";

export const metadata: Metadata = { title: "Dashboard" };

/** V7-9 Dashboard (board V7_Dashboard): KPIs, Priority signals, By country and the right rail; each widget streams in its own <Suspense>. */
export default function DashboardPage() {
  return <DashboardPanel />;
}
