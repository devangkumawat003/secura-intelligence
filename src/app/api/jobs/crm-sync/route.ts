import { NextResponse } from "next/server";
import { refuseJobCall } from "@/shared/job-auth";
import { isCrmSystem, runAllCrmSyncs, runCrmSync } from "@/modules/crm/server";

/**
 * POST /api/jobs/crm-sync[?system=argus|flytforce] — the nightly trigger
 * (Railway cron or any scheduler) for the read-only CRM syncs (P6c). Needs
 * `Authorization: Bearer $JOB_SECRET`; with no secret set the route refuses.
 * Without `system`, every configured CRM runs in turn. Each job takes its
 * own kill switch and one-run-at-a-time lock.
 */
export async function POST(request: Request) {
  // NFR-9: Bearer JOB_SECRET, compared in constant time.
  const refused = refuseJobCall(request);
  if (refused) return refused;

  const system = new URL(request.url).searchParams.get("system");
  if (system !== null && !isCrmSystem(system)) return NextResponse.json({ error: "unknown system" }, { status: 400 });

  const results = system ? [await runCrmSync({ system, trigger: "job" })] : await runAllCrmSyncs("job");
  const status = results.some((r) => r.outcome === "failed") ? 500 : results.every((r) => r.outcome === "succeeded" || r.outcome === "off") ? 200 : 202;
  return NextResponse.json({ results }, { status });
}
