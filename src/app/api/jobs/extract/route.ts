import { NextResponse } from "next/server";
import { refuseJobCall } from "@/shared/job-auth";
import { runExtractJob } from "@/modules/extraction/server";

/**
 * POST /api/jobs/extract — the AI reading job (P10a): the oldest unread
 * saved pages go through the page reader and the second reviewer. Needs
 * `Authorization: Bearer $JOB_SECRET`; a scheduler calls it every few
 * minutes. Kill switches, budgets and the queue limit live in the job.
 */
export async function POST(request: Request) {
  // NFR-9: Bearer JOB_SECRET, compared in constant time.
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const result = await runExtractJob({ trigger: "job" });
  const status = result.outcome === "failed" ? 500 : result.outcome === "succeeded" ? 200 : 202;
  return NextResponse.json(result, { status });
}
