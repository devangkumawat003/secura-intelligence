"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { DataTable, EmptyState, LinkButton, type Column } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { HiddenCrmLine, type CrmSystem } from "@/modules/crm";
import { AppLink } from "@/shared/ui/app-link";
import { INBOX_WORDS, PRIORITY_WORDS, SUGGESTION_WORDS, V7_ACCOUNT_WORDS } from "@/shared/ui/words";
import { REVIEW_COUNT_WORDS } from "@/shared/ui/words-review-counts";
import { ALL_ITEMS, TODO_INTRO, TODO_PREVIEW_LIMIT, TODO_STEPS, type ReviewQueueRow, type TodoStep, type TodoStepMode } from "./steps";
import t from "./todo.module.css";

/** Page header: small eyebrow, H1 with a muted total, one-line intro. */
export function TodoHeader({ total }: { total: ReactNode }) {
  return (
    <header className={t.header}>
      <span className={k.small}>Today</span>
      <div className={t.titleRow}>
        <h1 className={k.headline}>To do</h1>
        {total}
      </div>
      <p className={`${k.muted} ${t.intro}`}>{TODO_INTRO}</p>
    </header>
  );
}

/** The muted "n waiting" next to the H1. */
export function TodoTotal({ total }: { total: number }) {
  return <span className={t.count}>{total === 0 ? "nothing waiting" : `${total} waiting`}</span>;
}

/** Steps inside All items go back to All items; top sections back to the page. */
function hrefs(step: TodoStep) {
  const inAllItems = step.number !== undefined;
  return {
    all: `/todo?show=${step.id}#${step.id}`,
    fewer: inAllItems ? `/todo?show=all#${step.id}` : `/todo#${step.id}`,
  };
}

/**
 * One section or numbered step: heading with its count and the Show all /
 * Show fewer link, then the cards (`children`, streamed by the owning
 * module). `count` is null while the counts load.
 */
export function TodoStepFrame({
  step,
  count,
  mode,
  children,
}: {
  step: TodoStep;
  count: number | null;
  mode: TodoStepMode;
  children?: ReactNode;
}) {
  const links = hrefs(step);
  let link: ReactNode = null;
  if (count !== null && count > 0) {
    if (mode === "all") {
      link = <AppLink href={links.fewer}>Show fewer</AppLink>;
    } else if (mode === "collapsed") {
      link = <AppLink href={links.all}>Show</AppLink>;
    } else if (count > TODO_PREVIEW_LIMIT) {
      link = <AppLink href={links.all}>{`Show all (${count})`}</AppLink>;
    }
  }
  const numbered = step.number !== undefined;
  const Heading = numbered ? "h3" : "h2";

  return (
    <div className={t.frame}>
      <div className={t.stepHead}>
        <div className={t.stepTitle}>
          {numbered ? (
            <span className={t.stepNum} aria-hidden="true">
              {String(step.number)}
            </span>
          ) : null}
          <div style={{ minWidth: 0 }}>
            <div className={t.titleRow}>
              <Heading className={k.section}>{step.title}</Heading>
              {count === null ? null : count > 0 ? (
                <span className={t.count}>{count > 999 ? "999+" : count}</span>
              ) : (
                <span className={k.small}>All done</span>
              )}
            </div>
            <p className={k.small}>{step.about}</p>
          </div>
        </div>
        {link}
      </div>
      {mode === "collapsed" || children === undefined ? null : (
        <div className={t.indent} data-numbered={numbered ? "true" : undefined}>
          {children}
        </div>
      )}
    </div>
  );
}

const STEP_ANCHORS = new Set<string>(TODO_STEPS.map((s) => s.id));

/**
 * "All items" (collapsed by default): the old ① Read new pages ② Match names
 * ③ Check facts. Links from elsewhere still point at `/todo#read|match|check`:
 * when such an anchor arrives while All items is closed, open it on that step.
 */
export function AllItemsFrame({ open, total, children }: { open: boolean; total: number | null; children?: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    if (open) return;
    const hash = window.location.hash.slice(1);
    if (STEP_ANCHORS.has(hash)) router.replace(`/todo?show=${hash}#${hash}`);
  }, [open, router]);

  return (
    <div className={t.frame}>
      <div className={t.stepHead}>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className={t.titleRow}>
            <h2 className={k.section}>{ALL_ITEMS.title}</h2>
            {total !== null && total > 0 ? <span className={t.count}>{total > 999 ? "999+" : total}</span> : null}
          </div>
          <p className={k.small}>{ALL_ITEMS.about}</p>
        </div>
        <AppLink href={open ? "/todo#all" : "/todo?show=all#all"}>{open ? "Hide" : "Show"}</AppLink>
      </div>
      {open && children !== undefined ? <div className={t.allItems}>{children}</div> : null}
    </div>
  );
}

const REGION = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string | null): string | null {
  if (!code) return null;
  try {
    return REGION.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Agencies with changes: one row per agency, opens its review page. */
export function AgenciesWithChanges({
  rows,
  hiddenCount = 0,
  hiddenSystems = [],
  showCrm = false,
  dockCells,
}: {
  rows: readonly ReviewQueueRow[];
  hiddenCount?: number;
  hiddenSystems?: readonly CrmSystem[];
  showCrm?: boolean;
  /** Decision 30: "Dock at account" cells rendered on the server (accounts' `DockAtAccountCell`), by account id. */
  dockCells?: Readonly<Record<string, ReactNode>>;
}) {
  const hiddenLine = (
    <HiddenCrmLine
      count={hiddenCount}
      systems={hiddenSystems}
      showing={showCrm}
      showHref="/todo?showCrm=1#agencies"
      hideHref="/todo#agencies"
    />
  );
  if (rows.length === 0) {
    return (
      <div className={k.stack}>
        <EmptyState title="No agency has changes waiting">When new answers about an agency come in, the agency shows up here.</EmptyState>
        {hiddenLine}
      </div>
    );
  }
  return (
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
      {hiddenLine}
      <DataTable caption="Accounts with AI suggestions pending review" columns={agencyColumns(dockCells)} rows={[...rows]} rowKey={(r) => r.accountId} minWidth={900} />
    </div>
  );
}

const reviewHref = (r: ReviewQueueRow) => `/accounts/${r.accountId}/review`;

/** Decision 30: one row per account with changes, the kit table (Dock Radar 2.0's pattern). */
function agencyColumns(dockCells?: Readonly<Record<string, ReactNode>>): Column<ReviewQueueRow>[] {
  const cols: Column<ReviewQueueRow>[] = [
    {
      key: "account",
      header: V7_ACCOUNT_WORDS.columns.account,
      frozen: true,
      width: "280px",
      cell: (r) => <AppLink href={reviewHref(r)}>{r.name}</AppLink>,
    },
    { key: "country", header: V7_ACCOUNT_WORDS.columns.country, cell: (r) => countryName(r.country) ?? "—" },
  ];
  if (dockCells) cols.push({ key: "dock", header: V7_ACCOUNT_WORDS.columns.dock, cell: (r) => dockCells[r.accountId] ?? "—" });
  cols.push(
    { key: "pending", header: INBOX_WORDS.pendingReview, align: "right", cell: (r) => r.openAnswers.toLocaleString("en-GB") },
    { key: "qualification", header: PRIORITY_WORDS.columns.qualification, cell: (r) => (r.leadAnswers > 0 ? INBOX_WORDS.qualification.would : INBOX_WORDS.qualification.none) },
    { key: "flagged", header: SUGGESTION_WORDS.verdict.wrong, align: "right", cell: (r) => (r.flaggedAnswers > 0 ? r.flaggedAnswers.toLocaleString("en-GB") : "—") },
    {
      key: "actions",
      header: REVIEW_COUNT_WORDS.auto.cols.actions,
      cell: (r) => (
        <LinkButton href={reviewHref(r)} aria-label={`Check the changes for ${r.name}`}>
          Check changes
        </LinkButton>
      ),
    },
  );
  return cols;
}
