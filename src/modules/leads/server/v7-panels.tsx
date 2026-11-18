import "server-only";
import Link from "next/link";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { AutoQualifiedLine, getPendingAutoQualified, type PendingAutoQualified } from "@/modules/accounts/server";
import { CRM_STATUS_WORDS } from "@/modules/crm";
import {
  ClearFiltersButton,
  DataTable,
  EmptyState,
  EvidenceLine,
  FilterBar,
  formatDay,
  KanbanBoard,
  listParams,
  Muted,
  PageHeader,
  Pager,
  QuickViews,
  Small,
  Stack,
  Tabs,
  Tag,
  TextLink,
  type BoardColumn,
  type Column,
} from "@/shared/kit";
import { countryName, getScopeCountry, listScopeCountries } from "@/shared/shell/scope";
import { LEAD_WORDS, PRIORITY_WORDS, V7_LEAD_WORDS as W } from "@/shared/ui/words";
import { LEAD_STATES, type BoardColumnKey, type LeadState } from "../rules/board-column";
import type { LeadMissingPart } from "../rules/qualification";
import { DisqualifyButton, QualifyButton, type QualifyChoice } from "../ui/v7-lead-actions";
import { canQualifyLeads, getLeadBoard, listLeads, type LeadBoardRow, type LeadListRow } from "./board";
import { getLeadsPage } from "./queries";

type SP = Record<string, string | string[] | undefined>;

const accountLine = (r: { agencyType: string | null; countryCode: string | null }) =>
  [r.agencyType ? (AGENCY_TYPE_LABELS as Record<string, string>)[r.agencyType] ?? null : null, r.countryCode ? countryName(r.countryCode) : null].filter(Boolean).join(", ");

const missingWord = (m: readonly LeadMissingPart[]) => (m.length === 0 ? W.missing.nothing : m.map((p) => W.missing[p]).join(", "));
const crmWord = (s: "argus" | "flytforce") => W.crm[s];

function ViewToggle({ board, lp }: { board: boolean; lp: ReturnType<typeof listParams> }) {
  const list = lp.href({ view: lp.get("view") === "board" ? null : lp.get("view") || null });
  const boardHref = "/leads?view=board";
  return <Tabs label={W.viewToggle.label} items={[{ label: W.viewToggle.list, href: board ? "/leads" : list }, { label: W.viewToggle.board, href: boardHref }]} active={board ? boardHref : list} />;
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
  if (r.deal) return <Muted>{W.withSales(crmWord(r.deal.system))}</Muted>;
  if (r.leadState === "disqualified")
    return <Muted>{W.disqualifiedOn(r.disqualifyReason ? LEAD_WORDS.disqualify[r.disqualifyReason] : "", formatDay(r.disqualifiedAt))}</Muted>;
  return (
    <Stack gap={1}>
      {r.next && !(r.next.kind === "qualify" && !canQualify) ? <TextLink href={r.next.href}>{PRIORITY_WORDS.actions[r.next.kind]}</TextLink> : r.next ? <span>{PRIORITY_WORDS.actions[r.next.kind]}</span> : <Muted>{PRIORITY_WORDS.noNextAction}</Muted>}
      {r.leadState === "mql" && r.leadId && canQualify ? <DisqualifyButton leadId={r.leadId} accountName={r.name} /> : null}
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

function columns(canQualify: boolean, auto: Map<string, PendingAutoQualified>): Column<LeadListRow>[] {
  return [
    {
      key: "account",
      header: W.columns.account,
      cell: (r) => (
        <Stack gap={1}>
          <Link href={`/accounts/${r.accountId}`} style={{ fontWeight: 600, textDecoration: "none" }}>
            {r.name}
          </Link>
          <Small>{accountLine(r)}</Small>
          {r.leadState === "mql" && r.qualifiedAt ? <Small>{W.mqlSince(formatDay(r.qualifiedAt))}</Small> : null}
          <AutoLine r={r} a={r.leadState === "mql" && r.leadId ? auto.get(r.leadId) : undefined} canQualify={canQualify} />
        </Stack>
      ),
    },
    { key: "tier", header: W.columns.tier, cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{W.tier(r.tier, r.score)}</span> },
    { key: "evidence", header: W.columns.evidence, cell: (r) => <EvidenceLine value={r.evidence} /> },
    { key: "missing", header: W.columns.missing, help: W.help.missing, cell: (r) => (r.leadState === "mql" ? W.missing.nothing : missingWord(r.missing)) },
    { key: "next", header: W.columns.next, help: W.help.next, cell: (r) => <NextStep r={r} canQualify={canQualify} /> },
    { key: "owner", header: W.columns.owner, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{r.ownerName ?? <Muted>{W.noOwner}</Muted>}</span> },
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
  const [list, countries, canQualify] = await Promise.all([
    listLeads({ scopeCountry: scope, view, country: lp.get("country"), owner: lp.get("owner"), tier: lp.get("tier"), q: lp.get("q"), offset: lp.offset, limit: lp.pageSize }),
    listScopeCountries(),
    canQualifyLeads(),
  ]);
  const candidateIds = new Set<string>();
  if (canQualify && list.counts.candidate > 0) {
    // Candidates of the whole scope (not only this page) can be qualified.
    const all = await listLeads({ scopeCountry: scope, view: "candidate", country: "", owner: "", tier: "", q: "", offset: 0, limit: 200 });
    for (const r of all.rows) candidateIds.add(r.accountId);
  }
  const [choices, auto] = await Promise.all([
    canQualify ? qualifyChoices(candidateIds) : Promise.resolve([]),
    // MQLs the Auto-accept job qualified and nobody kept or undid yet (owner decision 23, board V8_Leads).
    getPendingAutoQualified(list.rows.flatMap((r) => (r.leadState === "mql" && r.leadId ? [r.leadId] : []))),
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
      <QuickViews
        items={LEAD_STATES.map((s) => ({ label: W.quickViews[s], href: lp.href({ view: view === s ? null : s, show: null }), count: list.counts[s], active: view === s }))}
      />
      <p style={{ margin: 0 }}>{W.summary(list.counts.mql, list.counts.one_step_away, list.counts.candidate)}</p>
      <FilterBar
        keep={["view", "show"]}
        selects={[
          ...(scope ? [] : [{ name: "country", label: W.filters.country, options: countries.map((c) => ({ value: c.code, label: c.name })) }]),
          { name: "owner", label: W.filters.owner, options: list.ownerOptions },
          { name: "tier", label: W.filters.tier, options: Object.entries(W.tierOptions).map(([value, label]) => ({ value, label })) },
        ]}
        search={{ label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
      />
      <DataTable
        caption={W.title}
        rows={list.rows}
        rowKey={(r) => r.accountId}
        columns={columns(canQualify, auto)}
        empty={filtered ? <EmptyState title={W.empty} action={<ClearFiltersButton keep={["view", "show"]} />} /> : <EmptyState title={W.emptyAll} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={list.total} hrefFor={(p) => lp.href({ page: p })} sortNote={W.sortNote} />}
        howToRead={W.howToRead}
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
  const { columns } = await getLeadBoard(scope);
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
