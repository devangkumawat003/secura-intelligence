import type { Metadata } from "next";
import { DashboardPanel } from "@/modules/dashboard/server";

export const metadata: Metadata = { title: "Dashboard" };
type SP = Promise<Record<string, string | string[] | undefined>>;

/**
 * V7-9 Dashboard (board V7_Dashboard): KPIs, Priority signals, By country and the right rail; each widget streams in
 * its own <Suspense>. S-local-107: All | DFR | SSP tabs (`?seg=`), read inside each widget's Suspense.
 */
export default function DashboardPage({ searchParams }: { searchParams: SP }) {
  return <DashboardPanel searchParams={searchParams} />;
}
