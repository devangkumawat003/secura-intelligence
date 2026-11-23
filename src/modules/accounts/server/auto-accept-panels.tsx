import "server-only";
import Link from "next/link";
import { AiMark, Card, CountBadge, DataTable, EmptyState, LinkButton, Pager, Small, Stack, Tag, formatDay, type Column, type Tone } from "@/shared/kit";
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

const columns: Column<PendingReviewRow>[] = [
  {
    key: "account",
    header: W.page.columns.account,
    cell: (r) => (
      <Link href={`/accounts/${r.accountId}`} style={{ fontWeight: 600 }}>
        {r.accountName}
      </Link>
    ),
  },
  { key: "country", header: W.page.columns.country, cell: (r) => (r.countryCode ? countryName(r.countryCode) : "—") },
  { key: "items", header: W.page.columns.items, align: "right", cell: (r) => r.items.toLocaleString("en-GB") },
  { key: "added", header: W.page.columns.added, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{formatDay(r.newestAt)}</span> },
  {
    key: "includes",
    header: W.page.columns.includes,
    cell: (r) => (
      <span style={{ display: "inline-flex", gap: "var(--s1)", flexWrap: "wrap" }}>
        {r.kinds.map((k) => (
          <KindTag key={k} kind={k} />
        ))}
      </span>
    ),
  },
  {
    key: "actions",
    header: "",
    align: "right",
    cell: (r) => (
      <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s3)", justifyContent: "flex-end", flexWrap: "wrap" }}>
        <LinkButton href={`/accounts/${r.accountId}`}>{W.page.openAccount}</LinkButton>
        <KeepAllButton accountId={r.accountId} accountName={r.accountName} variant="text" />
      </span>
    ),
  },
];

/**
 * Review queue › Added automatically (S-local-80; was the `/pending-review` page, board V8_PendingReview): accounts in
 * the Scope country with items nobody has kept or undone, most items first, 50 a page. Keep all asks first.
 */
export async function AddedAutomaticallyTable({ scope, page, pageSize, offset, hrefFor }: { scope: string | null; page: number; pageSize: number; offset: number; hrefFor: (page: number) => string }) {
  const { rows, total } = await listAutoAcceptAccounts({ scope, offset, pageSize });
  return (
    <DataTable
      title={W.page.tableTitle}
      icon={<Icon name="accounts" size={16} />}
      caption={RW.tabs.auto}
      rows={rows}
      rowKey={(r) => r.accountId}
      columns={columns}
      empty={<EmptyState title={RW.auto.empty} />}
      foot={<Pager page={page} pageSize={pageSize} total={total} hrefFor={hrefFor} sortNote={RW.auto.sort.toLowerCase()} />}
      howToRead={[
        { term: "Account", text: "An account where the Auto-accept job added something that nobody has kept or undone yet. The tab's number counts these accounts. Open it to keep or undo each item." },
        { term: "Country", text: "The account's country." },
        { term: "Items", text: "Items on this account still pending review: the same number as the account's Added automatically card." },
        { term: "Added", text: "The day of the newest item still pending review." },
        { term: "Includes", text: "The kinds of item waiting: Fact, Contact status, Email, Role verified, Account match or MQL." },
        { term: "Keep all", text: "Keeps everything added automatically on this account, after you confirm. Undo reverses everything a run did, including the MQL. A person's Keep or Undo is final." },
      ]}
    />
  );
}
