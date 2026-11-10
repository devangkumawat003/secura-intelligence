import { NextResponse } from "next/server";
import { runDriftJob } from "@/modules/extraction/server";
import { refuseJobCall } from "@/shared/job-auth";

/**
 * POST /api/jobs/ai-drift — monthly (PRD 15.2): re-runs the test set on the
 * live reader prompt and raises an alert if it scores lower than recorded.
 * Needs `Authorization: Bearer $JOB_SECRET`.
 */
export const maxDuration = 600;

export async function POST(request: Request) {
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const result = await runDriftJob();
  return NextResponse.json(result, { status: result.outcome === "failed" ? 500 : result.outcome === "succeeded" ? 200 : 202 });
}
