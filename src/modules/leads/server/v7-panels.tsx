import "server-only";
import { parseSegment } from "@/shared/segment";
import Link from "next/link";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { AutoQualifiedLine, DockAtAccountCell, getApproachableContacts, getDockSummaries, getPendingAutoQualified, type PendingAutoQualified } from "@/modules/accounts/server";
import { contactStatusWord, isContactStatus } from "@/modules/champions";
import type { DockSummary } from "@/modules/claims";
import { CRM_STATUS_WORDS } from "@/modules/crm";
import {
  CellSub,
  ClearFiltersButton,
  DataTable,
  EmptyState,
  FilterBar,
  formatDay,
  KanbanBoard,
  listParams,
  Muted,
  PageHeader,
  Pager,
  QuickViews,
  SegmentTabs,
  Small,
  Stack,
  Tabs,
  Tag,
  TextLink,
  parseSort,
  tableSort,
  type BoardColumn,
  type Column,
} from "@/shared/kit";
import { countryName, getScopeCountry, listScopeCountries } from "@/shared/shell/scope";
import { LEAD_WORDS, PRIORITY_WORDS, V7_ACCOUNT_WORDS as ACCOUNT_WORDS, V7_LEAD_WORDS as W } from "@/shared/ui/words";
import { LEAD_STATES, type BoardColumnKey, type LeadState } from "../rules/board-column";
import type { LeadMissingPart } from "../rules/qualification";
import { DisqualifyButton, QualifyButton, UndoDisqualifyButton, type QualifyChoice } from "../ui/v7-lead-actions";
import { LEAD_SORT_KEYS, canQualifyLeads, getLeadBoard, listLeadIds, listLeads, type LeadBoardRow, type LeadListRow, type LeadSortKey } from "./board";
import { getLeadsPage } from "./queries";

type SP = Record<string, string | string[] | undefined>;

const accountLine = (r: { agencyType: string | null; countryCode: string | null }) =>
  [r.agencyType ? (AGENCY_TYPE_LABELS as Record<string, string>)[r.agencyType] ?? null : null, r.countryCode ? countryName(r.countryCode) : null].filter(Boolean).join(", ");

const missingWord = (m: readonly LeadMissingPart[]) => (m.length === 0 ? W.missing.nothing : m.map((p) => W.missing[p]).join(", "));
const crmWord = (s: "argus" | "flytforce") => W.crm[s];

function ViewToggle({ board, lp }: { board: boolean; lp: ReturnType<typeof listParams> }) {
  const list = lp.href({ view: lp.get("view") === "board" ? null : lp.get("view") || null });
  // S-local-107: the DFR / SSP tab stays when switching between List and Board.
  const seg = lp.get("seg");
  const boardHref = seg ? `/leads?view=board&seg=${encodeURIComponent(seg)}` : "/leads?view=board";
  const listHref = seg ? `/leads?seg=${encodeURIComponent(seg)}` : "/leads";
  return <Tabs label={W.viewToggle.label} items={[{ label: W.viewToggle.list, href: board ? listHref : list }, { label: W.viewToggle.board, href: boardHref }]} active={board ? boardHref : list} />;
}

/** The Qualify modal's choices: candidates in scope, each with its dock fact and approachable contacts. */
async function qualifyChoices(candidateIds: Set<string>): Promise<QualifyChoice[]> {
  if (candidateIds.size === 0) return [];
  const page = await getLeadsPage();
  return page.candidates
    .filter((c) => candidateIds.has(c.accountId) && c.dock)
    .map((c) => ({
      accountId: c.accountId,
      name: c.name,
      // `dock` is checked non-null in the filter above.
      dock: { claimId: c.dock?.claimId ?? "", sentence: c.dock?.sentence ?? "" },
      contacts: c.champions.filter((p) => p.approachable).map((p) => ({ championId: p.championId, name: p.name, title: p.title, email: p.email })),
    }))
    .filter((c) => c.contacts.length > 0);
}

function NextStep({ r, canQualify }: { r: LeadListRow; canQualify: boolean }) {
  if (r.deal)
    return (
      <span title={W.withSales(crmWord(r.deal.system))} style={{ whiteSpace: "nowrap" }}>
        <Muted>{W.withSalesShort(crmWord(r.deal.system))}</Muted>
      </span>
    );
  if (r.leadState === "disqualified")
    return (
      <Stack gap={1}>
        <Muted>{W.disqualifiedOn(r.disqualifyReason ? LEAD_WORDS.disqualify[r.disqualifyReason] : "", formatDay(r.disqualifiedAt))}</Muted>
        {canQualify && r.leadId && r.disqualifyReason !== "undone" ? <UndoDisqualifyButton leadId={r.leadId} accountName={r.name} /> : null}
      </Stack>
    );
  return (
    <Stack gap={1}>
      {r.next && !(r.next.kind === "qualify" && !canQualify) ? <TextLink href={r.next.href}>{PRIORITY_WORDS.actions[r.next.kind]}</TextLink> : r.next ? <span>{PRIORITY_WORDS.actions[r.next.kind]}</span> : <Muted>{PRIORITY_WORDS.noNextAction}</Muted>}
      {r.leadState === "mql" && r.leadId && canQualify ? <DisqualifyButton leadId={r.leadId} accountName={r.name} /> : null}
      {r.leadState !== "mql" && canQualify ? <DisqualifyButton accountId={r.accountId} accountName={r.name} /> : null}
    </Stack>
  );
}

/** "Qualified automatically, <day>" + Undo while the MQL is pending review (board V8_Leads). */
function AutoLine({ r, a, canQualify }: { r: LeadListRow; a: PendingAutoQualified | undefined; canQualify: boolean }) {
  if (!a) return null;
  return (
    <AutoQualifiedLine
      day={formatDay(a.acceptedAt ?? r.qualifiedAt)}
      undo={canQualify ? { accountId: a.accountId, batchId: a.batchId, leadId: a.leadId, accountName: r.name } : null}
    />
  );
}

function columns(
  canQualify: boolean,
  auto: Map<string, PendingAutoQualified>,
  docks: Map<string, DockSummary>,
  contacts: Awaited<ReturnType<typeof getApproachableContacts>>,
  showMissing: boolean,
): Column<LeadListRow>[] {
  // Decision 30 (23 Nov 2026): a lead reads like its Accounts row (Docks, Dock, Tier), with the contact that
  // qualifies it named; Evidence leaves (every MQL already has a Verified DJI dock).
  return [
    {
      key: "account",
      header: W.columns.account,
      frozen: true,
      width: "300px",
      cell: (r) => (
        <>
          <Link href={`/accounts/${r.accountId}`} style={{ fontWeight: 500, textDecoration: "none" }}>
            {r.name}
          </Link>
          <CellSub>{accountLine(r)}</CellSub>
          <AutoLine r={r} a={r.leadState === "mql" && r.leadId ? auto.get(r.leadId) : undefined} canQualify={canQualify} />
        </>
      ),
    },
    { key: "dock", header: ACCOUNT_WORDS.columns.dock, sortable: false, cell: (r) => <DockAtAccountCell dock={docks.get(r.accountId)} /> },
    {
      key: "tier",
      header: W.columns.tier,
      cell: (r) => (
        // Tier only: since decision 25 there are two scores (Fit, Intent), shown on the account's Score card.
        <span style={{ whiteSpace: "nowrap" }}>{W.tierShort(r.tier)}</span>
      ),
    },
    {
      key: "contact",
      header: W.columns.contact,
      sortable: false,
      cell: (r) => {
        const c = contacts.get(r.accountId);
        if (!c) return <Muted>{ACCOUNT_WORDS.notFoundYet}</Muted>;
        return (
          <>
            <Link href={`/contacts/${c.personId}`}>{c.name}</Link>{" "}
            {c.status && isContactStatus(c.status) ? <Tag tone="contacts">{contactStatusWord(c.status)}</Tag> : null}
            {c.title ? <CellSub>{c.title}</CellSub> : null}
          </>
        );
      },
    },
    ...(showMissing
      ? [{ key: "missing", header: W.columns.missing, help: W.help.missing, sortable: false, cell: (r: LeadListRow) => (r.leadState === "mql" ? W.missing.nothing : missingWord(r.missing)) }]
      : []),
    { key: "next", header: W.columns.next, help: W.help.next, sortable: false, cell: (r) => <NextStep r={r} canQualify={canQualify} /> },
    {
      key: "since",
      header: W.columns.mqlSince,
      sortable: false,
      cell: (r) => (r.leadState === "mql" && r.qualifiedAt ? <span style={{ whiteSpace: "nowrap" }}>{formatDay(r.qualifiedAt)}</span> : <Muted>—</Muted>),
    },
    // Owner column removed (owner, 18 Nov 2026: "we will add it later if needed").
  ];
}

const isState = (v: string): v is LeadState => (LEAD_STATES as readonly string[]).includes(v);

/** `/leads` (boards V7_Leads and V7_LeadsBoard). `?view=board` shows the board. Render inside <Suspense>. */
export async function LeadsV7Panel({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/leads", searchParams);
  if (lp.get("view") === "board") return <LeadsBoard lp={lp} />;
  const scope = await getScopeCountry();
  const v = lp.get("view");
  // Legacy `?show=all` (P7 Leads page) keeps its meaning: every row, disqualified included.
  const view = isState(v) ? v : lp.get("show") === "all" ? "all" : "open";
  const sort = parseSort(lp, LEAD_SORT_KEYS, { key: "tier", dir: "asc" });
  const segment = parseSegment(lp.get("seg"));
  const [list, countries, canQualify] = await Promise.all([
    listLeads({
      scopeCountry: scope,
      view,
      country: lp.get("country"),
      owner: lp.get("owner"),
      tier: lp.get("tier"),
      q: lp.get("q"),
      offset: lp.offset,
      limit: lp.pageSize,
      sort: { key: sort.key as LeadSortKey, dir: sort.dir }, // parseSort only returns LEAD_SORT_KEYS
      segment,
    }),
    listScopeCountries(),
    canQualifyLeads(),
  ]);
  // Candidates of the whole scope (every one, not only this page or the first 200) can be qualified.
  const candidateIds = new Set(canQualify && list.counts.candidate > 0 ? await listLeadIds(scope, "candidate") : []);
  const pageIds = list.rows.map((r) => r.accountId);
  const [choices, auto, docks, contacts] = await Promise.all([
    canQualify ? qualifyChoices(candidateIds) : Promise.resolve([]),
    // MQLs the Auto-accept job qualified and nobody kept or undid yet (owner decision 23, board V8_Leads).
    getPendingAutoQualified(list.rows.flatMap((r) => (r.leadState === "mql" && r.leadId ? [r.leadId] : []))),
    getDockSummaries(pageIds),
    getApproachableContacts(pageIds),
  ]);
  const filtered = Boolean(lp.get("country") || lp.get("owner") || lp.get("tier") || lp.get("q"));
  return (
    <Stack gap={4}>
      <PageHeader
        title={W.title}
        description={W.description}
        actions={
          <>
            <ViewToggle board={false} lp={lp} />
            {canQualify ? <QualifyButton choices={choices} /> : null}
          </>
        }
      />
      <SegmentTabs lp={lp} segment={segment} />
      <QuickViews
        items={LEAD_STATES.map((s) => ({ label: W.quickViews[s], href: lp.href({ view: view === s ? null : s, show: null }), count: list.counts[s], active: view === s }))}
      />
      <p style={{ margin: 0 }}>{W.summary(list.counts.mql, list.counts.one_step_away, list.counts.candidate)}</p>
      <FilterBar
        keep={["view", "show", "seg"]}
        selects={[
          ...(scope ? [] : [{ name: "country", label: W.filters.country, options: countries.map((c) => ({ value: c.code, label: c.name })) }]),
          { name: "tier", label: W.filters.tier, options: Object.entries(W.tierOptions).map(([value, label]) => ({ value, label })) },
        ]}
        search={{ label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
      />
      <DataTable
        caption={W.title}
        rows={list.rows}
        rowKey={(r) => r.accountId}
        columns={columns(canQualify, auto, docks, contacts, view !== "mql")}
        minWidth={1200}
        sort={tableSort(lp, sort)}
        empty={filtered ? <EmptyState title={W.empty} action={<ClearFiltersButton keep={["view", "show", "seg"]} />} /> : <EmptyState title={W.emptyAll} />}
        foot={
          <Pager
            page={lp.page}
            pageSize={lp.pageSize}
            total={list.total}
            hrefFor={(p) => lp.href({ page: p })}
            sortNote={sort.key === "tier" && sort.dir === "asc" ? W.sortNote : W.sortedBy(sort.key === "account" ? W.columns.account : W.columns.tier, sort.dir)}
          />
        }
        howToRead={[
          { term: "Account", text: "The agency, its type and country. An MQL shows the day it was qualified; one the Auto-accept job qualified says so, with Undo until a person keeps or undoes it." },
          { term: "Tier", text: "Tier 1 when Fit and Intent both reach the cut-off (60), Tier 2 when one of them does, Tier 3 when neither does. The score under it is the average of Fit and Intent, from 0 to 100; the list sorts by tier, then score." },
          { term: "Evidence", text: "The best evidence word among the account's own DJI dock facts; a word set by hand wins." },
          { term: "Missing", text: "What the account still needs to be an MQL: a Verified DJI dock of its own at Pilot, Deployed or Expanded with proof from the last 24 months, an approachable champion, or Tier 1 or 2. An approachable champion is a Champion or Decision maker whose role was confirmed in the last 12 months, with no opted-out email and the agency not on the suppression list; no email is needed." },
          { term: "Next step", text: "One suggested step worked out from what is missing; nothing runs until you click it. Only an approver or admin can qualify or disqualify an MQL, and disqualifying needs a reason. A disqualified row shows the reason and the day." },
        ]}
      />
    </Stack>
  );
}

const BOARD_SHOWN = 6;
const ON_BOARD: BoardColumnKey[] = ["researching", "ready_to_contact", "in_outreach", "replied", "meeting_booked", "handed_to_sales"];
type Card = LeadBoardRow & { event: string | null; more?: number };

function BoardCard({ c }: { c: Card }) {
  if (c.more !== undefined) return <TextLink href="/leads">{W.board.more(c.more)}</TextLink>;
  const needs = c.leadState === "mql" ? null : c.missing.map((m) => W.needs[m]).join(", ");
  return (
    <Stack gap={1}>
      <Link href={`/accounts/${c.accountId}`} style={{ fontWeight: 600, textDecoration: "none" }}>
        {c.name}
      </Link>
      <Small>{[c.countryCode ? countryName(c.countryCode) : null, W.tierShort(c.tier), needs || null].filter(Boolean).join(" · ")}</Small>
      {c.deal ? <Small>{W.board.dealStage(crmWord(c.deal.system), (CRM_STATUS_WORDS as Record<string, string>)[c.deal.status ?? ""] ?? c.deal.status ?? "")}</Small> : null}
      {c.event ? (
        <span>
          <Tag>{c.event}</Tag>
        </span>
      ) : null}
    </Stack>
  );
}

async function LeadsBoard({ lp }: { lp: ReturnType<typeof listParams> }) {
  const scope = await getScopeCountry();
  const segment = parseSegment(lp.get("seg"));
  const { columns } = await getLeadBoard(scope, segment);
  const cols: BoardColumn<Card>[] = ON_BOARD.map((k) => {
    const items: Card[] = columns[k].slice(0, BOARD_SHOWN);
    if (columns[k].length > BOARD_SHOWN) items.push({ ...(columns[k][BOARD_SHOWN] as Card), accountId: `more-${k}`, more: columns[k].length - BOARD_SHOWN });
    return {
      key: k,
      title: W.board.columns[k],
      note: columns[k].length === 0 ? (W.board.empty as Record<string, string>)[k] : k === "handed_to_sales" ? W.board.handedNote : undefined,
      items,
    };
  });
  return (
    <Stack gap={4}>
      <PageHeader title={W.title} description={W.boardDescription} actions={<ViewToggle board lp={lp} />} />
      <SegmentTabs lp={lp} segment={segment} />
      <KanbanBoard columns={cols} card={(c) => <BoardCard c={c} />} itemKey={(c) => c.accountId} emptyText="" minColumnWidth={168} />
      <Small>
        {columns.not_now.length > 0 ? (
          <Link href="/leads?view=disqualified">{W.board.notNow(columns.not_now.length)}</Link>
        ) : (
          W.board.notNow(columns.not_now.length)
        )}
      </Small>
    </Stack>
  );
}
