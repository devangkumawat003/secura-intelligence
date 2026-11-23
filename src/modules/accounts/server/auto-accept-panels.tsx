import "server-only";
import Link from "next/link";
import { AiMark, Card, CellSub, CountBadge, DataTable, EmptyState, ExpandLink, LinkButton, NameCell, Num, Pager, Small, Stack, Tag, formatDay, type Column, type SubRow, type Tone } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { countryName } from "@/shared/shell/scope";
import { AUTO_ACCEPT_WORDS as W } from "@/shared/ui/words";
import { REVIEW_COUNT_WORDS as RW } from "@/shared/ui/words-review-counts";
import { KeepAllButton, KeepItemButton, UndoAllButton, UndoItemButton } from "../ui/auto-accept";
import { groupAutoAcceptItems } from "../rules/auto-accept-groups";
import { getPendingAutoAccept, listAutoAcceptAccounts, type AutoAcceptItem, type AutoAcceptItemKind, type PendingReviewRow } from "./auto-accept-queries";

/**
 * Owner decision 23 screens (S-local-51): the account record's "Added automatically" card (board V8_AccOverview)
 * and the Pending review page (board V8_PendingReview). Server Components; render inside <Suspense>.
 */

/** Kind tag colours as on the boards: Fact accounts, Contact status and MQL leads, Email contacts. */
const KIND_TONE: Record<AutoAcceptItemKind, Tone> = {
  fact: "accounts",
  contact_status: "leads",
  email: "contacts",
  employment: "contacts",
  name: "accounts",
  lead: "leads",
};

const KindTag = ({ kind }: { kind: AutoAcceptItemKind }) => <Tag tone={KIND_TONE[kind]}>{W.kinds[kind]}</Tag>;

function SourceLine({ item }: { item: AutoAcceptItem }) {
  const day = formatDay(item.source?.date ?? item.acceptedAt);
  return (
    <Small>
      <AiMark />{" "}
      {item.source ? (
        <>
          <Link href={`/pages/${item.source.itemId}`}>{item.source.host ?? item.source.url}</Link>
          {day ? `, ${day}` : ""}
        </>
      ) : (
        [W.jobName, day].filter(Boolean).join(", ")
      )}
    </Small>
  );
}

const rowStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "var(--s3)",
  flexWrap: "wrap",
  padding: "var(--s3) 0",
  borderTop: "1px solid var(--hairline)",
} as const;

/**
 * "Added automatically" (owner decision 23), grouped by fact (decision 30): one row per fact with its sources, and
 * one Keep or Undo for all its items. `compact` (the account record): one line with Review, Keep all and Undo all;
 * the rows are on the account's review page (`?view=auto`). Hidden when nothing is pending.
 */
export async function AddedAutomaticallyCard({ accountId, accountName, compact = false }: { accountId: string; accountName: string; compact?: boolean }) {
  const batches = await getPendingAutoAccept(accountId);
  const items = batches.flatMap((b) => b.items.filter((i) => i.reviewState === "pending"));
  if (items.length === 0) return null;
  const groups = groupAutoAcceptItems(items);
  const days = [...new Set(batches.filter((b) => b.items.some((i) => i.reviewState === "pending")).map((b) => b.createdAt))]
    .sort()
    .map((d) => formatDay(d))
    .filter((d, i, all) => all.indexOf(d) === i);
  const allButtons = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s3)", flexWrap: "wrap" }}>
      {compact ? <LinkButton href={`/accounts/${accountId}/review?view=auto`}>{W.review}</LinkButton> : null}
      <UndoAllButton accountId={accountId} />
      <KeepAllButton accountId={accountId} accountName={accountName} />
    </span>
  );
  if (compact)
    return (
      <section aria-label={W.title} style={{ ...rowStyle, borderTop: 0, background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: "var(--radius-card)", padding: "var(--s3) var(--s5)" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap" }}>
          <AiMark />
          <span style={{ fontWeight: 500 }}>{W.factsLine(groups.length, items.length)}</span>
          <Small>{W.fromRuns(days)}</Small>
        </span>
        {allButtons}
      </section>
    );
  return (
    <div>
      <Card title={W.title} icon={<Icon name="ask" size={16} />} label={W.title} action={allButtons}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)" }}>
          <CountBadge value={groups.length} />
          <Small>
            {W.factsLine(groups.length, items.length)}, {W.fromRuns(days)}
          </Small>
        </span>
        <div>
          {groups.map((g) => {
            const refs = g.items.map((i) => ({ accountId, batchId: i.batchId, kind: i.kind, refId: i.refId }));
            const label = `${W.kinds[g.kind]}: ${g.description}`;
            const only = g.items.length === 1 ? g.items[0] : undefined;
            return (
              <div key={g.key} style={rowStyle}>
                <Stack gap={1}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap", minWidth: 0 }}>
                    <KindTag kind={g.kind} />
                    <span style={{ fontWeight: 500, overflowWrap: "anywhere" }}>{g.description}</span>
                  </span>
                  {only ? (
                    <SourceLine item={only} />
                  ) : (
                    <Small>
                      <AiMark /> {W.sourcesLine(g.items.length, g.hosts)}
                      {g.newestDate ? `, newest ${formatDay(g.newestDate)}` : ""}
                    </Small>
                  )}
                </Stack>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s3)" }}>
                  <KeepItemButton items={refs} label={label} />
                  <UndoItemButton items={refs} label={label} />
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

const C = RW.auto.cols;

function columns(openId: string | null, openHref: (id: string | null) => string): Column<PendingReviewRow>[] {
  return [
    {
      key: "account",
      header: C.account,
      frozen: true,
      width: "320px",
      cell: (r) => {
        const open = openId === r.accountId;
        return (
          <NameCell
            expand={
              <ExpandLink href={openHref(open ? null : r.accountId)} open={open}>
                {RW.auto.factsButton(r.facts ?? r.items)}
              </ExpandLink>
            }
          >
            <Link href={`/accounts/${r.accountId}`} style={{ fontWeight: 500, textDecoration: "none" }}>
              {r.accountName}
            </Link>
          </NameCell>
        );
      },
    },
    { key: "country", header: C.country, cell: (r) => (r.countryCode ? countryName(r.countryCode) : "—") },
    { key: "facts", header: C.facts, align: "right", cell: (r) => <Num>{(r.facts ?? r.items).toLocaleString("en-GB")}</Num> },
    { key: "items", header: C.items, align: "right", cell: (r) => <Num>{r.items.toLocaleString("en-GB")}</Num> },
    {
      key: "includes",
      header: C.includes,
      cell: (r) => (
        <span style={{ display: "inline-flex", gap: "var(--s1)", flexWrap: "wrap" }}>
          {r.kinds.map((k) => (
            <KindTag key={k} kind={k} />
          ))}
        </span>
      ),
    },
    { key: "newest", header: C.newest, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{formatDay(r.newestAt)}</span> },
    {
      key: "actions",
      header: C.actions,
      align: "right",
      cell: (r) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s3)", justifyContent: "flex-end", flexWrap: "wrap" }}>
          <KeepAllButton accountId={r.accountId} accountName={r.accountName} variant="text" />
        </span>
      ),
    },
  ];
}

/** The open account's grouped facts as child rows (decision 30): one row per fact, one Keep or Undo for its items. */
async function factRows(accountId: string): Promise<SubRow[]> {
  const batches = await getPendingAutoAccept(accountId);
  const items = batches.flatMap((b) => b.items.filter((i) => i.reviewState === "pending"));
  return groupAutoAcceptItems(items).map((g): SubRow => {
    const refs = g.items.map((i) => ({ accountId, batchId: i.batchId, kind: i.kind, refId: i.refId }));
    const label = `${W.kinds[g.kind]}: ${g.description}`;
    const only = g.items.length === 1 ? g.items[0] : undefined;
    const newest = g.newestDate ?? only?.acceptedAt ?? null;
    return {
      key: g.key,
      cells: {
        account: (
          <>
            <span style={{ overflowWrap: "anywhere" }}>{g.description}</span>
            <CellSub>
              {only ? (
                <SourceLine item={only} />
              ) : (
                <>
                  <AiMark /> {W.sourcesLine(g.items.length, g.hosts)}
                </>
              )}
            </CellSub>
          </>
        ),
        items: g.items.length > 1 ? <Num>{g.items.length.toLocaleString("en-GB")}</Num> : undefined,
        includes: <KindTag kind={g.kind} />,
        newest: newest ? <span style={{ whiteSpace: "nowrap" }}>{formatDay(newest)}</span> : undefined,
        actions: (
          <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s3)", justifyContent: "flex-end" }}>
            <KeepItemButton items={refs} label={label} />
            <UndoItemButton items={refs} label={label} />
          </span>
        ),
      },
    };
  });
}

/**
 * Review queue › Added automatically (S-local-80; was the `/pending-review` page, board V8_PendingReview): accounts in
 * the Scope country with items nobody has kept or undone, most items first, 50 a page. Keep all asks first.
 * Decision 30: one row per account with "N facts ▾" (`?open=<accountId>`); only the open account's items are read,
 * shown as child rows grouped by fact with one Keep or Undo each.
 */
export async function AddedAutomaticallyTable({
  scope,
  page,
  pageSize,
  offset,
  hrefFor,
  openId = null,
  openHref,
}: {
  scope: string | null;
  page: number;
  pageSize: number;
  offset: number;
  hrefFor: (page: number) => string;
  openId?: string | null;
  openHref: (accountId: string | null) => string;
}) {
  const { rows, total } = await listAutoAcceptAccounts({ scope, offset, pageSize, countFacts: true });
  const open = openId && rows.some((r) => r.accountId === openId) ? openId : null;
  const sub = open ? await factRows(open) : [];
  return (
    <DataTable
      title={W.page.tableTitle}
      icon={<Icon name="accounts" size={16} />}
      caption={RW.tabs.auto}
      rows={rows}
      rowKey={(r) => r.accountId}
      columns={columns(open, openHref)}
      subRows={(r) => (r.accountId === open ? sub : null)}
      minWidth={980}
      empty={<EmptyState title={RW.auto.empty} />}
      foot={<Pager page={page} pageSize={pageSize} total={total} hrefFor={hrefFor} sortNote={RW.auto.sort.toLowerCase()} />}
      howToRead={[
        { term: C.account, text: "An account where the Auto-accept job added something that nobody has kept or undone yet. The tab's number counts these accounts. Click \"N facts\" to list its facts under the row and keep or undo each one." },
        { term: C.country, text: "The account's country." },
        { term: C.facts, text: "What is pending review grouped by fact: the same fact from several pages is one fact, with one Keep or Undo for all its items." },
        { term: C.items, text: "Items on this account still pending review: the same number as the account's Added automatically card." },
        { term: C.includes, text: "The kinds of item waiting: Fact, Contact status, Email, Role verified, Account match or MQL." },
        { term: C.newest, text: "The day of the newest item still pending review. Under an open account: the newest source of that fact." },
        { term: W.keepAll, text: "Keeps everything added automatically on this account, after you confirm. Undo reverses everything a run did, including the MQL. A person's Keep or Undo is final." },
      ]}
    />
  );
}
