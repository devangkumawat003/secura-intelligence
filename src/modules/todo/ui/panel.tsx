// Server Components: the /todo page, account-first (P6d). It composes the
// sections owned by the evidence, claims and blocking modules and the review
// queue. Blade lives only in the client views.
import { Suspense, type ReactNode } from "react";
import {
  listNewAgencyCards,
  listUnassignedPages,
  MatchCards,
  MatchNamesSection,
  PasteUrlCard,
  ReadPagesSection,
  UnassignedPagesCards,
} from "@/modules/evidence/server";
import { CheckFactsSection } from "@/modules/claims/server";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { CameBackSection } from "@/modules/blocking/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { getTodoCounts, listAgenciesWithChanges } from "../server/queries";
import {
  allItemsOpen,
  parseShow,
  stepLimit,
  stepMode,
  stepVisible,
  todoTotal,
  TODO_SECTIONS,
  TODO_STEPS,
  type TodoSectionId,
  type TodoStep,
  type TodoStepId,
} from "./steps";
import { AgenciesWithChanges, AllItemsFrame, TodoHeader, TodoStepFrame, TodoTotal } from "./todo-view";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const SECTION_STYLE = { marginTop: 40, scrollMarginTop: 24 } as const;

function section(id: TodoSectionId): TodoStep {
  const s = TODO_SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Unknown To do section ${id}`);
  return s;
}

/** Error-boundary label per section ("Could not load …"). */
const ERROR_LABELS: Record<TodoSectionId | TodoStepId, string> = {
  agencies: "agencies with changes",
  "new-agencies": "new agencies",
  unassigned: "unassigned pages",
  "came-back": "what came back",
  read: "new pages",
  match: "names to match",
  check: "facts to check",
};

async function HeaderTotal() {
  return <TodoTotal total={todoTotal(await getTodoCounts())} />;
}

async function modeFor(id: TodoSectionId | TodoStepId, searchParams: SearchParams) {
  const params = await searchParams;
  return stepMode(id, parseShow(params.show));
}

// ------------------------------------------------------------ top sections

/** Decision 30: the "Dock at account" cell per account, rendered here (server) for the client table. */
export async function dockCellsFor(accountIds: readonly string[]): Promise<Record<string, ReactNode>> {
  const ids = [...new Set(accountIds)];
  const docks = await getDockSummaries(ids);
  return Object.fromEntries(ids.map((id) => [id, <DockAtAccountCell key={id} dock={docks.get(id)} />]));
}

async function AgenciesBody({ searchParams }: { searchParams: SearchParams }) {
  const step = section("agencies");
  const mode = await modeFor(step.id, searchParams);
  const showCrm = (await searchParams).showCrm === "1";
  const { rows, total, hiddenCount, hiddenSystems } = await listAgenciesWithChanges(stepLimit(mode), { showCrm });
  const dockCells = await dockCellsFor(rows.map((r) => r.accountId));
  return (
    <TodoStepFrame step={step} count={total} mode={mode}>
      <AgenciesWithChanges rows={rows} hiddenCount={hiddenCount} hiddenSystems={hiddenSystems} showCrm={showCrm} dockCells={dockCells} />
    </TodoStepFrame>
  );
}

async function NewAgenciesBody({ searchParams }: { searchParams: SearchParams }) {
  const step = section("new-agencies");
  const mode = await modeFor(step.id, searchParams);
  const { cards, total } = await listNewAgencyCards(stepLimit(mode));
  return (
    <TodoStepFrame step={step} count={total} mode={mode}>
      <MatchCards cards={cards} variant="new-agency" />
    </TodoStepFrame>
  );
}

async function UnassignedBody({ searchParams }: { searchParams: SearchParams }) {
  const step = section("unassigned");
  const mode = await modeFor(step.id, searchParams);
  const { rows, total, capped } = await listUnassignedPages(stepLimit(mode));
  return (
    <TodoStepFrame step={step} count={total} mode={mode}>
      <UnassignedPagesCards rows={rows} capped={capped} />
    </TodoStepFrame>
  );
}

const TOP_BODIES: Record<Exclude<TodoSectionId, "came-back">, (props: { searchParams: SearchParams }) => Promise<ReactNode>> = {
  agencies: AgenciesBody,
  "new-agencies": NewAgenciesBody,
  unassigned: UnassignedBody,
};

/** A top section: its heading streams with its data; an error shows in its place. */
function TopSection({ id, searchParams }: { id: Exclude<TodoSectionId, "came-back">; searchParams: SearchParams }) {
  const Body = TOP_BODIES[id];
  return (
    <section id={id} style={SECTION_STYLE}>
      <SectionErrorBoundary label={ERROR_LABELS[id]}>
        <Suspense
          fallback={
            <TodoStepFrame step={section(id)} count={null} mode="preview">
              <LoadingBlock />
            </TodoStepFrame>
          }
        >
          <Body searchParams={searchParams} />
        </Suspense>
      </SectionErrorBoundary>
    </section>
  );
}

/** Came back: only while something blocked turned up again; its anchor streams with it. */
async function CameBack({ searchParams }: { searchParams: SearchParams }) {
  const step = section("came-back");
  const counts = await getTodoCounts();
  if (!stepVisible(step, counts)) return null;
  const mode = await modeFor(step.id, searchParams);
  return (
    <section id={step.id} style={SECTION_STYLE}>
      <TodoStepFrame step={step} count={counts.cameBack} mode={mode}>
        <SectionErrorBoundary label={ERROR_LABELS[step.id]}>
          <Suspense fallback={<LoadingBlock />}>
            <CameBackSection limit={stepLimit(mode)} />
          </Suspense>
        </SectionErrorBoundary>
      </TodoStepFrame>
    </section>
  );
}

// --------------------------------------------------------------- All items

const STEP_SECTIONS: Record<TodoStepId, (props: { limit: number }) => ReactNode | Promise<ReactNode>> = {
  read: ReadPagesSection,
  match: MatchNamesSection,
  check: CheckFactsSection,
};

/** All items, open: the three numbered steps as before (power use). */
async function AllItems({ searchParams }: { searchParams: SearchParams }) {
  const [params, counts] = await Promise.all([searchParams, getTodoCounts()]);
  const show = parseShow(params.show);
  const open = allItemsOpen(show);
  return (
    <AllItemsFrame open={open} total={counts.unread + counts.resolve + counts.signals}>
      {open
        ? TODO_STEPS.map((step) => {
            const mode = stepMode(step.id, show);
            const Section = STEP_SECTIONS[step.id];
            return (
              <section key={step.id} id={step.id} style={{ scrollMarginTop: 24 }}>
                <TodoStepFrame step={step} count={counts[step.countKey]} mode={mode}>
                  {mode === "collapsed" ? undefined : (
                    <SectionErrorBoundary label={ERROR_LABELS[step.id]}>
                      <Suspense fallback={<LoadingBlock />}>
                        <Section limit={stepLimit(mode)} />
                      </Suspense>
                    </SectionErrorBoundary>
                  )}
                </TodoStepFrame>
              </section>
            );
          })
        : undefined}
    </AllItemsFrame>
  );
}

/**
 * The To do inbox, account-first: header, "Add a page", then Agencies with
 * changes → New agencies → Unassigned pages → Came back (only while
 * something waits) → All items (collapsed; the old three steps). Anchors of
 * the top sections and #all are in the static shell; old links to
 * #read / #match / #check open All items on that step (client side).
 */
export function TodoPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <>
      <TodoHeader
        total={
          <Suspense fallback={null}>
            <HeaderTotal />
          </Suspense>
        }
      />
      <PasteUrlCard />
      <TopSection id="agencies" searchParams={searchParams} />
      <TopSection id="new-agencies" searchParams={searchParams} />
      <TopSection id="unassigned" searchParams={searchParams} />
      <Suspense fallback={null}>
        <CameBack searchParams={searchParams} />
      </Suspense>
      <section id="all" style={SECTION_STYLE}>
        <SectionErrorBoundary label="all items">
          <Suspense fallback={<AllItemsFrame open={false} total={null} />}>
            <AllItems searchParams={searchParams} />
          </Suspense>
        </SectionErrorBoundary>
      </section>
    </>
  );
}
