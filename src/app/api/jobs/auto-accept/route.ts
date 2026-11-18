import { NextResponse } from "next/server";
import { runAutoAcceptJob } from "@/modules/extraction/server";
import { refuseJobCall } from "@/shared/job-auth";

/**
 * POST /api/jobs/auto-accept[?dry=1&accounts=25&names=50&country=BE] — the Auto-accept job (owner
 * decision 23, S-local-51): accepts checked AI suggestions as the Auto-accept user through the same RPCs
 * as a person, then qualifies MQLs; each account shows Added automatically with Keep and Undo. Needs
 * `Authorization: Bearer $JOB_SECRET`. Switches `auto_accept` (master), `auto_accept_facts`,
 * `auto_accept_contacts`, `auto_accept_names`, `auto_qualify`; `dry=1` writes nothing.
 */
export const maxDuration = 600;

const int = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

export async function POST(request: Request) {
  const refused = refuseJobCall(request);
  if (refused) return refused;
  const q = new URL(request.url).searchParams;
  const result = await runAutoAcceptJob({
    trigger: "job",
    dry: q.get("dry") === "1",
    maxAccounts: int(q.get("accounts")),
    maxNames: int(q.get("names")),
    country: q.get("country"),
  });
  return NextResponse.json(result, { status: result.outcome === "failed" ? 500 : result.outcome === "succeeded" ? 200 : 202 });
}
