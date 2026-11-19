import "server-only";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { ReactNode } from "react";
import {
  AiText,
  DataTable,
  EmptyState,
  H3,
  KeyFields,
  LinkButton,
  Muted,
  Num,
  PageHeader,
  Pager,
  QuickViews,
  RecordLayout,
  Section,
  Small,
  Stack,
  StatusLine,
  Tabs,
  Tag,
  TextLink,
  formatDay,
  kitStyles,
  Card,
  listParams,
  type Column,
} from "@/shared/kit";
import { countryName } from "@/shared/shell/scope";
import { getEventWhyGo, WriteNowButton } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { getEditionPartners } from "@/modules/partners/server";
import { Icon } from "@/shared/shell/icons";
import { EVENT_WORDS, PARTNER_WORDS, V7_EVENT_WORDS as W, V7_LEAD_WORDS } from "@/shared/ui/words";
import { EVENTS_V8_WORDS as W8 } from "@/shared/ui/words-v8-events";
import { ACCOUNT_FILTERS, cfsState, dateRange, daysUntil, keepAccount, parseAccountFilter } from "../rules/v8";
import { AttendingSelect, EditDetailsButton } from "../ui/v8-controls";
import st from "../ui/events-v8.module.css";
import { getEditionExtras } from "./v8-queries";
import { EditionPendingCard } from "./review-panels";
import { PendingReviewMark } from "../ui/event-proof";
import { PartnerChips, SegmentTags } from "./v8-panels";
import { editionTitle } from "../rules/format";
import { goNoGoText, money, outcomeState } from "../rules/v7";
import { AddAttendeesButton, AddEditionButton, AddMeetingButton, DecideGoNoGoButton, MeetingStatusButtons } from "../ui/v7-forms";
import {
  getDockVendors,
  accountCountries,
  getEditionExhibitors,
  getEditionHeader,
  getEditionMeetings,
  getEditionOutcomes,
  getEditionPeople,
  getSeriesRecord,
  listOwnerOptions,
  type EditionHeader,
  type ExhibitorRow,
  type MeetingRow,
  type PersonAtEdition,
  type SeriesEditionRow,
  type V7Edition,
} from "./v7-queries";

type SearchParams = Record<string, string | string[] | undefined>;

const place = (city: string | null, country: string | null) => [city, countryName(country)].filter(Boolean).join(", ");
const goNoGo = (d: Parameters<typeof goNoGoText>[0], k: Parameters<typeof goNoGoText>[1]) => goNoGoText(d, k, W);
const dateOr = (e: Pick<V7Edition, "dateText">) => e.dateText ?? W.notFound;

/** A rail block as on the boards: title + count, a few names, "+N more". */
function RailList({ title, count, items, foot }: { title: string; count?: number; items: ReactNode[]; foot?: ReactNode }) {
  const shown = items.slice(0, 3);
  return (
    <section>
      <Stack gap={2}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "var(--s3)" }}>
          <H3>{title}</H3>
          {count !== undefined ? <Small>{count.toLocaleString("en-GB")}</Small> : null}
        </div>
        {shown.map((it, i) => (
          <span key={i}>{it}</span>
        ))}
        {items.length > shown.length ? <Small>{W.more(items.length - shown.length)}</Small> : null}
        {foot}
      </Stack>
    </section>
  );
}

/* =====================================================================
 * /events
 * ===================================================================== */

/* =====================================================================
 * /events/series/[id]
 * ===================================================================== */

export async function SeriesRecordPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rec = await getSeriesRecord(id);
  if (!rec) notFound();
  const { series, next, last } = rec;
  const outcomes = await getEditionOutcomes(rec.editions.filter((e) => e.past).map((e) => e.id));
  const suggestedYear = Math.max(new Date().getUTCFullYear(), ...rec.editions.map((e) => (e.year ?? 0) + 1));
  const context = [W.seriesContext, place(series.usualCity, series.usualCountry), series.cadence === "one_off" ? W.cadence.one_off : W.cadence[series.cadence].toLowerCase()].filter(Boolean).join(", ");

  const goCell = (e: SeriesEditionRow) => {
    if (e.past && (!e.participation || e.participation.decision !== "go")) return <Muted>{W.didNotAttend}</Muted>;
    if (e.past && outcomes.get(e.id)) return <TextLink href={`/events/${e.id}/outcome`}>{goNoGo(e.participation?.decision, e.participation?.kind)}</TextLink>;
    return goNoGo(e.participation?.decision, e.participation?.kind);
  };
  const cols: Column<SeriesEditionRow>[] = [
    { key: "edition", header: W.col.edition, cell: (e) => <TextLink href={`/events/${e.id}`}>{editionTitle(series.name, e.label)}</TextLink> },
    { key: "date", header: W.col.date, cell: (e) => (e.dateText ? <Num>{e.dateText}</Num> : W.notFound) },
    { key: "status", header: W.col.status, cell: (e) => W.editionStatus[e.status] },
    { key: "there", header: W.col.agenciesThere, cell: (e) => (e.agenciesThere > 0 ? <><Num>{e.agenciesThere}</Num> {W.presented}</> : <Muted>{e.past ? "0" : W.notPublished}</Muted>) },
    { key: "go", header: W.col.goNoGo, cell: goCell },
  ];

  return (
    <>
      <PageHeader title={series.name} description={context} actions={<AddEditionButton seriesId={series.id} suggestedYear={suggestedYear} />} />
      <StatusLine items={[next ? W.nextEditionLine(W.editionStatus[next.status], dateOr(next)) : W.noNextEdition]} />
      <KeyFields
        fields={[
          { label: W.kfEditions, value: <Num>{rec.editions.length}</Num>, note: W.kfEditionsNote },
          { label: W.kfNextEdition, value: next ? dateOr(next) : W.notFound, note: next ? W.editionStatus[next.status] : undefined },
          { label: W.kfAgenciesLastTime, value: <Num>{last?.agenciesThere ?? 0}</Num>, note: last ? W.presentedIn(last.label) : undefined },
          { label: W.kfReturning, value: <Num>{rec.returning.length}</Num>, note: W.kfReturningNote, help: W.returningHelp },
        ]}
      />
      <RecordLayout
        main={
          <>
            <Section title={W.editionsTitle} icon={<Icon name="events" size={16} />} id="editions">
              <DataTable
                caption={W.editionsTitle}
                columns={cols}
                rows={rec.editions}
                rowKey={(e) => e.id}
                empty={<EmptyState title={W.noneYet} />}
                foot={rec.editions.length ? <span>Newest first</span> : undefined}
                howToRead={[
                  { term: W.col.edition, text: "One edition of this series; opens its page. Newest first." },
                  { term: W.col.date, text: "The day the edition starts, or only its month or year when that is all that is known; Not found yet when nothing is." },
                  { term: W.col.status, text: "Expected until the organiser publishes dates, then Confirmed, Past or Cancelled." },
                  { term: W.col.agenciesThere, text: "Accounts in the app seen at the edition, through their people or listed as a company, each counted once. Not published yet means no list is saved for an edition still to come." },
                  { term: W.col.goNoGo, text: "Our decision for the edition and how we take part. A past edition without a Go says Secura did not attend; a past Go links to its outcome when there is one." },
                ]}
              />
            </Section>
            <Section title={W.returningTitle} icon={<Icon name="contacts" size={16} />} id="returning" description={W.returningHelp}>
              {rec.returning.length === 0 ? (
                <EmptyState title={W.noneYet}>{W.returningEmpty}</EmptyState>
              ) : (
                <DataTable
                  caption={W.returningTitle}
                  columns={[
                    { key: "name", header: W.col.contact, cell: (r) => <TextLink href={`/people/${r.personId}`}>{r.name}</TextLink> },
                    { key: "n", header: W.col.editions, align: "right", cell: (r) => <Num>{r.editions}</Num> },
                  ]}
                  rows={rec.returning}
                  rowKey={(r) => r.personId}
                  howToRead={[
                    { term: W.col.contact, text: "A person seen at two or more editions of this event; opens their contact page." },
                    { term: W.col.editions, text: "How many editions of this event the person was seen at, most first. Appearances still pending review count; undone ones do not." },
                  ]}
                />
              )}
            </Section>
          </>
        }
        rail={
          <>
            <RailList title={W.organiser} items={[rec.organiserName && series.organiserAccountId ? <TextLink href={`/accounts/${series.organiserAccountId}`}>{rec.organiserName}</TextLink> : <Muted>{W.notFound}</Muted>]} />
            {series.website ? <RailList title={EVENT_WORDS.eventWebsite} items={[<TextLink key="w" href={series.website} external>{series.website.replace(/^https?:\/\//, "")}</TextLink>]} /> : null}
          </>
        }
      />
    </>
  );
}

/* =====================================================================
 * /events/[editionId] and its tabs
 * ===================================================================== */

export type EditionTab = "overview" | "programme" | "exhibitors" | "attendees" | "meetings" | "outcome";
const TAB_PATH: Record<EditionTab, string> = { overview: "", programme: "/programme", exhibitors: "/exhibitors", attendees: "/attendees", meetings: "/meetings", outcome: "/outcome" };

export async function EditionRecordPanel({ params, tab, searchParams }: { params: Promise<{ id: string }>; tab: EditionTab; searchParams?: Promise<SearchParams> }) {
  const { id } = await params;
  const header = await getEditionHeader(id);
  if (!header) notFound();
  if ("seriesId" in header) redirect(`/events/series/${header.seriesId}`);
  const sp = searchParams ? await searchParams : {};
  const owners = header.canEdit ? await listOwnerOptions() : [];
  const { edition, series, participation: p } = header;
  const base = `/events/${edition.id}`;

  const datesText = edition.startDate ? dateRange(edition.startDate, edition.endDate) : edition.dateText;
  const contextParts = [series.eventType ? W.eventType[series.eventType] : null, place(edition.city, edition.countryCode), datesText, W.cadence[series.cadence]].filter(Boolean).join(" · ");
  const contextLink =
    tab === "overview" && header.previous ? (
      <TextLink href={`/events/${header.previous.id}`}>{W.previousEdition(header.previous.label)}</TextLink>
    ) : (
      <TextLink href={`/events/series/${series.id}`}>{W.seriesLink(series.name)}</TextLink>
    );
  const website = edition.url ?? series.website;
  const partners = await getEditionPartners(edition.id);

  const body =
    tab === "overview" ? await overviewTab(header, partners, sp)
    : tab === "programme" ? await programmeTab(header)
    : tab === "exhibitors" ? await exhibitorsTab(header)
    : tab === "attendees" ? await attendeesTab(header, sp)
    : tab === "meetings" ? await meetingsTab(header, owners)
    : await outcomeTab(header);

  return (
    <>
      <PageHeader
        title={header.title}
        description={
          <>
            {contextParts ? `${contextParts} · ` : ""}
            {contextLink}
          </>
        }
        actions={
          <>
            {header.canEdit ? <AttendingSelect editionId={edition.id} decision={p?.decision ?? "undecided"} /> : null}
            {website ? (
              <a className={kitStyles.btn} href={website} target="_blank" rel="noreferrer noopener">
                {W8.openWebsite} ↗
              </a>
            ) : null}
            {header.canEdit ? (
              <DecideGoNoGoButton
                editionId={edition.id}
                owners={owners}
                variant="secondary"
                current={p ? { decision: p.decision, kind: p.kind, ownerUserId: p.ownerUserId, budget: p.budget, currency: p.currency, note: p.note } : null}
              />
            ) : null}
          </>
        }
      />
      <div className={st.headerTags}>
        <SegmentTags segments={series.segments} />
        <StatusLine items={[W.editionStatus[edition.status], p && p.decision !== "undecided" ? goNoGo(p.decision, p.kind) : W.goNoGoLine.undecided]} />
        {partners.length ? (
          <>
            <Small>{W8.partnersAttending}:</Small>
            <PartnerChips partners={partners} />
          </>
        ) : null}
      </div>
      <Tabs
        label="Edition"
        active={`${base}${TAB_PATH[tab]}`}
        items={(Object.keys(TAB_PATH) as EditionTab[]).map((t) => ({ label: W.tabs[t], href: `${base}${TAB_PATH[t]}` }))}
      />
      {body}
    </>
  );
}

/** Exhibitors of this edition, else of the previous one (lists are often published late). */
async function exhibitorsOrPrevious(h: EditionHeader): Promise<{ rows: ExhibitorRow[]; label: string; fromPrevious: boolean }> {
  const own = await getEditionExhibitors(h.edition.id);
  if (own.length > 0 || !h.previous) return { rows: own, label: h.edition.label, fromPrevious: false };
  return { rows: await getEditionExhibitors(h.previous.id), label: h.previous.label, fromPrevious: true };
}

type PartnerRows = Awaited<ReturnType<typeof getEditionPartners>>;

function Pair({ label, value }: { label: string; value: ReactNode | null }) {
  return (
    <div className={st.pair}>
      <Small>{label}</Small>
      <span className={st.pairValue} data-empty={value === null ? "yes" : undefined}>
        {value ?? W.notFound}
      </span>
    </div>
  );
}

/** Overview (boards V10_EventPage / V10_EventPageISC): Details, call for speakers, overview, our accounts,
 * editions of the series; the side column starts at the top with Partners attending, then Speakers. */
async function overviewTab(h: EditionHeader, partners: PartnerRows, sp: SearchParams) {
  const p = h.participation;
  const e = h.edition;
  const now = new Date().toISOString().slice(0, 10);
  const [ex, whyGo, user, extras, people] = await Promise.all([
    exhibitorsOrPrevious(h),
    getEventWhyGo([e.id]),
    requireUser(),
    getEditionExtras(e.id, h.series.id),
    getEditionPeople(e.id),
  ]);
  const canWrite = user.tokenRole === "approver" || user.tokenRole === "admin";
  const speakers = people.filter((x) => x.role === "speaker" || x.role === "panellist");
  const rows: Array<[string, ReactNode]> = [
    [W.col.goNoGo, goNoGo(p?.decision, p?.kind)],
    [W.howTakePart, p?.kind ? W.kind[p.kind] : W.undecided],
    [W.ownerLabel, p?.ownerName ?? <Muted>{W.notSet}</Muted>],
    [W.budgetLabel, money(p?.budget ?? null, p?.currency ?? null) ?? <Muted>{W.notSet}</Muted>],
  ];
  if (p?.note) rows.push([W.noteLabel, p.note]);

  const until = e.startDate ? daysUntil(e.startDate, now) : null;
  const website = e.url ?? h.series.website;
  const details = (
    <Card
      title={W8.details}
      icon={<Icon name="events" size={16} />}
      action={
        h.canEdit ? (
          <EditDetailsButton
            editionId={e.id}
            seriesId={h.series.id}
            current={{ venue: e.venue, organiserEmail: e.organiserEmail, cfsDeadline: e.cfsDeadline, cfsUrl: e.cfsUrl, segments: h.series.segments }}
          />
        ) : undefined
      }
    >
      <div className={st.detailGrid}>
        <Pair
          label={W8.dates}
          value={
            e.startDate ? (
              <>
                <Num>{dateRange(e.startDate, e.endDate)}</Num>
                {until !== null && until >= 0 ? <Small> {W8.inDays(until)}</Small> : null}
              </>
            ) : (e.dateText ?? null)
          }
        />
        <Pair label={W8.venue} value={e.venue} />
        <Pair label={W8.city} value={place(e.city, e.countryCode) || null} />
        <Pair label={W8.eventType} value={h.series.eventType ? W.eventType[h.series.eventType] : null} />
        <Pair label={W8.organiser} value={h.organiserName && h.series.organiserAccountId ? <TextLink href={`/accounts/${h.series.organiserAccountId}`}>{h.organiserName}</TextLink> : null} />
        <Pair label={W8.organiserEmail} value={e.organiserEmail ? <TextLink href={`mailto:${e.organiserEmail}`} external>{e.organiserEmail}</TextLink> : null} />
        <Pair label={W8.website} value={website ? <TextLink href={website} external>{website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</TextLink> : null} />
        <Pair label={W8.status} value={W.editionStatus[e.status]} />
        <Pair label={W8.segmentLabel} value={h.series.segments.length ? <SegmentTags segments={h.series.segments} /> : <Muted>{W8.segmentNotSet}</Muted>} />
      </div>
    </Card>
  );

  const cs = cfsState(e.cfsDeadline, e.cfsUrl, now);
  const cfs = (
    <section className={st.cfs} aria-label={W8.cfs}>
      <div className={st.cfsText}>
        <b>
          {W8.cfs}:{" "}
          {cs === "open" && e.cfsDeadline ? W8.cfsOpen(formatDay(e.cfsDeadline))
          : cs === "closed" && e.cfsDeadline ? W8.cfsClosed(formatDay(e.cfsDeadline))
          : cs === "open_no_date" ? W8.cfsNoDate
          : W8.cfsNotFound}
        </b>
        {cs === "not_found" ? <Small>{W8.cfsNotFoundText}</Small> : null}
      </div>
      {e.cfsUrl ? (
        <a className={kitStyles.btn} href={e.cfsUrl} target="_blank" rel="noreferrer noopener">
          {cs === "closed" ? W8.openSpeakerPage : W8.applyToSpeak} ↗
        </a>
      ) : null}
    </section>
  );

  const accountFilter = parseAccountFilter(sp.accounts);
  const shownAccounts = extras.accounts.filter((r) => keepAccount(accountFilter, r));
  const countryOf = await accountCountries(shownAccounts.map((r) => r.accountId));
  const accountsHref = (f: string) => (f === "all" ? `/events/${e.id}` : `/events/${e.id}?accounts=${f}`);
  const accountsTable = (
    <DataTable
      title={W8.accountsTitle}
      icon={<Icon name="accounts" size={16} />}
      caption={W8.accountsTitle}
      howToRead={[
        { term: W.col.account, text: "Every account in the app at this edition, through a contact (speaker, panellist) or as a company (exhibitor, sponsor, delegation). Pending review means it is known here only from rows nobody has kept yet. Partners are listed on the right." },
        { term: W8.flagsCol, text: "Customer: a live customer in Argus or FlytForce. Open deal: an open deal in FlytForce or Argus. MQL: a Marketing Qualified Lead. Champion: one of its contacts is a Champion. Tier 1 or 2: a target account. With none of these, the cell shows its tier. The table lists customers first, then open deals, MQLs, champions and target accounts." },
        { term: W8.role, text: "How the account's people or the account itself are listed at the edition." },
        { term: W.col.contact, text: "How many of the account's people are listed at the edition." },
      ]}
      action={
        <QuickViews
          items={ACCOUNT_FILTERS.map((f) => ({
            label: W8.accountsFilter[f],
            href: accountsHref(f),
            count: extras.accounts.filter((r) => keepAccount(f, r)).length,
            active: f === accountFilter,
          }))}
        />
      }
      rows={shownAccounts}
      rowKey={(r) => r.accountId}
      columns={[
        {
          key: "account",
          header: W.col.account,
          cell: (r) => (
            <Stack gap={1}>
              <TextLink href={`/accounts/${r.accountId}`}>{r.name}</TextLink>
              {countryOf.get(r.accountId) ? <Small>{countryName(countryOf.get(r.accountId) ?? "")}</Small> : null}
              {r.pending ? <PendingReviewMark /> : null}
            </Stack>
          ),
        },
        {
          key: "status",
          header: W8.flagsCol,
          help: W8.flagsHelp,
          cell: (r) => (
            <span className={st.tags}>
              {r.isCustomer ? <Tag tone="leads">{W8.accountFlags.customer}</Tag> : null}
              {r.hasOpenDeal ? <Tag tone="outreach">{W8.accountFlags.openDeal}</Tag> : null}
              {r.isMql ? <Tag tone="leads">{W8.accountFlags.mql}</Tag> : null}
              {r.hasChampion ? <Tag tone="contacts">{W8.accountFlags.champion}</Tag> : null}
              {r.tier === 1 || r.tier === 2 ? <Tag tone="accounts">{W8.accountFlags.tier(r.tier)}</Tag> : null}
              {/* Never a blank cell (owner, 18 Nov 2026: "what is status here?"): with no tag, say the tier. */}
              {!r.isCustomer && !r.hasOpenDeal && !r.isMql && !r.hasChampion && r.tier !== 1 && r.tier !== 2 ? (
                <Muted>{r.tier ? W8.accountFlags.tier(r.tier) : V7_LEAD_WORDS.tierShort(null)}</Muted>
              ) : null}
            </span>
          ),
        },
        { key: "role", header: W8.role, cell: (r) => r.roles.map((x) => (EVENT_WORDS.appearanceRoles as Record<string, string>)[x] ?? (EVENT_WORDS.presenceRoles as Record<string, string>)[x] ?? x).join(", ") },
        { key: "people", header: W.col.contact, align: "right", cell: (r) => <Num>{r.people}</Num> },
      ]}
      empty={<EmptyState title={accountFilter === "all" ? W8.noAccounts : W8.noAccountsFiltered} />}
    />
  );

  const editionsTable = (
    <DataTable
      title={W8.editionsOf(h.series.name)}
      icon={<Icon name="events" size={16} />}
      caption={W8.editionsOf(h.series.name)}
      action={<TextLink href={`/events/series/${h.series.id}`}>{W8.openSeries}</TextLink>}
      rows={extras.editions}
      rowKey={(r) => r.id}
      columns={[
        { key: "edition", header: W.col.edition, cell: (r) => (r.current ? <b>{r.label}</b> : <TextLink href={`/events/${r.id}`}>{r.label}</TextLink>) },
        { key: "date", header: W.col.date, cell: (r) => (r.dateText ? <Num>{r.dateText}</Num> : <Muted>{W.notFound}</Muted>) },
        { key: "speakers", header: W8.speakersTitle, align: "right", cell: (r) => <Num>{r.speakers}</Num> },
        { key: "accounts", header: W8.seriesCol.accounts, align: "right", cell: (r) => <Num>{r.accounts}</Num> },
        { key: "attending", header: W8.attending, cell: (r) => W8.attendingChoice[r.decision] },
      ]}
      howToRead={[
        { term: W.col.edition, text: "Every edition of the series, newest first; this edition is in bold." },
        { term: W.col.date, text: "The day the edition starts, or only its month or year when that is all that is known; Not found yet when nothing is." },
        { term: W8.speakersTitle, text: "Speakers and panellists listed at the edition, each counted once." },
        { term: W8.seriesCol.accounts, text: "Accounts in the app at the edition, through their people or listed as a company, each counted once." },
        { term: W8.attending, text: "Whether we attend: Yes, Maybe, No, or Not set." },
      ]}
    />
  );

  const partnersCard = (
    <Card title={W8.partnersAttending} icon={<Icon name="accounts" size={16} />} action={<TextLink href="/partners">{W8.openPartners}</TextLink>}>
      {partners.length === 0 ? (
        <Muted>{W8.noPartnerLong}</Muted>
      ) : (
        <div className={st.sideList}>
          {partners.map((x) => (
            // Owner, 18 Nov 2026: one clear row per partner: name and type on one line, its role and people under it.
            <div key={x.partnerId} className={st.partnerRow}>
              <div className={st.partnerRowHead}>
                <Link href={`/partners/${x.partnerId}`} className={st.partnerName}>
                  {x.name}
                </Link>
                <span className={st.partnerType}>{PARTNER_WORDS.types[x.type]}</span>
              </div>
              {x.roles.length ? <Small>{x.roles.map((r) => (EVENT_WORDS.presenceRoles as Record<string, string>)[r] ?? r).join(", ")}</Small> : null}
              {x.people.map((pp) => (
                <Small key={pp.personId}>
                  <TextLink href={`/contacts/${pp.personId}`}>{pp.name}</TextLink>
                  {`, ${(EVENT_WORDS.appearanceRoles as Record<string, string>)[pp.role] ?? pp.role}`}
                </Small>
              ))}
            </div>
          ))}
        </div>
      )}
    </Card>
  );

  const speakersCard = (
    <Card
      title={
        <>
          {W8.speakersTitle} <Small>{speakers.length}</Small>
        </>
      }
      icon={<Icon name="contacts" size={16} />}
    >
      {speakers.length === 0 ? (
        <Muted>{W8.noSpeakers}</Muted>
      ) : (
        <div className={st.sideList}>
          {speakers.slice(0, 8).map((x) => (
            <div key={x.appearanceId} className={st.sideItem}>
              <TextLink href={`/people/${x.personId}`}>{x.personName}</TextLink>
              {x.accountName ? <Small>{x.accountName}</Small> : null}
              {x.topic ? <span className={st.topic}>{x.topic}</span> : null}
              {x.pending ? <PendingReviewMark /> : null}
            </div>
          ))}
          {speakers.length > 8 ? <TextLink href={`/events/${e.id}/programme`}>{W8.allSpeakers(speakers.length)}</TextLink> : null}
        </div>
      )}
    </Card>
  );

  return (
    <div className={st.editionGrid}>
      <div className={st.col}>
        {details}
        <EditionPendingCard editionId={e.id} editionTitle={h.title} />
        {cfs}
        <Section title={W8.overview} id="why-go" action={canWrite ? <WriteNowButton step="event_why_go" itemKey={e.id} /> : undefined}>
          <AiText text={whyGo.get(e.id) ?? null} />
        </Section>
        <Section title={W.participation} id="participation">
          <dl style={{ display: "grid", gridTemplateColumns: "minmax(0, 220px) minmax(0, 1fr)", gap: "var(--s2) var(--s4)", margin: 0 }}>
            {rows.map(([k, v]) => (
              <div key={k} style={{ display: "contents" }}>
                <dt>
                  <Muted>{k}</Muted>
                </dt>
                <dd style={{ margin: 0 }}>{v}</dd>
              </div>
            ))}
          </dl>
          {p?.decidedByName && p.decidedAt ? <Small>{W.decidedBy(p.decidedByName, formatDay(p.decidedAt))}</Small> : null}
          <Small>{W.participationHelp}</Small>
        </Section>
        {accountsTable}
        {editionsTable}
      </div>
      <aside className={st.col} aria-label={W8.partnersAttending}>
        {partnersCard}
        {speakersCard}
        <Card
          title={
            <>
              {W.exhibitorsIn(ex.label)} <Small>{ex.rows.length}</Small>
            </>
          }
          icon={<Icon name="accounts" size={16} />}
        >
          <div className={st.sideList}>
            {ex.rows.length === 0 ? <Muted>{W.noneKnownYet}</Muted> : null}
            {ex.rows.slice(0, 6).map((r) => (
              <div key={r.id} className={st.sideItem}>
                <TextLink href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink>
                {r.pending ? <PendingReviewMark /> : null}
              </div>
            ))}
            {ex.rows.length ? <TextLink href={`/events/${e.id}/exhibitors`}>{W.seeExhibitors}</TextLink> : null}
          </div>
        </Card>
      </aside>
    </div>
  );
}

const PROGRAMME_ROLES = new Set(["speaker", "panellist", "organiser"]);

async function programmeTab(h: EditionHeader) {
  const people = (await getEditionPeople(h.edition.id)).filter((x) => PROGRAMME_ROLES.has(x.role));
  const prev = h.previous ? await getEditionExhibitors(h.previous.id) : [];
  const cols: Column<PersonAtEdition>[] = [
    {
      key: "contact",
      header: W.col.contact,
      cell: (r) => (
        <Stack gap={1}>
          <TextLink href={`/people/${r.personId}`}>{r.personName}</TextLink>
          {r.pending ? <PendingReviewMark /> : null}
        </Stack>
      ),
    },
    { key: "account", header: W.col.account, cell: (r) => (r.accountId ? <TextLink href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink> : <Muted>{W.notFound}</Muted>) },
    { key: "role", header: W.col.roleAtEvent, cell: (r) => EVENT_WORDS.appearanceRoles[r.role] },
    { key: "topic", header: W.col.topic, cell: (r) => r.topic ?? <Muted>{W.notFound}</Muted> },
  ];
  return (
    <RecordLayout
      main={
        <Section title={W.programme} icon={<Icon name="events" size={16} />} id="programme" action={people.length ? <LinkButton href="/add-page">{W.addProgramme}</LinkButton> : undefined}>
          {people.length === 0 ? (
            <EmptyState title={W.notPublished} action={<LinkButton href="/add-page">{W.addProgramme}</LinkButton>}>
              {W.programmeEmptyText(h.edition.label)}
            </EmptyState>
          ) : (
            <DataTable
              caption={W.programme}
              columns={cols}
              rows={people}
              rowKey={(r) => r.appearanceId}
              howToRead={[
                { term: W.col.contact, text: "A speaker, panellist or organiser on the edition's programme. Pending review means nobody has kept the row yet." },
                { term: W.col.account, text: "The account where the person works now; Not found yet when no current job is recorded." },
                { term: W.col.roleAtEvent, text: "Speaker, Panelist or Organizer, as the programme lists them." },
                { term: W.col.topic, text: "The talk or panel topic from the programme; Not found yet when none is saved." },
              ]}
            />
          )}
        </Section>
      }
      rail={
        <RailList
          title={W.lastEdition}
          items={[h.previous ? W.lastEditionLine(h.previous.label, prev.length) : <Muted>{W.noPrevious}</Muted>]}
          foot={h.previous && prev.length ? <TextLink href={`/events/${h.previous.id}/exhibitors`}>{W.seeExhibitors}</TextLink> : undefined}
        />
      }
    />
  );
}

async function exhibitorsTab(h: EditionHeader) {
  const ex = await exhibitorsOrPrevious(h);
  const withDock = ex.rows.filter((r) => r.docks.length > 0);
  const vendors = [...new Set(withDock.flatMap((r) => r.docks))].sort();
  const country = h.edition.countryCode ?? h.series.usualCountry;
  const cols: Column<ExhibitorRow>[] = [
    {
      key: "account",
      header: W.col.account,
      cell: (r) => (
        <Stack gap={1}>
          <TextLink href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink>
          {r.pending ? <PendingReviewMark /> : null}
        </Stack>
      ),
    },
    {
      key: "showed",
      header: W.col.whatShowed,
      cell: (r) => (
        <Stack gap={1}>
          <span>{r.words}</span>
          <Small>
            {EVENT_WORDS.presenceRoles[r.role]}, <TextLink href={`/pages/${r.sourceItemId}`}>Source</TextLink>
          </Small>
        </Stack>
      ),
    },
    { key: "dock", header: W.col.dock, cell: (r) => (r.docks.length ? r.docks.join(", ") : <Muted>{W.noneFound}</Muted>) },
  ];
  return (
    <RecordLayout
      main={
        <Section title={W.exhibitors} icon={<Icon name="events" size={16} />} id="exhibitors" description={ex.fromPrevious ? W.showingEdition(h.edition.label, ex.label) : undefined}>
          <DataTable
            caption={W.exhibitors}
            columns={cols}
            rows={ex.rows}
            rowKey={(r) => r.id}
            empty={<EmptyState title={W.noExhibitors}>{W.noExhibitorsText}</EmptyState>}
            foot={ex.rows.length ? <span>{W.agenciesAt(new Set(ex.rows.map((r) => r.accountId)).size, ex.label)}</span> : undefined}
            howToRead={[
              { term: W.col.account, text: "An account listed at the edition as a company. When this edition's list is not saved yet, the last edition's list is shown. Accounts with a dock come first." },
              { term: W.col.whatShowed, text: "The words on the saved page about the account, with its role (Exhibitor, Presenter, Delegation, Sponsor or Organiser) and a link to the page." },
              { term: W.col.dock, text: "Dock makers named in the account's dock facts, Verified or not; Unknown when a fact names no maker, None found when there is no dock fact." },
            ]}
          />
        </Section>
      }
      rail={
        <RailList
          title={W.kfWithDock}
          count={withDock.length}
          items={withDock.length ? withDock.map((r) => <TextLink key={r.id} href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink>) : [<Muted key="none">{W.noneFound}</Muted>]}
          foot={
            <>
              {vendors.length ? <Small>{vendors.join(", ")}</Small> : null}
              {country ? <TextLink href={`/countries/${country}`}>{W.marketLink(countryName(country))}</TextLink> : null}
            </>
          }
        />
      }
    />
  );
}

const ATTENDEE_VIEWS = ["all", "champions", "leads", "customers"] as const;
type AttendeeView = (typeof ATTENDEE_VIEWS)[number];

async function attendeesTab(h: EditionHeader, sp: SearchParams) {
  const lp = listParams(`/events/${h.edition.id}/attendees`, sp);
  const raw = lp.get("view");
  const view: AttendeeView = (ATTENDEE_VIEWS as readonly string[]).includes(raw) ? (raw as AttendeeView) : "all";
  const people = await getEditionPeople(h.edition.id);
  const match: Record<AttendeeView, (p: PersonAtEdition) => boolean> = { all: () => true, champions: (p) => p.isChampion, leads: (p) => p.hasOpenLead, customers: (p) => p.isCustomer };
  const rows = people.filter(match[view]);
  const shown = rows.slice(lp.offset, lp.offset + lp.pageSize);
  const targets = [...new Map(people.filter((p) => p.accountId && (p.tier === 1 || p.tier === 2)).map((p) => [p.accountId, p])).values()];
  const flags = (p: PersonAtEdition) =>
    [p.isChampion && W.flags.champion, p.hasOpenLead && W.flags.lead, p.isCustomer && W.flags.customer, (p.tier === 1 || p.tier === 2) && W.flags.target].filter(Boolean).join(", ");
  const cols: Column<PersonAtEdition>[] = [
    {
      key: "contact",
      header: W.col.contact,
      cell: (r) => (
        <Stack gap={1}>
          <TextLink href={`/people/${r.personId}`}>{r.personName}</TextLink>
          {r.pending ? <PendingReviewMark /> : null}
        </Stack>
      ),
    },
    { key: "account", header: W.col.account, cell: (r) => (r.accountId ? <TextLink href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink> : <Muted>{W.notFound}</Muted>) },
    { key: "role", header: W.col.roleAtEvent, cell: (r) => EVENT_WORDS.appearanceRoles[r.role] },
    { key: "status", header: W.col.status, cell: (r) => flags(r) || <Muted>{W.none}</Muted> },
  ];
  return (
    <RecordLayout
      main={
        <Section title={W.attendees} icon={<Icon name="events" size={16} />} id="attendees" action={h.canEdit ? <AddAttendeesButton editionId={h.edition.id} /> : undefined}>
          {people.length > 0 ? (
            <QuickViews
              items={ATTENDEE_VIEWS.map((v) => ({ label: W.views[v], href: lp.href({ view: v === "all" ? null : v }), count: people.filter(match[v]).length, active: v === view }))}
            />
          ) : null}
          <DataTable
            caption={W.attendees}
            columns={cols}
            rows={shown}
            rowKey={(r) => r.appearanceId}
            empty={people.length === 0 ? <EmptyState title={W.noAttendees}>{W.noAttendeesText}</EmptyState> : <EmptyState title="No attendees match this view." action={<TextLink href={lp.href({ view: null })}>{W.views.all}</TextLink>} />}
            foot={rows.length > 0 ? <Pager page={lp.page} pageSize={lp.pageSize} total={rows.length} hrefFor={(p) => lp.href({ page: p })} sortNote="champions and leads first" /> : undefined}
            howToRead={[
              { term: W.col.contact, text: "A person listed at the edition in any role; opens their contact page. Pending review means nobody has kept the row yet." },
              { term: W.col.account, text: "The account where the person works now; Not found yet when no current job is recorded." },
              { term: W.col.roleAtEvent, text: "Speaker, Panelist, Attendee, Exhibitor or Organizer." },
              { term: W.col.status, text: "Champion: the person is a Champion at that account. Lead: the account is an MQL. Customer: the account is a live customer in the CRM. Target account: the account is Tier 1 or 2. Champions come first, then leads." },
            ]}
          />
        </Section>
      }
      rail={
        <RailList
          title={W.targetExpected}
          count={targets.length}
          items={targets.length ? targets.map((t) => <TextLink key={t.accountId} href={`/accounts/${t.accountId}`}>{t.accountName}</TextLink>) : [<Muted key="none">{W.noneKnownYet}</Muted>]}
        />
      }
    />
  );
}

async function meetingsTab(h: EditionHeader, owners: Array<{ id: string; name: string }>) {
  const [meetings, ex] = await Promise.all([getEditionMeetings(h.edition.id), exhibitorsOrPrevious(h)]);
  const docks = await getDockVendors([...new Set(ex.rows.map((r) => r.accountId))]);
  const toMeet = [...new Map(ex.rows.filter((r) => (docks.get(r.accountId) ?? []).length > 0).map((r) => [r.accountId, r])).values()];
  const when = (iso: string | null) => (iso ? `${formatDay(iso)}, ${iso.slice(11, 16)}` : W.notFound);
  const cols: Column<MeetingRow>[] = [
    { key: "contact", header: W.col.contact, cell: (r) => <TextLink href={`/people/${r.personId}`}>{r.personName}</TextLink> },
    { key: "account", header: W.col.account, cell: (r) => <TextLink href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink> },
    { key: "when", header: W.col.when, cell: (r) => <Num>{when(r.meetAt)}</Num> },
    { key: "owner", header: W.col.owner, cell: (r) => r.ownerName ?? <Muted>{W.notSet}</Muted> },
    { key: "goal", header: W.col.goal, cell: (r) => r.goal ?? <Muted>{W.notSet}</Muted> },
    {
      key: "status",
      header: W.col.status,
      cell: (r) => (
        <Stack gap={1}>
          <span>{W.meetingStatus[r.status]}</span>
          {h.canEdit ? <MeetingStatusButtons meetingId={r.id} status={r.status} /> : null}
        </Stack>
      ),
    },
  ];
  return (
    <RecordLayout
      main={
        <Section title={W.meetings} icon={<Icon name="events" size={16} />} id="meetings" action={h.canEdit ? <AddMeetingButton editionId={h.edition.id} owners={owners} /> : undefined}>
          <DataTable
            caption={W.meetings}
            columns={cols}
            rows={meetings}
            rowKey={(r) => r.id}
            empty={<EmptyState title={W.noMeetings}>{W.noMeetingsText}</EmptyState>}
            foot={meetings.length ? <span>Soonest first, no time last</span> : undefined}
            howToRead={[
              { term: W.col.contact, text: "The person we plan to meet at the edition." },
              { term: W.col.account, text: "The account the meeting is with." },
              { term: W.col.when, text: "The day and time of the meeting, soonest first; Not found yet when no time is set." },
              { term: W.col.owner, text: "Who on our side holds the meeting; Not set when nobody is chosen." },
              { term: W.col.goal, text: "What the meeting is for, as written when it was added." },
              { term: W.col.status, text: "Planned, Held or Cancelled, set by a person." },
            ]}
          />
        </Section>
      }
      rail={
        <RailList
          title={W.whoToMeet}
          count={toMeet.length}
          items={toMeet.length ? toMeet.map((r) => <TextLink key={r.accountId} href={`/accounts/${r.accountId}`}>{r.accountName}</TextLink>) : [<Muted key="none">{W.noneKnownYet}</Muted>]}
          foot={toMeet.length ? <Small>{W.exhibitedLastTime}</Small> : undefined}
        />
      }
    />
  );
}

async function outcomeTab(h: EditionHeader) {
  const ids = [h.edition.id, ...(h.previous ? [h.previous.id] : [])];
  const outcomes = await getEditionOutcomes(ids);
  const o = outcomes.get(h.edition.id);
  const state = outcomeState({ decision: o?.decision ?? null, kind: o?.kind ?? null, eventOver: o?.eventOver ?? false });
  const measured = state === "measured" && o;
  const value = (v: ReactNode, about: string) => (
    <Stack gap={1}>
      {measured ? <b>{v}</b> : null}
      <span>{about}</span>
    </Stack>
  );
  const items: Array<[string, ReactNode]> = [
    [W.cost, value(money(o?.cost ?? null, o?.currency ?? null) ?? W.notSet, W.costAbout)],
    [W.accountsMet, value(<Num>{o?.accountsMet ?? 0}</Num>, W.accountsMetAbout)],
    [W.activitySince, value(<Num>{o?.activitySince ?? 0}</Num>, W.activitySinceAbout)],
    [W.inbound, value(<Num>{o?.inboundRequests ?? 0}</Num>, W.inboundAbout)],
  ];
  const status =
    state === "undecided" ? { title: W.notStarted, text: W.notStartedUndecided }
    : state === "no_go" ? { title: W.decision.no_go, text: W.noGoText }
    : state === "before" ? { title: W.notStarted, text: W.notStartedBefore }
    : { title: W.completed, text: W.completedText };
  const prev = h.previous ? outcomes.get(h.previous.id) : undefined;
  const prevState = prev ? outcomeState({ decision: prev.decision, kind: prev.kind, eventOver: prev.eventOver }) : null;
  return (
    <RecordLayout
      main={
        <>
          <Section title={W.roi} id="roi" description={W.roiAbout}>
            <dl style={{ display: "grid", gridTemplateColumns: "minmax(0, 180px) minmax(0, 1fr)", gap: "var(--s3) var(--s4)", margin: 0 }}>
              {items.map(([k, v]) => (
                <div key={k} style={{ display: "contents" }}>
                  <dt>
                    <Muted>{k}</Muted>
                  </dt>
                  <dd style={{ margin: 0 }}>{v}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section title={W.status} id="roi-status">
            <EmptyState title={status.title}>{status.text}</EmptyState>
          </Section>
        </>
      }
      rail={
        <RailList
          title={W.previousEditionTitle}
          items={[
            !h.previous ? <Muted key="n">{W.noPrevious}</Muted>
            : prevState === "measured" && prev ? <TextLink key="p" href={`/events/${h.previous.id}/outcome`}>{W.previousRoi(h.previous.label, prev.accountsMet)}</TextLink>
            : <Muted key="p">{W.previousNoRoi(h.previous.label)}</Muted>,
          ]}
        />
      }
    />
  );
}
