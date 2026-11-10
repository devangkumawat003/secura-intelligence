import { NextResponse } from "next/server";
import { runAiQualityJob } from "@/modules/extraction/server";
import { refuseJobCall } from "@/shared/job-auth";

/**
 * POST /api/jobs/ai-quality — daily (FR-AIC-10): pauses a source or AI
 * feature whose acceptance stays under the threshold, with an alert.
 * Needs `Authorization: Bearer $JOB_SECRET`.
 */
export async function POST(request: Request) {
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const result = await runAiQualityJob();
  return NextResponse.json(result, { status: result.outcome === "failed" ? 500 : result.outcome === "succeeded" ? 200 : 202 });
}
