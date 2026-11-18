import "server-only";
import Link from "next/link";
import { AGENCY_TYPES, AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { listReviewQueue } from "@/modules/accounts/server";
import { listAppUsers } from "@/modules/admin/server";
import { listCameBack } from "@/modules/blocking/server";
import { listUnreadableBySource, retryUnreadablePagesAction } from "@/modules/collectors/server";
import {
  ActionForm,
  Button,
  DataTable,
  Drawer,
  EmptyState,
  Field,
  Input,
  LinkButton,
  PageHeader,
  Pager,
  QuickViews,
  Select,
  Small,
  Stack,
  TextLink,
  formatDay,
  kitStyles,
  listParams,
  type Column,
} from "@/shared/kit";
import { countryName, getScopeCountry } from "@/shared/shell/scope";
import { BLOCK_TARGET_WORDS } from "@/shared/ui/words";
import { V7_REVIEW_WORDS as W } from "@/shared/ui/words-v7-admin";
import { EVENT_REVIEW_WORDS as EW } from "@/shared/ui/words-v8-events";
import { countPendingEventRows, listEditionsWithPendingRows, type EditionPendingCount } from "@/modules/events/server";
import { countDataCheckIssues, DataQualityTable } from "@/modules/checks/server";
import { DATA_CHECK_WORDS as DW } from "@/shared/ui/words-checks";
import { getPendingName, getReviewTabCounts, listAddedByHand, listMatchCountries, type MatchCountryRow, type AddedByHandRow } from "../server/review-queue";
import { createNameFormAction, decideCameBackFormAction, dismissNameFormAction, linkNameFormAction } from "../server/review-actions";

type SP = Record<string, string | string[] | undefined>;
const TABS = ["suggestions", "match", "errors", "came-back", "by-hand", "events", "checks"] as const;
type Tab = (typeof TABS)[number];
const NO_COUNTRY = "none";

const tabHref = (t: Tab) => (t === "suggestions" ? "/review" : `/review?tab=${t}`);
const cname = (c: string | null | undefined) => (c ? countryName(c) : W.unknownCountry);
const KIND_WORDS: Record<string, string> = { web: "Web page", pasted_text: "Pasted text", file: "File", team_note: "Team note" };

/** `/review` (boards V7_Review, V7_ReviewMatch, V7_ReviewErrors, V7_ReviewCameBack). Render inside <Suspense>. */
export async function ReviewQueueView({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/review", searchParams);
  const tab: Tab = (TABS as readonly string[]).includes(lp.get("tab")) ? (lp.get("tab") as Tab) : "suggestions";
  const scope = await getScopeCountry();
  const [counts, errors, eventRows, checkIssues] = await Promise.all([getReviewTabCounts(scope), listUnreadableBySource(scope), countPendingEventRows(), countDataCheckIssues()]);

  const views = [
    { label: W.tabs.suggestions, href: tabHref("suggestions"), count: counts.suggestions, active: tab === "suggestions" },
    { label: W.tabs.match, href: tabHref("match"), count: counts.match, active: tab === "match" },
    { label: W.tabs.errors, href: tabHref("errors"), count: errors.total, active: tab === "errors" },
    { label: W.tabs.cameBack, href: tabHref("came-back"), count: counts.cameBack, active: tab === "came-back" },
    { label: W.tabs.byHand, href: tabHref("by-hand"), count: counts.byHand, active: tab === "by-hand" },
    // S-local-63: event rows research added, pending review.
    { label: EW.queue.tab, href: tabHref("events"), count: eventRows, active: tab === "events" },
    // S-local-65: nightly data checks that found something (count = checks, not rows).
    { label: DW.tab, href: tabHref("checks"), count: checkIssues, active: tab === "checks" },
  ];

  if (tab === "match") return <MatchTab lp={lp} scope={scope} views={views} />;
  if (tab === "errors") return <ErrorsTab lp={lp} views={views} sources={errors.sources} total={errors.total} />;
  if (tab === "came-back") return <CameBackTab views={views} />;
  if (tab === "by-hand") return <ByHandTab lp={lp} views={views} />;
  if (tab === "events") return <EventsTab lp={lp} views={views} />;
  if (tab === "checks") return <ChecksTab lp={lp} views={views} />;
  return <SuggestionsTab lp={lp} scope={scope} views={views} />;
}

type Views = Parameters<typeof QuickViews>[0]["items"];
type LP = ReturnType<typeof listParams>;

function Header({ intro, actions, views }: { intro: string; actions?: React.ReactNode; views: Views }) {
  return (
    <>
      <PageHeader title={W.title} description={intro} actions={actions} />
      <QuickViews items={views} />
    </>
  );
}

/* ---------------- AI suggestions ---------------- */

async function SuggestionsTab({ lp, scope, views }: { lp: LP; scope: string | null; views: Views }) {
  const q = await listReviewQueue({ page: lp.page, country: scope, sort: "most" });
  const first = q.rows[0];
  const columns: Column<(typeof q.rows)[number]>[] = [
    {
      key: "account",
      header: W.cols.account,
      cell: (r) => (
        <Link href={`/accounts/${r.accountId}/review`} style={{ fontWeight: 600, textDecoration: "none" }}>
          {r.name}
        </Link>
      ),
    },
    { key: "country", header: W.cols.country, cell: (r) => r.countryName || W.unknownCountry },
    { key: "pending", header: W.cols.pending, align: "right", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.openAnswers.toLocaleString("en-GB")}</span> },
  ];
  return (
    <Stack gap={5}>
      <Header
        intro={W.intro}
        views={views}
        actions={
          <>
            <LinkButton href="/add-page">{W.addPage}</LinkButton>
            <LinkButton href={first ? `/accounts/${first.accountId}/review` : "/review"} variant="primary" disabled={!first}>
              {W.startReview}
            </LinkButton>
          </>
        }
      />
      <DataTable
        columns={columns}
        rows={q.rows}
        rowKey={(r) => r.accountId}
        caption={W.tabs.suggestions}
        empty={<EmptyState title={W.emptySuggestions} />}
        foot={<Pager page={q.page} pageSize={q.pageSize} total={q.total} hrefFor={(p) => lp.href({ page: p })} sortNote={W.sortMost.toLowerCase()} />}
        howToRead={[
          { term: W.cols.account, text: "An account with AI suggestions pending review, the most first. Click it to review that account; each suggestion shows its quote on the saved page." },
          { term: W.cols.country, text: "The account's country." },
          { term: W.cols.pending, text: "AI suggestions on that account that no one has accepted or rejected yet. Accepting a suggestion is the only way a fact reaches any other screen." },
        ]}
      />
    </Stack>
  );
}

/* ---------------- Match review ---------------- */

const matchHref = (lp: LP, country: string, key: string) => lp.href({ match: key, mc: country || NO_COUNTRY });

async function MatchTab({ lp, scope, views }: { lp: LP; scope: string | null; views: Views }) {
  const countries = await listMatchCountries(scope);
  const matchKey = lp.get("match");
  const mcParam = lp.get("mc");
  const mc = mcParam === NO_COUNTRY ? "" : mcParam;
  const detail = matchKey ? await getPendingName(matchKey, mc) : null;
  const first = countries[0];
  const shown = countries.slice(lp.offset, lp.offset + lp.pageSize);
  const columns: Column<MatchCountryRow>[] = [
    { key: "country", header: W.cols.country, cell: (r) => <b>{cname(r.country)}</b> },
    { key: "names", header: W.cols.names, align: "right", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.names.toLocaleString("en-GB")}</span> },
    { key: "mentions", header: W.cols.mentions, align: "right", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.mentions.toLocaleString("en-GB")}</span> },
    { key: "go", header: <span className={kitStyles.visuallyHidden}>{W.startMatching}</span>, cell: (r) => <LinkButton href={matchHref(lp, r.country, r.firstKey)} variant="text">{W.startMatching}</LinkButton> },
  ];
  return (
    <Stack gap={5}>
      <Header
        intro={W.introMatch}
        views={views}
        actions={
          <LinkButton href={first ? matchHref(lp, first.country, first.firstKey) : "/review?tab=match"} variant="primary" disabled={!first}>
            {W.startMatching}
          </LinkButton>
        }
      />
      <DataTable
        columns={columns}
        rows={shown}
        rowKey={(r) => r.country || NO_COUNTRY}
        caption={W.tabs.match}
        empty={<EmptyState title={W.emptyMatch} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={countries.length} hrefFor={(p) => lp.href({ page: p })} sortNote={W.sortCountries.toLowerCase()} />}
        howToRead={[
          { term: W.cols.country, text: "The country the names were found in, the most names first. A name with no country never links automatically." },
          { term: W.cols.names, text: "Different names in that country not yet linked to an account or person." },
          { term: W.cols.mentions, text: "How many times those names are marked on saved pages." },
          { term: W.startMatching, text: "Opens the names one by one. Strong matches are suggested; a person always links, creates or dismisses." },
        ]}
      />
      {matchKey ? <MatchDrawer lp={lp} detail={detail} /> : null}
    </Stack>
  );
}

function MatchDrawer({ lp, detail }: { lp: LP; detail: Awaited<ReturnType<typeof getPendingName>> }) {
  const close = lp.href({ match: null, mc: null });
  if (!detail) {
    return (
      <Drawer title={W.tabs.match} closeHref={close}>
        <EmptyState title={W.emptyMatch} />
      </Drawer>
    );
  }
  const hidden = detail.mentionIds.map((id) => <input key={id} type="hidden" name="mentionId" value={id} />);
  const strong = detail.bestScore !== null && detail.bestScore > 0.6;
  const typeOptions = AGENCY_TYPES.map((t) => ({ value: t, label: AGENCY_TYPE_LABELS[t] }));
  return (
    <Drawer
      title={detail.name}
      subtitle={[detail.nameEnglish, cname(detail.country), detail.domain].filter(Boolean).join(" · ")}
      closeHref={close}
      footer={detail.nextKey ? <LinkButton href={matchHref(lp, detail.country, detail.nextKey)}>{W.match.next}</LinkButton> : null}
    >
      <Stack gap={4}>
        {detail.parked > 0 ? <Small>{W.match.parked(detail.parked)}</Small> : null}
        <Stack gap={2}>
          <b>{W.match.pages}</b>
          {detail.pages.map((p) => (
            <TextLink key={p.id} href={`/pages/${p.id}`}>
              {p.title}
            </TextLink>
          ))}
        </Stack>
        <Stack gap={2}>
          <b>{W.match.candidates}</b>
          {detail.candidates.length === 0 ? <Small>{W.match.noCandidates}</Small> : null}
          {detail.candidates.map((c) => (
            <ActionForm key={c.accountId} action={linkNameFormAction}>
              {hidden}
              <input type="hidden" name="accountId" value={c.accountId} />
              <div style={{ display: "flex", gap: "var(--s3)", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                <span style={{ minWidth: 0 }}>
                  <TextLink href={`/accounts/${c.accountId}`}>{c.name}</TextLink>
                  <Small>
                    {" "}
                    {c.alias ? `“${c.alias}” · ` : ""}
                    {W.match.similarity} {Math.round(c.score * 100)}%
                  </Small>
                </span>
                <Button type="submit">{W.match.link}</Button>
              </div>
            </ActionForm>
          ))}
        </Stack>
        <ActionForm action={createNameFormAction}>
          {hidden}
          <Stack gap={3}>
            <b>{W.match.create}</b>
            {strong ? <Small>{W.match.strongHeld}</Small> : null}
            <Field label={W.match.agencyType}>
              <Select name="agencyType" options={typeOptions} placeholder="" defaultValue={detail.agencyType ?? ""} required />
            </Field>
            {strong ? (
              <Field label={W.match.createReason}>
                <Input name="reason" minLength={3} maxLength={300} />
              </Field>
            ) : null}
            <div>
              <Button type="submit">{W.match.create}</Button>
            </div>
          </Stack>
        </ActionForm>
        <ActionForm action={dismissNameFormAction}>
          {hidden}
          <Stack gap={3}>
            <Field label={W.match.dismissReason}>
              <Input name="reason" minLength={3} maxLength={300} required />
            </Field>
            <div>
              <Button type="submit" variant="text">
                {W.match.dismiss}
              </Button>
            </div>
          </Stack>
        </ActionForm>
      </Stack>
    </Drawer>
  );
}

/* ---------------- Processing errors ---------------- */

type Sources = Awaited<ReturnType<typeof listUnreadableBySource>>["sources"];

function ErrorsTab({ lp, views, sources, total }: { lp: LP; views: Views; sources: Sources; total: number }) {
  const key = (s: Sources[number]) => s.feedId ?? "none";
  const open = lp.get("source");
  const openSource = open ? sources.find((s) => key(s) === open) : undefined;
  const allIds = sources.flatMap((s) => s.pages.map((p) => p.itemId));
  const retryForm = (ids: string[], label: string, variant: "secondary" | "text" = "text") => (
    <ActionForm action={retryUnreadablePagesAction}>
      {ids.map((id) => (
        <input key={id} type="hidden" name="itemId" value={id} />
      ))}
      <Button type="submit" variant={variant} disabled={ids.length === 0}>
        {label}
      </Button>
    </ActionForm>
  );
  const shown = sources.slice(lp.offset, lp.offset + lp.pageSize);
  const columns: Column<Sources[number]>[] = [
    {
      key: "source",
      header: W.cols.source,
      cell: (s) => (
        <Link href={lp.href({ source: key(s) })} scroll={false} style={{ fontWeight: 600 }}>
          {s.name || W.noSource}
        </Link>
      ),
    },
    { key: "country", header: W.cols.country, cell: (s) => cname(s.country) },
    { key: "n", header: W.cols.unreadable, align: "right", cell: (s) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{s.pages.length}</span> },
    { key: "retry", header: <span className={kitStyles.visuallyHidden}>{W.retry}</span>, cell: (s) => retryForm(s.pages.map((p) => p.itemId), W.retry) },
  ];
  return (
    <Stack gap={5}>
      <Header intro={W.introErrors} views={views} actions={retryForm(allIds, W.retryAll, "secondary")} />
      <DataTable
        columns={columns}
        rows={shown}
        rowKey={key}
        caption={W.tabs.errors}
        empty={<EmptyState title={W.emptyErrors} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={sources.length} hrefFor={(p) => lp.href({ page: p })} sortNote={W.unreadableTotal(total)} />}
        howToRead={[
          { term: W.cols.source, text: "The source that found the pages; Added by hand when no source found them. Click it to see each page and why it could not be read." },
          { term: W.cols.country, text: "The source's country." },
          { term: W.cols.unreadable, text: "Pages from that source the app could not read: blocked, empty or only an image. When a site blocks the fetch, the app tries Firecrawl and then the Internet Archive copy first." },
          { term: W.retry, text: "Tries those pages again; anything still unreadable can be added by hand as pasted text or a file." },
        ]}
      />
      {openSource ? (
        <Drawer title={openSource.name || W.noSource} subtitle={cname(openSource.country)} closeHref={lp.href({ source: null })} footer={retryForm(openSource.pages.map((p) => p.itemId), W.retryAll, "secondary")}>
          <Stack gap={3}>
            {openSource.pages.map((p) => (
              <Stack key={p.itemId} gap={1}>
                <TextLink href={`/pages/${p.itemId}`}>{p.title}</TextLink>
                <Small>
                  {p.reason} · {formatDay(p.updatedAt)}
                </Small>
                {retryForm([p.itemId], W.retry)}
              </Stack>
            ))}
          </Stack>
        </Drawer>
      ) : null}
    </Stack>
  );
}

/* ---------------- Data quality (S-local-65) ---------------- */

function ChecksTab({ lp, views }: { lp: LP; views: Views }) {
  return (
    <Stack gap={5}>
      <Header intro={DW.intro} views={views} />
      <DataQualityTable openKey={lp.get("check") || null} hrefFor={(key) => lp.href({ check: key })} />
    </Stack>
  );
}

/* ---------------- Came back ---------------- */

async function CameBackTab({ views }: { views: Views }) {
  const cards = await listCameBack(100);
  if (cards.length === 0) {
    return (
      <Stack gap={5}>
        <Header intro={W.introCameBack} views={views} />
        <EmptyState title={W.cameBackEmpty} action={<TextLink href="/blocked">{W.openBlocked}</TextLink>}>
          {W.cameBackEmptyBody}
        </EmptyState>
      </Stack>
    );
  }
  type Card = (typeof cards)[number];
  const decide = (c: Card, decision: "kept_blocked" | "let_through", label: string, variant: "secondary" | "text") => (
    <ActionForm action={decideCameBackFormAction}>
      <input type="hidden" name="hitId" value={c.hitId} />
      <input type="hidden" name="decision" value={decision} />
      <input type="hidden" name="isWebsite" value={String(c.targetKind === "website")} />
      <Button type="submit" variant={variant}>
        {label}
      </Button>
    </ActionForm>
  );
  const columns: Column<Card>[] = [
    {
      key: "what",
      header: W.cols.what,
      cell: (c) => (
        <Stack gap={1}>
          <b>{c.rawText}</b>
          <Small>{BLOCK_TARGET_WORDS[c.targetKind]}</Small>
        </Stack>
      ),
    },
    {
      key: "blocked",
      header: W.cols.blocked,
      cell: (c) => (
        <Small>
          {c.label}
          {c.blockedByName ? ` · ${c.blockedByName}` : ""}
          {c.blockedAt ? ` · ${formatDay(c.blockedAt)}` : ""}
        </Small>
      ),
    },
    { key: "page", header: W.cols.page, cell: (c) => (c.itemId ? <TextLink href={`/pages/${c.itemId}`}>{c.itemTitle ?? c.itemUrl ?? "page"}</TextLink> : "—") },
    {
      key: "do",
      header: <span className={kitStyles.visuallyHidden}>{W.keepBlocked}</span>,
      cell: (c) => (
        <div style={{ display: "flex", gap: "var(--s2)", flexWrap: "wrap" }}>
          {decide(c, "kept_blocked", W.keepBlocked, "secondary")}
          {decide(c, "let_through", W.letThrough, "text")}
        </div>
      ),
    },
  ];
  return (
    <Stack gap={5}>
      <Header intro={W.introCameBack} views={views} actions={<LinkButton href="/blocked">{W.openBlocked}</LinkButton>} />
      <DataTable
        columns={columns}
        rows={cards}
        rowKey={(c) => c.hitId}
        caption={W.tabs.cameBack}
        howToRead={[
          { term: W.cols.what, text: "The name or website as it appeared again, and whether it is a person, an agency, a name or a website. The oldest is at the top." },
          { term: W.cols.blocked, text: "The blocked entry, who blocked it and the day." },
          { term: W.cols.page, text: "The saved page it appeared on." },
          { term: W.keepBlocked, text: "Keep blocked leaves it out. Let it through sends this one appearance back to Match review; the block stays." },
        ]}
      />
    </Stack>
  );
}

/* ---------------- Added by hand ---------------- */

async function ByHandTab({ lp, views }: { lp: LP; views: Views }) {
  const [list, users] = await Promise.all([listAddedByHand(lp.offset, lp.pageSize), listAppUsers()]);
  const who = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? users.find((u) => u.id === id)?.email ?? "") : "");
  const columns: Column<AddedByHandRow>[] = [
    {
      key: "page",
      header: W.cols.page,
      cell: (r) => (
        <Stack gap={1}>
          <TextLink href={`/pages/${r.id}`}>{r.title}</TextLink>
          {r.capturedFrom ? <Small>{r.capturedFrom}</Small> : null}
        </Stack>
      ),
    },
    { key: "kind", header: W.cols.kind, cell: (r) => KIND_WORDS[r.kind] ?? r.kind },
    { key: "by", header: W.cols.addedBy, cell: (r) => who(r.createdBy) },
    { key: "on", header: W.cols.added, cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatDay(r.createdAt)}</span> },
  ];
  return (
    <Stack gap={5}>
      <Header intro={W.introByHand} views={views} actions={<LinkButton href="/add-page" variant="primary">{W.addPage}</LinkButton>} />
      <DataTable
        columns={columns}
        rows={list.rows}
        rowKey={(r) => r.id}
        caption={W.tabs.byHand}
        empty={<EmptyState title={W.emptyByHand} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={list.total} hrefFor={(p) => lp.href({ page: p })} />}
        howToRead={[
          { term: W.cols.page, text: "What a person added, with where it came from when they said so. Only items no source found are listed." },
          { term: W.cols.kind, text: "Web page, Pasted text, File or Team note." },
          { term: W.cols.addedBy, text: "The person who added it." },
          { term: W.cols.added, text: "The day it was added. The newest is at the top." },
        ]}
      />
    </Stack>
  );
}

/* ---------------- Events (S-local-63) ---------------- */

async function EventsTab({ lp, views }: { lp: LP; views: Views }) {
  const list = await listEditionsWithPendingRows();
  const shown = list.rows.slice(lp.offset, lp.offset + lp.pageSize);
  const columns: Column<EditionPendingCount>[] = [
    { key: "event", header: EW.queue.cols.event, cell: (r) => <TextLink href={`/events/${r.editionId}`}>{r.title}</TextLink> },
    { key: "pending", header: EW.queue.cols.pending, align: "right", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.pending.toLocaleString("en-GB")}</span> },
  ];
  return (
    <Stack gap={5}>
      <Header intro={EW.queue.intro} views={views} />
      <DataTable
        columns={columns}
        rows={shown}
        rowKey={(r) => r.editionId}
        caption={EW.queue.tab}
        empty={<EmptyState title={EW.queue.empty} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={list.rows.length} hrefFor={(p) => lp.href({ page: p })} sortNote={EW.queue.sort.toLowerCase()} />}
        howToRead={[
          { term: EW.queue.cols.event, text: "An event that research added speakers, attendees or exhibitors to. Click it to keep or undo them." },
          { term: EW.queue.cols.pending, text: "Speakers, attendees and exhibitors on that event pending review, each with its page and words. The most first." },
        ]}
      />
    </Stack>
  );
}
