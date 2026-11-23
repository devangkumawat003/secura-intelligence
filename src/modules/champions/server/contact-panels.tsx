import "server-only";
import { EnglishText } from "@/shared/ui/english";
import { parseSegment } from "@/shared/segment";
import Link from "next/link";
import type { ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import type { DockSummary } from "@/modules/claims";
import { getPersonCore, getPersonJobs } from "@/modules/people/server";
import { jobCheckCounts } from "@/modules/people";
import { getActiveBlock } from "@/modules/blocking/server";
import { QuoteText } from "@/modules/extraction";
import { getContactSummaryText, getEnglish, WriteNowButton } from "@/modules/extraction/server";
import { EventRowProof, EventRowReview, PendingReviewMark } from "@/modules/events/server";
import { requireUser } from "@/shared/auth/session";
import {
  AiText,
  Card,
  CellSub,
  DataTable,
  EmptyState,
  EVIDENCE_WORD,
  FilterBar,
  formatDay,
  KeyFields,
  LinkButton,
  listParams,
  Muted,
  PageHeader,
  Pager,
  PlainList,
  QuickViews,
  SegmentTabs,
  RecordLayout,
  RowCheckbox,
  Section,
  SelectAllCheckbox,
  Small,
  Stack,
  StatusLine,
  Tag,
  Tabs,
  TextLink,
  Timeline,
  H3,
  Row,
  ClearFiltersButton,
  kitStyles as ks,
  type Column,
  type Tone,
} from "@/shared/kit";
import { countryName, getScopeCountry, listScopeCountries } from "@/shared/shell/scope";
import { APPEARANCE_ROLE_WORDS, AUTO_ACCEPT_WORDS, CHAMPION_STATUS_WORDS, V7_ACCOUNT_WORDS as ACCOUNT_WORDS, V7_CONTACT_WORDS as W } from "@/shared/ui/words";
import {
  contactStatusLine,
  contactStatusWord,
  emailStateWord,
  isContactView,
  parseStatusFilter,
  roleLastConfirmedWord,
  STATUS_FILTER_OPTIONS,
  type ContactStatusFilter,
  type ContactView,
} from "../rules/contacts";
import { BlockContactButton, ConfirmStatusButton, ContactsSelection, VerifyJobButton, type VerifyJobFact } from "../ui/contact-actions";
import {
  getContactAppearances,
  getContactFacts,
  getContactHistory,
  getContactRows,
  getContactWarmPaths,
  listAccountContacts,
  listColleagues,
  listContacts,
  userName,
  type ContactFact,
  type ContactRow,
} from "./contacts";

type SP = Record<string, string | string[] | undefined>;

/* ---------------- shared cells ---------------- */

/** Contact status tag colours (design.md §0): Champion, Decision maker, Drone advocate. */
const STATUS_TONE: Partial<Record<string, Tone>> = { champion: "leads", decision_maker: "accounts", drone_advocate: "contacts" };

function StatusCell({ r }: { r: ContactRow }) {
  if (r.status) return <Tag tone={STATUS_TONE[r.status]}>{contactStatusWord(r.status)}</Tag>;
  if (r.aiProposed)
    return (
      <Stack gap={1}>
        <Tag tone={STATUS_TONE[r.aiProposed]}>{contactStatusWord(r.aiProposed)}</Tag>
        <Small>{W.proposedByAi}</Small>
      </Stack>
    );
  return <Muted>{W.statusNotSet}</Muted>;
}

function WhereToMeet({ r }: { r: ContactRow }) {
  if (!r.nextEvent) return <Muted>{W.noEventKnown}</Muted>;
  const label = `${r.nextEvent.name}${r.nextEvent.date ? ` · ${formatDay(r.nextEvent.date)}` : ""}`;
  return r.nextEvent.seriesId ? <Link href={`/events/${r.nextEvent.seriesId}`}>{label}</Link> : <span>{label}</span>;
}

const rowKey = (r: ContactRow) => `${r.personId}:${r.accountId}`;

function columns(withAccount: boolean, ids: string[], docks?: Map<string, DockSummary>): Column<ContactRow>[] {
  // Decision 30 (23 Nov 2026): frozen name, Status next to it, and on the list the account's country and dock.
  const cols: Column<ContactRow>[] = [
    { key: "sel", header: <SelectAllCheckbox ids={ids} />, frozen: 52, cell: (r) => <RowCheckbox id={rowKey(r)} /> },
    {
      key: "name",
      header: W.columns.name,
      frozen: true,
      width: "240px",
      cell: (r) => (
        <Stack gap={1}>
          <Link href={`/contacts/${r.personId}`} style={{ fontWeight: 500, textDecoration: "none" }}>
            {r.name}
          </Link>
          {r.former ? <Small>{W.former}</Small> : null}
        </Stack>
      ),
    },
    { key: "status", header: W.columns.status, help: W.statusHelp, cell: (r) => <StatusCell r={r} /> },
    { key: "title", header: W.columns.title, cell: (r) => (r.title ? <EnglishText text={r.title} /> : <Muted>—</Muted>) },
  ];
  if (withAccount)
    cols.push(
      {
        key: "account",
        header: W.columns.account,
        cell: (r) => (
          <>
            <Link href={`/accounts/${r.accountId}`}>{r.accountName}</Link>
            {r.countryCode ? <CellSub>{countryName(r.countryCode)}</CellSub> : null}
          </>
        ),
      },
      { key: "dock", header: ACCOUNT_WORDS.columns.dock, cell: (r) => <DockAtAccountCell dock={docks?.get(r.accountId)} /> },
    );
  cols.push(
    { key: "email", header: W.columns.email, cell: (r) => emailStateWord(r.emailState) },
    { key: "role", header: W.columns.roleLastConfirmed, cell: (r) => roleLastConfirmedWord(r.roleLastConfirmed) },
    { key: "meet", header: W.columns.whereToMeet, cell: (r) => <WhereToMeet r={r} /> },
  );
  return cols;
}

/** "How to read this table", one bullet per column (owner, 18 Nov 2026). */
function howToRead(withAccount: boolean) {
  return [
    { term: W.columns.name, text: "The person; Former when their job at this account has ended." },
    { term: W.columns.title, text: "The job title as the saved page writes it." },
    ...(withAccount
      ? [
          { term: W.columns.account, text: "The account where the person works or worked, with its country." },
          { term: ACCOUNT_WORDS.columns.dock, text: "The dock models at that account and how many docks; “4+” means at least 4." },
        ]
      : []),
    {
      term: W.columns.status,
      text: "Champion: spoke for drones in public and can influence buying. Decision maker: can influence buying, no pro-drone statement yet. Drone advocate: spoke for drones, no say in buying. A person sets the status, or the Auto-accept job accepts the AI's proposal with Undo on the account; a status the AI only proposed says Proposed by AI, and Not checked yet means neither.",
    },
    { term: W.columns.email, text: "Verified when the person has a work email checked as valid, Unverified when the only one found is risky, Not found when there is none." },
    { term: W.columns.roleLastConfirmed, text: "The month the person's role at this account was last confirmed; Not dated when it never was." },
    { term: W.columns.whereToMeet, text: "The next event edition, not yet ended, where the person is listed; No event known when there is none." },
  ];
}

function csvRows(rows: ContactRow[]) {
  return rows.map((r) => ({
    key: rowKey(r),
    name: r.name,
    title: r.title ?? "",
    account: r.accountName,
    status: r.status ? contactStatusWord(r.status) : W.statusNotSet,
    email: emailStateWord(r.emailState),
    roleLastConfirmed: roleLastConfirmedWord(r.roleLastConfirmed),
    whereToMeet: r.nextEvent ? r.nextEvent.name : W.noEventKnown,
  }));
}

/* ---------------- /contacts ---------------- */

/** `/contacts` (board V7_Contacts). Render inside <Suspense>. */
export async function ContactsListPanel({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/contacts", searchParams);
  const scope = await getScopeCountry();
  const viewParam = lp.get("view");
  const view: ContactView = isContactView(viewParam) ? viewParam : "all";
  const segment = parseSegment(lp.get("seg"));
  const [list, countries] = await Promise.all([
    listContacts({
      scopeCountry: scope,
      view,
      country: lp.get("country"),
      accountId: lp.get("account"),
      status: parseStatusFilter(lp.get("status")),
      q: lp.get("q"),
      offset: lp.offset,
      limit: lp.pageSize,
      segment,
    }),
    listScopeCountries(),
  ]);
  const filtered = Boolean(lp.get("country") || lp.get("account") || lp.get("status") || lp.get("q"));
  const ids = list.rows.map(rowKey);
  const docks = await getDockSummaries(list.rows.map((r) => r.accountId));
  return (
    <>
      <PageHeader title={W.title} description={W.description(list.counts.all)} actions={<LinkButton href="/add-page">{W.addContact}</LinkButton>} />
      <SegmentTabs lp={lp} segment={segment} />
      <QuickViews
        items={[
          { label: W.quickViews.tier12, href: lp.href({ view: "tier12" }), count: list.counts.tier12, active: view === "tier12" },
          { label: W.quickViews.champions, href: lp.href({ view: "champions" }), active: view === "champions" },
          { label: W.quickViews.decisionMakers, href: lp.href({ view: "decision_makers" }), active: view === "decision_makers" },
          { label: W.quickViews.all, href: lp.href({ view: null }), count: list.counts.all, active: view === "all" },
        ]}
      />
      <FilterBar
        keep={["view", "seg"]}
        selects={[
          ...(scope ? [] : [{ name: "country", label: W.filters.country, options: countries.map((c) => ({ value: c.code, label: c.name })) }]),
          { name: "account", label: W.filters.account, options: list.accountOptions },
          { name: "status", label: W.filters.status, options: STATUS_FILTER_OPTIONS },
        ]}
        search={{ label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
      />
      <ContactsSelection rows={csvRows(list.rows)}>
        <DataTable
          caption={W.title}
          rows={list.rows}
          rowKey={rowKey}
          columns={columns(true, ids, docks)}
          minWidth={1400}
          empty={
            filtered ? (
              <EmptyState title={W.empty} action={<ClearFiltersButton keep={["view", "seg"]} />} />
            ) : (
              <EmptyState title={W.emptyAll} />
            )
          }
          foot={<Pager page={lp.page} pageSize={lp.pageSize} total={list.total} hrefFor={(p) => lp.href({ page: p })} sortNote={W.sortNote} />}
          howToRead={howToRead(true)}
        />
      </ContactsSelection>
    </>
  );
}

/* ---------------- account page › Contacts (board V7_AccContacts) ---------------- */

/** The Contacts table for one account (board V7_AccContacts). Render inside <Suspense>. */
export async function AccountContactsPanel({
  accountId,
  status = "",
  title,
  icon,
  action,
}: {
  accountId: string;
  /** Quick view on the account's Contacts tab (board V9_AccContacts): "" = all, "none" = Not checked yet. */
  status?: ContactStatusFilter;
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  const all = await listAccountContacts(accountId);
  const rows = status === "" ? all : all.filter((r) => (status === "none" ? !r.status : r.status === status));
  const ids = rows.map(rowKey);
  return (
    <ContactsSelection rows={csvRows(rows)}>
      <DataTable
        caption={W.title}
        title={title}
        icon={icon}
        action={action}
        rows={rows}
        rowKey={rowKey}
        columns={columns(false, ids)}
        empty={<EmptyState title={W.emptyAll} />}
        foot={<span>{W.accFoot(rows.length)}</span>}
        howToRead={howToRead(false)}
      />
    </ContactsSelection>
  );
}

/* ---------------- /contacts/[id] ---------------- */

export type ContactTab = "overview" | "activity" | "history";

function FactItem({ f, english }: { f: ContactFact; english?: string | null }) {
  const evidence = `${f.sourceLabel ?? ""}${f.sourceLabel ? ", " : ""}${W.source(f.sources)} · ${EVIDENCE_WORD[f.confidence]}${f.setByHand ? " · Set by hand" : ""}`;
  const source = f.sourceUrl ? (
    <a href={f.sourceUrl} target="_blank" rel="noreferrer">
      {evidence}
    </a>
  ) : (
    evidence
  );
  return (
    <article style={{ padding: "12px 0", borderBottom: "1px solid var(--hairline)" }}>
      {f.quote ? (
        // English first, the original under it (owner, 18 Nov 2026; S-local-70).
        <Stack gap={1}>
          <QuoteText text={f.quote} english={f.quoteEnglish ?? english ?? null} sourceItemId={null} />
          <Small>{source}</Small>
        </Stack>
      ) : (
        <Stack gap={1}>
          <span>{f.sentence}</span>
          <Small>{source}</Small>
        </Stack>
      )}
    </article>
  );
}

/** Verify job choices (S-local-61): the person's role and appearance facts at this job's agency. */
function jobProofFacts(facts: ContactFact[], accountId: string): VerifyJobFact[] {
  return facts
    .filter((f) => f.accountId === accountId && (f.claimType === "person_role" || f.claimType === "appearance") && f.confidence !== "sources_disagree")
    .map((f) => ({ id: f.id, text: `${f.sentence} · ${EVIDENCE_WORD[f.confidence]}`, pageDate: f.pageDate, counts: jobCheckCounts(f.pageDate ? `${f.pageDate}T00:00:00Z` : null, new Date()) }));
}

function nextStep(r: ContactRow | null): string | null {
  if (!r) return null;
  if (r.emailState === "not_found") return "Find a work email on a public page, then confirm the status.";
  if (!r.status) return "Confirm the status.";
  return null;
}

/** Contact record (boards V7_Contact, V7_ContactActivity, V7_ContactHistory). Render inside <Suspense>. */
export async function ContactRecordPanel({ personId, tab }: { personId: string; tab: ContactTab }) {
  const core = await getPersonCore(personId);
  if (core.status === "not_found") notFound();
  if (core.status === "merged") redirect(`/contacts/${core.winnerId}${tab === "overview" ? "" : `/${tab}`}`);
  const person = core.person;
  const [rows, block] = await Promise.all([getContactRows(person.id), getActiveBlock({ kind: "person", personId: person.id, label: person.name })]);
  const main = rows[0] ?? null;
  const setBy = main?.status && main.origin === "manual" ? await userName(main.setBy) : null;
  const base = `/contacts/${person.id}`;
  // S-local-70: English for the titles on this page (header now; jobs and colleagues below add theirs).
  const titleEnglish = await getEnglish(rows.map((r) => r.title));
  const country = countryName(main?.countryCode ?? person.countryCode);

  const header = (
    <PageHeader
      title={person.name}
      description={
        main ? (
          <span>
            {main.title ? (
              <>
                <EnglishText text={main.title} english={titleEnglish.get(main.title)} showOriginal />
                {" at "}
              </>
            ) : null}
            <Link href={`/accounts/${main.accountId}`}>{main.accountName}</Link>
            {country ? `, ${country}` : ""}
          </span>
        ) : (
          W.noAccount
        )
      }
      actions={
        <>
          {main ? (
            <ConfirmStatusButton
              personId={person.id}
              accountId={main.accountId}
              championId={main.championId}
              current={main.status}
              aiProposed={main.aiProposed}
              aiAnswerId={main.aiAnswerId}
            />
          ) : null}
          {block ? null : <BlockContactButton personId={person.id} label={person.name} />}
        </>
      }
    />
  );
  const statusLine = (
    <StatusLine
      items={[
        main ? contactStatusLine({ status: main.status, origin: main.origin, aiProposed: main.aiProposed, emailState: main.emailState, former: main.former }) : null,
        block ? `Blocked${block.strength === "never" ? " (Never)" : ""}` : null,
      ]}
    />
  );
  const keyFields = main ? (
    <KeyFields
      fields={[
        {
          label: W.keyFields.status,
          value: contactStatusWord(main.status ?? main.aiProposed),
          note: main.status
            ? main.origin === "ai"
              ? W.proposedByAi
              : main.origin === "rule"
                ? AUTO_ACCEPT_WORDS.title // S-local-96: set by the Auto-accept job from an accepted fact (Keep / Undo on the account)
                : W.setByHand(setBy, main.setAt ? formatDay(main.setAt) : null)
            : main.aiProposed
              ? W.proposedByAi
              : undefined,
          help: W.statusHelp,
        },
        { label: W.keyFields.email, value: emailStateWord(main.emailState) },
        { label: W.keyFields.roleLastConfirmed, value: roleLastConfirmedWord(main.roleLastConfirmed), note: main.former ? W.former : undefined },
        {
          label: W.keyFields.whereToMeet,
          value: main.nextEvent ? main.nextEvent.name : W.noEvent,
          note: main.nextEvent ? (main.nextEvent.date ? formatDay(main.nextEvent.date) : undefined) : W.noneKnown,
        },
      ]}
    />
  ) : null;
  const tabs = (
    <Tabs
      active={tab === "overview" ? base : `${base}/${tab}`}
      items={[
        { label: W.tabs.overview, href: base },
        { label: W.tabs.activity, href: `${base}/activity` },
        { label: W.tabs.history, href: `${base}/history` },
      ]}
    />
  );

  // QA 11 Nov 2026: the rail is a card with one heading style; the header already names the
  // current account, so the rail lists the other accounts this person is linked to.
  const otherRows = rows.filter((r) => r.accountId !== main?.accountId);
  const accountRail = otherRows.length ? (
    <section className={ks.railCard}>
      <H3>{W.sections.otherAccounts}</H3>
      <PlainList>
        {otherRows.map((r) => (
          <li key={r.accountId}>
            <Stack gap={1}>
              <Link href={`/accounts/${r.accountId}`}>{r.accountName}</Link>
              <Small>
                {[
                  r.agencyType ? (AGENCY_TYPE_LABELS as Record<string, string>)[r.agencyType] : null,
                  r.tier ? `Tier ${r.tier}` : null,
                  r.former ? W.former : W.current,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Small>
            </Stack>
          </li>
        ))}
      </PlainList>
    </section>
  ) : null;

  let body;
  if (tab === "overview") {
    const [facts, colleagues, jobs, appearances, summary, user] = await Promise.all([
      getContactFacts(person.id, person.name),
      main ? listColleagues(main.accountId, person.id) : Promise.resolve([]),
      getPersonJobs(person.id),
      getContactAppearances(person.id),
      // V7-10: AI Summary from accepted facts (null → "Not written yet").
      getContactSummaryText(person.id),
      requireUser(),
    ]);
    const canWrite = (user.tokenRole === "approver" || user.tokenRole === "admin") && facts.length > 0;
    const step = nextStep(main);
    const english = await getEnglish([...jobs.map((j) => j.title ?? j.titleNative), ...colleagues.map((c) => c.title), ...facts.filter((f) => !f.quoteEnglish).map((f) => f.quote)]);
    body = (
      <RecordLayout
        main={
          <Stack gap={5}>
            {/* Owner, 18 Nov 2026: every section is a card, so the page has clear blocks. */}
            <Card title={W.sections.summary} action={canWrite ? <WriteNowButton step="contact_summary" itemKey={person.id} /> : undefined}>
              <AiText text={summary} />
            </Card>
            <Card title={W.sections.facts}>
              {facts.length ? (
                <div className={ks.factList}>
                  {facts.map((f) => (
                    <FactItem key={f.id} f={f} english={f.quote ? english.get(f.quote) : null} />
                  ))}
                </div>
              ) : (
                <Muted>{W.noFacts}</Muted>
              )}
            </Card>
            <Card title={W.sections.nextStep} action={<TextLink href="/researcher">{W.askAgent}</TextLink>}>
              {step ? <span>{step}</span> : <Muted>—</Muted>}
            </Card>
            <Card title={W.sections.jobs}>
              {jobs.length ? (
                <PlainList>
                  {jobs.map((j) => (
                    <li key={j.id}>
                      <Stack gap={1}>
                        <span>
                          {j.title ?? j.titleNative ? <EnglishText text={(j.title ?? j.titleNative) as string} english={english.get((j.title ?? j.titleNative) as string)} showOriginal /> : "—"}
                        </span>
                        <Link href={`/accounts/${j.accountId}`}>{j.accountName}</Link>
                        <Small>
                          {[j.period, j.isCurrent ? null : W.former, j.lastChecked ? `${W.columns.roleLastConfirmed}: ${j.lastChecked}` : null].filter(Boolean).join(" · ")}
                        </Small>
                        {j.isCurrent ? (
                          <div style={{ alignSelf: "flex-start" }}>
                            <VerifyJobButton employmentId={j.id} facts={jobProofFacts(facts, j.accountId)} />
                          </div>
                        ) : null}
                      </Stack>
                    </li>
                  ))}
                </PlainList>
              ) : (
                <Muted>{W.noJobs}</Muted>
              )}
            </Card>
            <Card title={W.sections.events}>
              {appearances.length ? (
                <PlainList>
                  {appearances.map((a) => (
                    <li key={a.id}>
                      <Stack gap={1}>
                        {a.seriesId ? <Link href={`/events/${a.seriesId}`}>{a.eventName}</Link> : <span>{a.eventName}</span>}
                        <Small>
                          {[(APPEARANCE_ROLE_WORDS as Record<string, string>)[a.role] ?? a.role, a.topic, a.date ? formatDay(a.date) : null].filter(Boolean).join(" · ")}
                        </Small>
                        {a.pending ? (
                          <>
                            <PendingReviewMark />
                            <EventRowProof sourceItemId={a.sourceItemId} words={a.words} />
                            <EventRowReview row={{ kind: "appearance", id: a.id }} label={`${a.eventName}, ${(APPEARANCE_ROLE_WORDS as Record<string, string>)[a.role] ?? a.role}`} />
                          </>
                        ) : null}
                      </Stack>
                    </li>
                  ))}
                </PlainList>
              ) : (
                <Muted>{W.noEvents}</Muted>
              )}
            </Card>
          </Stack>
        }
        rail={
          <Stack gap={5}>
            {accountRail}
            <section className={ks.railCard}>
              <Row justify="between">
                <H3>{main ? W.colleaguesAt(main.accountName) : W.sections.colleagues}</H3>
                <Small>{colleagues.length}</Small>
              </Row>
              {colleagues.length ? (
                <PlainList>
                  {colleagues.map((c) => (
                    <li key={c.personId}>
                      <Stack gap={1}>
                        <Link href={`/contacts/${c.personId}`}>{c.name}</Link>
                        {c.title ? (
                          <Small>
                            <EnglishText text={c.title} english={english.get(c.title)} showOriginal />
                          </Small>
                        ) : null}
                      </Stack>
                    </li>
                  ))}
                </PlainList>
              ) : (
                <Muted>—</Muted>
              )}
            </section>
          </Stack>
        }
      />
    );
  } else if (tab === "activity") {
    const [facts, appearances, warm] = await Promise.all([getContactFacts(person.id, person.name), getContactAppearances(person.id), getContactWarmPaths(person.id)]);
    const entries = [
      ...facts.map((f) => ({
        key: `f-${f.id}`,
        date: f.eventDate ?? f.seenDate,
        body: (
          <Stack gap={1}>
            <span>{f.sentence}</span>
            <Small>{`${f.sourceLabel ?? ""}${f.sourceLabel ? ", " : ""}${W.source(f.sources)}, ${EVIDENCE_WORD[f.confidence]}`}</Small>
          </Stack>
        ),
      })),
      ...appearances.map((a) => ({
        key: `a-${a.id}`,
        date: a.date,
        body: (
          <span>
            {(APPEARANCE_ROLE_WORDS as Record<string, string>)[a.role] ?? a.role} · {a.seriesId ? <Link href={`/events/${a.seriesId}`}>{a.eventName}</Link> : <span>{a.eventName}</span>}
          </span>
        ),
      })),
      ...warm.map((w) => ({ key: `w-${w.id}`, date: w.firstSeen.slice(0, 10), body: <span>{w.words ?? W.warmPath}</span> })),
    ];
    body = (
      <RecordLayout
        main={
          <Section title={W.sections.activity} description={W.activityAbout}>
            <Timeline entries={entries} empty={<EmptyState title={W.activityEmpty} />} />
            {facts.length ? <Small>{W.activityFoot(facts.length)}</Small> : null}
          </Section>
        }
        rail={accountRail}
      />
    );
  } else {
    const history = await getContactHistory(person.id);
    body = (
      <RecordLayout
        main={
          <Section title={W.sections.history}>
            {history.rows.length ? (
              <Timeline
                entries={history.rows.map((h) => ({
                  key: h.id,
                  date: h.at.slice(0, 10),
                  body: (
                    <Stack gap={1}>
                      <span>{historyText(h.field, h.to)}</span>
                      <Small>{[h.who, formatDay(h.at), h.reason].filter(Boolean).join(" · ")}</Small>
                    </Stack>
                  ),
                }))}
              />
            ) : (
              <EmptyState title={W.historyEmptyTitle}>{history.canRead ? W.historyEmpty : `${W.historyEmpty} History is visible to approvers and admins.`}</EmptyState>
            )}
          </Section>
        }
        rail={accountRail}
      />
    );
  }

  return (
    <>
      {header}
      {statusLine}
      {keyFields}
      {tabs}
      {body}
    </>
  );
}

/** Audit fields in screen words (remediation plan Phase 5 item 6): never a raw field name or code. */
const HISTORY_FIELD: Record<string, string> = {
  title: "Title",
  email: "Email",
  seniority_level: "Level",
  owner_user_id: "Owner",
  last_verified_at: "Role last confirmed",
  program_role: "Part in the drone program",
  buying_role: "Buying role",
};

function historyText(field: string | null, to: unknown): string {
  const value = typeof to === "string" ? to : null;
  if (field === "contact_status" && value) return `Status set to ${contactStatusWord(value as never)}`;
  if (field === "end_date") return "Job ended";
  if (field === "created") return "Contact added";
  if (field === "status" && value) return `Status set to ${(CHAMPION_STATUS_WORDS as Record<string, { label: string }>)[value]?.label ?? "a new value"}`;
  if (field) return `${HISTORY_FIELD[field] ?? "Record"} changed`;
  return "Record changed";
}
