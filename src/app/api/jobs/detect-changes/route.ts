import { NextResponse } from "next/server";
import { runDetectChangesJob } from "@/modules/recommendations/server";
import { refuseJobCall } from "@/shared/job-auth";

/**
 * POST /api/jobs/detect-changes — nightly (S-local-35/36): records changes of
 * derived account values (tier, stage, DJI dock evidence, priority) in
 * account_change and writes notifications. Needs `Authorization: Bearer $JOB_SECRET`.
 */
export const maxDuration = 600;

export async function POST(request: Request) {
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const result = await runDetectChangesJob();
  return NextResponse.json(result, { status: result.outcome === "failed" ? 500 : result.outcome === "succeeded" ? 200 : 202 });
}
