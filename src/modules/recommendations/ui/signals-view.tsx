import "server-only";
import { parseSegment } from "@/shared/segment";
import Link from "next/link";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { listAppUsers } from "@/modules/admin/server";
import { QuoteText } from "@/modules/extraction";
import { WriteNowButton } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import {
  AiText,
  DataTable,
  DetailList,
  Drawer,
  EmptyState,
  FilterBar,
  formatDay,
  H3,
  LinkButton,
  listParams,
  Muted,
  PageHeader,
  Pager,
  PriorityPill,
  QuickViews,
  SegmentTabs,
  Small,
  Stack,
  Tag,
  TextLink,
  ClearFiltersButton,
  type Column,
  type KeyField,
} from "@/shared/kit";
import { countryName, getScopeCountry } from "@/shared/shell/scope";
import { createClient } from "@/shared/supabase/server";
import { BID_WORDS, V7_ACCOUNT_WORDS as ACCOUNT_WORDS, V7_SIGNAL_WORDS as W } from "@/shared/ui/words";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { SIGNAL_TYPES } from "../rules/signal-priority";
import { getSignal, getSignalsPage, type SignalDetail, type SignalFilters, type SignalListItem } from "../server/signals";
import { BidDecision } from "./bid-decision";

type SP = Record<string, string | string[] | undefined>;

const agencyLabel = (t: string | null) => (t ? ((AGENCY_TYPE_LABELS as Record<string, string>)[t] ?? t) : "");

export function signalFilters(get: (n: string) => string): SignalFilters {
  return { view: get("view"), type: get("type"), country: get("country"), agencyType: get("agency_type"), review: get("review"), account: get("account"), q: get("q"), segment: parseSegment(get("seg")) };
}

/** `/signals` (boards V7_Signals, V7_SignalsTender). Render inside <Suspense>. */
export async function SignalsView({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/signals", searchParams);
  const scope = await getScopeCountry();
  const f = signalFilters(lp.get);
  if (scope) f.country = "";
  const signalKey = lp.get("signal");
  const [page, detail] = await Promise.all([getSignalsPage(f, scope, lp.offset, lp.pageSize), signalKey ? getSignal(signalKey, scope) : Promise.resolve(null)]);
  const view = f.view || "all";
  const qv = (key: string, label: string, count: number) => ({ label, href: lp.href({ view: key === "all" ? null : key }), count, active: view === key });
  const filtered = Boolean(f.type || f.country || f.agencyType || f.review || f.account || f.q);
  const exportHref = `/signals/export${lp.href({}).replace(/^\/signals/, "")}`;

  // Decision 30 (23 Nov 2026): the account first and frozen, then date, type, description and the account's dock.
  const docks = await getDockSummaries(page.rows.map((r) => r.accountId).filter((id): id is string => Boolean(id)));
  const columns: Column<SignalListItem>[] = [
    {
      key: "account",
      header: W.columns.account,
      frozen: true,
      width: "280px",
      cell: (r) => (
        <Stack gap={1}>
          <Link href={lp.href({ signal: r.key, page: lp.page > 1 ? lp.page : null })} scroll={false} style={{ fontWeight: 500 }}>
            {r.accountLabel}
          </Link>
          {/* Owner, 18 Nov 2026: the country under every account name. */}
          {r.countryCode ? <Small>{countryName(r.countryCode)}</Small> : null}
          {r.priority ? (
            <div>
              <PriorityPill />
            </div>
          ) : null}
          {!r.matched ? <TextLink href="/review?tab=match">{W.matchReview}</TextLink> : null}
        </Stack>
      ),
    },
    { key: "date", header: W.columns.date, width: "120px", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{r.occurredAt ? formatDay(r.occurredAt) : "—"}</span> },
    { key: "type", header: W.columns.type, help: W.typeHelp, cell: (r) => <Tag tone="signals">{r.typeLabel}</Tag> },
    { key: "what", header: W.columns.what, cell: (r) => r.what },
    { key: "dock", header: ACCOUNT_WORDS.columns.dock, cell: (r) => <DockAtAccountCell dock={r.accountId ? docks.get(r.accountId) : undefined} /> },
    {
      key: "evidence",
      header: W.columns.evidence,
      cell: (r) => (
        <Stack gap={1}>
          <Small>{r.evidence}</Small>
          {!r.reviewed ? <Small>{W.pendingReview}</Small> : null}
        </Stack>
      ),
    },
  ];

  return (
    <>
      <PageHeader title={W.title} description={W.description(page.windowTotal)} actions={<LinkButton href={exportHref} prefetch={false}>{W.export}</LinkButton>} />
      <SegmentTabs lp={lp} segment={f.segment ?? null} />
      <QuickViews
        items={[
          qv("all", W.quickViews.all, page.counts.all),
          qv("priority", W.quickViews.priority, page.counts.priority),
          qv("money", W.quickViews.money, page.counts.money),
          qv("bids", W.quickViews.bids, page.counts.bids),
          qv("new_dock", W.quickViews.new_dock, page.counts.new_dock),
          qv("competitor", W.quickViews.competitor, page.counts.competitor),
          qv("waiver", W.quickViews.waiver, page.counts.waiver),
          qv("check_needed", W.quickViews.check_needed, page.counts.check_needed),
        ]}
      />
      <FilterBar
        keep={["view", "seg"]}
        selects={[
          { name: "type", label: W.filters.type, options: SIGNAL_TYPES.map((t) => ({ value: t, label: W.types[t] })) },
          ...(scope ? [] : [{ name: "country", label: W.filters.country, options: page.options.countries.map((c) => ({ value: c, label: countryName(c) })) }]),
          { name: "agency_type", label: W.filters.agencyType, options: page.options.agencyTypes.map((t) => ({ value: t, label: agencyLabel(t) })) },
          { name: "account", label: W.columns.account, options: page.options.accounts.map((a) => ({ value: a.id, label: a.name })) },
          { name: "review", label: W.filters.reviewState, options: [{ value: "reviewed", label: W.reviewStates.reviewed }, { value: "pending_review", label: W.reviewStates.pending_review }] },
        ]}
        search={{ label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
      />
      <DataTable
        columns={columns}
        rows={page.rows}
        rowKey={(r) => r.key}
        caption={W.title}
        empty={<EmptyState title={W.empty} action={filtered ? <ClearFiltersButton keep={["view", "seg"]} /> : null} />}
        foot={
          <>
            <span>{W.foot(page.total)}</span>
            <Pager page={lp.page} pageSize={lp.pageSize} total={page.total} hrefFor={(p) => lp.href({ page: p })} />
          </>
        }
        howToRead={[
          { term: W.columns.date, text: "When the change happened: the day a notice was published or a waiver issued, the day a stage moved or a contact joined or left. Signals from the last 15 months, newest first, not dated last." },
          { term: W.columns.type, text: "Set by a rule: Money (tenders), New dock, Competitor, Waiver (a permission to fly, such as a council camera-drone permission), Sources disagree, Stage change, Expansion, Job change or Event." },
          { term: W.columns.account, text: "The account the signal is about; opens the side panel with the quote and the AI reason. Priority marks only the newest 10 Priority signals; the rest are rolled up by type and country under the Priority view. A name not matched to an account links to Match review." },
          { term: W.columns.what, text: "One line written by code about what changed, such as a tender opened, a Dock stage moved or a contact joined." },
          { term: W.columns.evidence, text: "Written by code: Official record for a tender or waiver, the evidence word and number of sources for a fact, else the account, contact or event record. Pending review means the record is not matched or reviewed yet and does not count as proof." },
        ]}
      />
      {page.rollUp.length ? (
        <Stack gap={2}>
          <H3>{W.rollUpTitle(page.rollUp.reduce((n, r) => n + r.count, 0))}</H3>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {page.rollUp.map((r) => (
              <li key={`${r.type}|${r.countryCode ?? ""}`}>
                {r.typeLabel}
                {r.countryCode ? `, ${countryName(r.countryCode)}` : ""}: {r.count}
              </li>
            ))}
          </ul>
        </Stack>
      ) : null}
      {signalKey ? <SignalDrawer detail={detail} closeHref={lp.href({ signal: null, page: lp.page > 1 ? lp.page : null })} /> : null}
    </>
  );
}

/** Label / value rows for the narrow drawer: the kit's record detail rows (owner, 18 Nov 2026: label and value
 *  pushed to opposite edges were hard to pair up). */
function FactRows({ fields }: { fields: KeyField[] }) {
  return <DetailList rows={fields} />;
}

function keyFields(d: SignalDetail): KeyField[] {
  const det = d.detail;
  const s = (k: string) => (typeof det[k] === "string" && det[k] ? (det[k] as string) : null);
  const country = d.countryCode ? countryName(d.countryCode) : null;
  if (d.type === "money" && d.registerRecordId) {
    const amount = typeof det.amount === "number" ? `${det.amount.toLocaleString("en-GB")}${s("currency") ? ` ${s("currency")}` : ""}` : W.notStated;
    return [
      { label: W.keys.buyer, value: [d.accountId ? d.accountLabel : d.partyName ?? d.accountLabel, country].filter(Boolean).join(", ") },
      { label: W.keys.notice, value: [s("register")?.toUpperCase(), s("reference")].filter(Boolean).join(", ") || W.notStated },
      { label: W.keys.published, value: s("openedOn") ? formatDay(s("openedOn")) : W.notStated },
      { label: W.keys.deadline, value: s("deadlineAt") ? formatDay(s("deadlineAt")) : W.notFoundYet },
      { label: W.keys.value, value: amount },
    ];
  }
  if (d.type === "waiver" && d.registerRecordId) {
    return [
      { label: W.keys.operator, value: [d.accountId ? d.accountLabel : d.partyName ?? d.accountLabel, country].filter(Boolean).join(", ") },
      { label: W.keys.reference, value: s("reference") ?? W.notStated },
      { label: W.keys.issued, value: s("issuedOn") ? formatDay(s("issuedOn")) : W.notStated },
      { label: W.keys.expires, value: s("expiresOn") ? formatDay(s("expiresOn")) : W.notStated },
    ];
  }
  return [
    ...(country ? [{ label: W.keys.country, value: country }] : []),
    ...(d.agencyType ? [{ label: W.keys.agencyType, value: agencyLabel(d.agencyType) }] : []),
    { label: W.keys.date, value: d.occurredAt ? formatDay(d.occurredAt) : "—" },
    { label: W.keys.evidence, value: d.evidence },
  ];
}

async function SignalDrawer({ detail: d, closeHref }: { detail: SignalDetail | null; closeHref: string }) {
  const user = await requireUser();
  const canWrite = user.tokenRole === "approver" || user.tokenRole === "admin";
  if (!d) {
    return (
      <Drawer title={W.title} closeHref={closeHref}>
        <Muted>{W.notFound}</Muted>
      </Drawer>
    );
  }
  const isTender = d.type === "money" && d.registerRecordId !== null && d.detail.lifecycle !== undefined;
  const bidSection = isTender ? await BidSection({ d }) : null;
  const tenderStatus = isTender
    ? (() => {
        const life = typeof d.detail.lifecycle === "string" ? d.detail.lifecycle : "other";
        const label = (W.tenderStatus as Record<string, string>)[life] ?? W.tenderStatus.other;
        const bid = !d.bidStage || d.bidStage === "undecided" ? W.bidNotDecided : W.bidStage((BID_WORDS.stages as Record<string, string>)[d.bidStage] ?? d.bidStage);
        return `${label}, ${bid}`;
      })()
    : null;
  return (
    <Drawer
      // Owner, 18 Nov 2026: the signal itself is the title; the account (a link) and the type sit under it.
      title={d.what}
      subtitle={
        <>
          {d.accountId ? <Link href={`/accounts/${d.accountId}`}>{d.accountLabel}</Link> : d.accountLabel}
          {`, ${d.typeLabel}`}
        </>
      }
      closeHref={closeHref}
      footer={
        <>
          {!isTender && d.next ? (
            <LinkButton href={d.next.href} variant="primary">
              {d.next.label}
            </LinkButton>
          ) : null}
          <TextLink href={d.fullRecordHref}>{W.openFullRecord}</TextLink>
        </>
      }
    >
      <Stack gap={4}>
        {d.priority ? (
          <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--amber, #B45309)", display: "inline-block" }} />
            {W.actThisWeek}
          </span>
        ) : tenderStatus ? (
          <span>{tenderStatus}</span>
        ) : null}
        {d.quote ? (
          <Stack gap={2}>
            {/* English first, the original under it (owner, 18 Nov 2026). */}
            <QuoteText text={d.quote} english={d.quoteEnglish} sourceItemId={d.sourceItemId} />
            <Small>{d.sourceItemId ? <Link href={`/pages/${d.sourceItemId}`}>{d.evidence}</Link> : d.evidence}</Small>
          </Stack>
        ) : null}
        <Stack gap={1}>
          <H3>{W.whyItMatters}</H3>
          <AiText text={d.summary} />
          {canWrite && d.claimId && d.accountId ? <WriteNowButton step="signal_summary" itemKey={d.key} /> : null}
        </Stack>
        <FactRows fields={keyFields(d)} />
        {!d.reviewed || !d.accountId || d.reviewHref ? (
          <Stack gap={1}>
            {!d.reviewed ? <Small>{W.pendingReview}</Small> : null}
            {!d.accountId ? <TextLink href="/review?tab=match">{W.matchReview}</TextLink> : null}
            {d.reviewHref ? <TextLink href={d.reviewHref}>{W.reviewRecord}</TextLink> : null}
          </Stack>
        ) : null}
        {bidSection}
      </Stack>
    </Drawer>
  );
}

async function BidSection({ d }: { d: SignalDetail }) {
  let owner: string | null = null;
  let partner: string | null = null;
  let deadline: string | null = typeof d.detail.deadlineAt === "string" ? d.detail.deadlineAt : null;
  if (d.bidId) {
    const supabase = await createClient();
    const { data } = await supabase.from("bid").select("owner_id, partner_name, submission_deadline").eq("id", d.bidId).maybeSingle();
    if (data) {
      partner = data.partner_name;
      deadline = data.submission_deadline ?? deadline;
      if (data.owner_id) {
        const users = await listAppUsers();
        const u = users.find((x) => x.id === data.owner_id);
        owner = u ? (u.display_name ?? u.email) : null;
      }
    }
  }
  const stageIndex = !d.bidStage || d.bidStage === "undecided" ? 0 : ["bid", "preparing", "submitted"].includes(d.bidStage) ? 1 : 2;
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: "var(--s3)", borderTop: "1px solid var(--hairline)", paddingTop: "var(--s3)" }}>
      <H3>{W.bid}</H3>
      {d.registerRecordId ? <BidDecision tenderId={d.registerRecordId} bidId={d.bidId} stage={d.bidStage} /> : null}
      <FactRows
        fields={[
          { label: W.owner, value: owner ?? W.notSet },
          { label: W.partner, value: partner ?? W.notSet },
          { label: W.deadline, value: deadline ? formatDay(deadline) : W.notFoundYet },
        ]}
      />
      <ol style={{ margin: 0, paddingLeft: 20, color: "var(--muted)" }}>
        {W.bidSteps.map((step, i) => (
          <li key={step} style={i === stageIndex ? { color: "var(--ink)", fontWeight: 600 } : undefined}>
            {step}
          </li>
        ))}
      </ol>
      <Small>{W.bidStays}</Small>
      {d.bidStage && d.bidStage !== "undecided" ? <TextLink href="/tenders?tab=bids">{W.openBids}</TextLink> : null}
    </section>
  );
}
