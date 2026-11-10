import { NextResponse } from "next/server";
import { refuseJobCall } from "@/shared/job-auth";
import { backfillRegisterExtras } from "@/modules/collectors/server";

/**
 * POST /api/jobs/register-extras[?limit=N]: relevance check and English title
 * for register notices saved before they ran (P9c audit). Needs
 * `Authorization: Bearer $JOB_SECRET`. AI switches and budgets apply.
 */
export const maxDuration = 600;

export async function POST(request: Request) {
  // NFR-9: Bearer JOB_SECRET, compared in constant time.
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const limit = Number(new URL(request.url).searchParams.get("limit") ?? "50");
  try {
    const r = await backfillRegisterExtras({ limit: Number.isFinite(limit) ? Math.max(1, Math.min(limit, 500)) : 50 });
    return NextResponse.json(r);
  } catch (err) {
    // A job failure is never silent: the caller sees the reason.
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
