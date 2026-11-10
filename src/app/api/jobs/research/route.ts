import { NextResponse } from "next/server";
import { refuseJobCall } from "@/shared/job-auth";
import { researchDueAgencies } from "@/modules/collectors/server";

/**
 * POST /api/jobs/research[?limit=N] — scheduled research (P10b): Tier 1/2
 * agencies with no page in six months get the "find dock evidence" playbook,
 * up to `limit` (default 3) per call. Needs `Authorization: Bearer $JOB_SECRET`.
 * Every run takes the AI switches and budgets.
 */
export async function POST(request: Request) {
  // NFR-9: Bearer JOB_SECRET, compared in constant time.
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const limit = Number(new URL(request.url).searchParams.get("limit") ?? "3");
  const r = await researchDueAgencies({ limit: Number.isFinite(limit) ? Math.max(1, Math.min(limit, 20)) : 3, trigger: "job" });
  return NextResponse.json(r, { status: r.results.some((x) => x.result.status === "failed") ? 500 : 200 });
}
