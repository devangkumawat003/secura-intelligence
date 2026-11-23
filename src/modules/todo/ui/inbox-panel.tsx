// Server Component: the Inbox (P10c). Accounts pending review, match review, processing errors, came back.
import { Suspense } from "react";
import { unstable_rethrow } from "next/navigation";
import { CameBackSection } from "@/modules/blocking/server";
import { MatchReviewStrip } from "@/modules/evidence/server";
import { getAiSettings } from "@/modules/extraction/server";
import { PriorityAccountsSection, StaleRecordsSection } from "@/modules/recommendations/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { OriginFilter } from "@/shared/ui/origin-filter";
import { parseOriginFilter } from "@/shared/ui/origin-filter-values";
import { SectionCard } from "@/shared/ui/section-card";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { listPendingNames, listProcessingErrors } from "../server/inbox";
import { listAgenciesWithChanges } from "../server/queries";
import { InboxHeader, PendingAccountsTable, ProcessingErrorsStrip } from "./inbox-view";
import { dockCellsFor } from "./panel";
import { AgenciesWithChanges } from "./todo-view";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function aiPausedLine(): Promise<string | null> {
  try {
    const s = await getAiSettings();
    if (!s.provider.on) return `${s.provider.reason}. Pages still land and can be read by hand.`;
    const all = s.switches.find((x) => x.scope === "all");
    if (all && !all.enabled) return "All AI is switched off in Settings › AI. Pages still land and can be read by hand.";
    if (s.usage.monthUsd >= s.budget.monthlyUsd) return `This month's AI budget is used up (${s.usage.monthUsd.toFixed(2)} of ${s.budget.monthlyUsd} USD). New pages wait unread.`;
    return null;
  } catch (err) {
    // Next's request-time signals must pass (CLAUDE.md); a real failure only hides the line, logged.
    unstable_rethrow(err);
    console.error("inbox: could not read the AI settings", err);
    return null;
  }
}

export async function InboxPanel({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const showCrm = sp.showCrm === "1";
  const origin = parseOriginFilter(sp.origin);
  const [accounts, names, errors, paused] = await Promise.all([listAgenciesWithChanges(100, { showCrm, origin: origin === "all" ? undefined : origin }), listPendingNames(50), listProcessingErrors(30), aiPausedLine()]);
  const dockCells = await dockCellsFor(accounts.rows.map((r) => r.accountId));
  return (
    <>
      <InboxHeader accounts={accounts.total} names={names.total} errors={errors.total} aiPaused={paused} />
      <div style={{ marginTop: 32 }}>
        <SectionErrorBoundary label="the priority accounts">
          <Suspense fallback={<LoadingBlock rows={4} />}>
            <PriorityAccountsSection />
          </Suspense>
        </SectionErrorBoundary>
      </div>
      <div style={{ marginTop: 32 }}>
        <SectionCard title="Pending review" about="Accounts the AI has suggestions for. Open one to approve or reject each suggestion with the words highlighted on the page.">
          <SectionErrorBoundary label="the accounts pending review">
            <div style={{ marginBottom: 16 }}>
              <OriginFilter />
            </div>
            {accounts.rows.length === 0 ? <PendingAccountsTable rows={[]} /> : <AgenciesWithChanges rows={accounts.rows} hiddenCount={accounts.hiddenCount} hiddenSystems={accounts.hiddenSystems} showCrm={showCrm} dockCells={dockCells} />}
          </SectionErrorBoundary>
        </SectionCard>
      </div>
      <div style={{ marginTop: 32 }}>
        <SectionErrorBoundary label="match review">
          <MatchReviewStrip names={names.rows} total={names.total} />
        </SectionErrorBoundary>
      </div>
      <div style={{ marginTop: 32 }}>
        <SectionErrorBoundary label="the stale records">
          <Suspense fallback={<LoadingBlock rows={2} />}>
            <StaleRecordsSection />
          </Suspense>
        </SectionErrorBoundary>
      </div>
      <div style={{ marginTop: 32 }}>
        <SectionErrorBoundary label="processing errors">
          <ProcessingErrorsStrip rows={errors.rows} total={errors.total} />
        </SectionErrorBoundary>
      </div>
      <div style={{ marginTop: 32 }}>
        <SectionCard title="Came back" about="Blocked names and sites that appeared again. Keep them blocked or let them through.">
          <SectionErrorBoundary label="what came back">
            <Suspense fallback={<LoadingBlock rows={2} />}>
              <CameBackSection limit={10} />
            </Suspense>
          </SectionErrorBoundary>
        </SectionCard>
      </div>
    </>
  );
}
