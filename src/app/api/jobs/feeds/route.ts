import { NextResponse } from "next/server";
import { refuseJobCall } from "@/shared/job-auth";
import { runDueFeeds, runFeed } from "@/modules/collectors/server";

/**
 * POST /api/jobs/feeds[?feed=<id>][&limit=N] — the scheduler trigger (Railway
 * cron or any scheduler; hourly is fine, each feed keeps its own cadence).
 * Needs `Authorization: Bearer $JOB_SECRET`. Without `feed`, every enabled
 * feed that is due runs in turn (up to `limit`, default 25). Each run takes
 * its switches, cooldown, lock and budget.
 */
export async function POST(request: Request) {
  // NFR-9: Bearer JOB_SECRET, compared in constant time.
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const url = new URL(request.url);
  const feed = url.searchParams.get("feed");
  if (feed) {
    const r = await runFeed(feed, "job");
    return NextResponse.json(r, { status: r.status === "failed" ? 500 : 200 });
  }
  const limit = Number(url.searchParams.get("limit") ?? "25");
  const r = await runDueFeeds({ trigger: "job", limit: Number.isFinite(limit) ? Math.max(1, Math.min(limit, 200)) : 25 });
  return NextResponse.json(r, { status: r.results.some((x) => x.status === "failed") ? 500 : 200 });
}
