import "server-only";
import Link from "next/link";
import { connection } from "next/server";
import { Card, DataTable, EmptyState, FilterBar, LinkButton, Muted, Num, PageHeader, Pager, Small, Tabs, Tag, TextLink, listParams, parseSort, sortRows, tableSort, type Column } from "@/shared/kit";
import { countryName, getScopeCountry } from "@/shared/shell/scope";
import { Icon } from "@/shared/shell/icons";
import { V7_EVENT_WORDS as W7 } from "@/shared/ui/words";
import { EVENTS_V8_WORDS as W } from "@/shared/ui/words-v8-events";
import { addMonths, dateRange, MONTH_SHORT, monthTitle, parseMonth, parseSegment, placeWeek, segmentKey } from "../rules/v8";
import { PARTICIPATION_DECISIONS, type EventSegment, type ParticipationDecision } from "../rules/vocab";
import { AddEventButton } from "../ui/v7-forms";
import { AttendingSelect, SegmentToggles } from "../ui/v8-controls";
import st from "../ui/events-v8.module.css";
import { getEventsCalendar, getEventsListV8, getSeriesListV8, type EventCard, type EventsFilters, type SeriesRowV8 } from "./v8-queries";

/**
 * /events (Events redesign, boards V10_EventsList / V10_EventsCalendar / V10_EventsSeries, S-local-60):
 * segments All / DFR / SSP, views List / Calendar / Series, filters in the URL.
 */

type SearchParams = Record<string, string | string[] | undefined>;
const VIEWS = ["list", "calendar", "series"] as const;
type View = (typeof VIEWS)[number];

const place = (city: string | null, country: string | null) => [city, countryName(country)].filter(Boolean).join(", ");

export function SegmentTags({ segments }: { segments: readonly EventSegment[] }) {
  if (segments.length === 0) return null;
  return (
    <span className={st.tags}>
      {segments.includes("dfr") ? <Tag tone="events">{W.segments.dfr}</Tag> : null}
      {segments.includes("ssp") ? <Tag tone="accounts">{W.segments.ssp}</Tag> : null}
    </span>
  );
}

export function PartnerChips({ partners }: { partners: Array<{ partnerId: string; name: string; type: string; roles?: string[] }> }) {
  return (
    <span className={st.partnerChips}>
      {partners.map((p) => (
        <Link key={p.partnerId} href={`/partners/${p.partnerId}`} className={st.chip} data-tech={p.type === "technology" ? "yes" : undefined}>
          {p.name}
        </Link>
      ))}
    </span>
  );
}

export async function EventsPanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const lp = listParams("/events", sp);
  const view: View = (VIEWS as readonly string[]).includes(lp.get("view")) ? (lp.get("view") as View) : "list";
  const attending = (PARTICIPATION_DECISIONS as readonly string[]).includes(lp.get("attending")) ? (lp.get("attending") as ParticipationDecision) : null;
  const filters: EventsFilters = {
    scope: await getScopeCountry(),
    segment: parseSegment(lp.get("seg")),
    attending,
    withPartners: lp.get("partners") === "with",
    q: lp.get("q") || null,
  };

  const segItems = [
    { label: W.segments.all, href: lp.href({ seg: null }) },
    { label: W.segments.dfr, href: lp.href({ seg: "dfr" }) },
    { label: W.segments.ssp, href: lp.href({ seg: "ssp" }) },
  ];
  const viewItems = VIEWS.map((v) => ({ label: W.views[v], href: lp.href({ view: v === "list" ? null : v, undated: null }) }));
  const segActive = segItems[filters.segment === "dfr" ? 1 : filters.segment === "ssp" ? 2 : 0]?.href ?? "";
  const viewActive = viewItems[VIEWS.indexOf(view)]?.href ?? "";

  const body = view === "calendar" ? await calendarView(filters, lp) : view === "series" ? await seriesView(filters, lp) : await listView(filters, lp);

  return (
    <>
      <PageHeader title={W7.title} description={W.description} actions={<AddEventButton />} />
      <div className={st.switches}>
        <Tabs label={W.segmentLabel} items={segItems} active={segActive} />
        <Tabs label="View" items={viewItems} active={viewActive} />
      </div>
      <FilterBar
        selects={[
          { name: "partners", label: W.filters.partner, options: [{ value: "with", label: W.filters.withPartners }] },
          { name: "attending", label: W.filters.attending, options: PARTICIPATION_DECISIONS.map((d) => ({ value: d, label: W.attendingChoice[d] })) },
        ]}
        search={{ name: "q", label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
        keep={["view", "seg", "month"]}
      />
      {body}
    </>
  );
}

/* ---------------- List ---------------- */

function EventCardView({ e }: { e: EventCard }) {
  const href = `/events/${e.id}`;
  const dates = e.startDate ? dateRange(e.startDate, e.endDate) : (e.dateText ?? W7.notFound);
  const cadence = W7.cadence[e.cadence];
  return (
    <section className={st.card} data-partners={e.partners.length ? "yes" : undefined} aria-label={e.title}>
      <div className={st.cardTop}>
        <span className={st.dates}>{dates}</span>
        <SegmentToggles seriesId={e.seriesId} segments={e.segments} />
      </div>
      <div className={st.titleBlock}>
        <Link href={href} className={st.cardTitle}>
          {e.title}
        </Link>
        <span style={{ color: "var(--muted)" }}>{place(e.city, e.countryCode) || W7.notFound}</span>
        <Small>{W.seriesLine(cadence, e.ordinal)}</Small>
      </div>
      {/* Same block on every card, so cards line up whether or not a partner is known. */}
      <div className={st.partnerBox}>
        <span className={st.partnerBoxTitle}>{W.partnersAttending}</span>
        {e.partners.length ? <PartnerChips partners={e.partners} /> : <Small>{W.noPartner}</Small>}
      </div>
      <div className={st.facts}>
        {e.speakers ? (
          <span>
            <b>{e.speakers.toLocaleString("en-GB")}</b> <Muted>{e.speakers === 1 ? "speaker" : "speakers"}</Muted>
          </span>
        ) : (
          <Muted>{W.speakersNotPublished}</Muted>
        )}
        {e.accounts ? (
          <span>
            <b>{e.accounts.toLocaleString("en-GB")}</b> <Muted>{e.accounts === 1 ? "account" : "accounts"}</Muted>
          </span>
        ) : null}
        {e.customers || e.openDeals || e.mqls ? <b>{W.accountMix(e.customers, e.openDeals, e.mqls)}</b> : null}
      </div>
      <div className={st.cardFoot}>
        <AttendingSelect editionId={e.id} decision={e.decision} />
        <TextLink href={href}>{W.open}</TextLink>
      </div>
    </section>
  );
}

async function listView(f: EventsFilters, lp: ReturnType<typeof listParams>) {
  const undated = lp.get("undated") === "1";
  const { cards, total, undatedCount } = await getEventsListV8(f, { undated, limit: 60 });
  if (cards.length === 0) return <EmptyState title={W.noUpcoming}>{W.noUpcomingText}</EmptyState>;
  const groups = new Map<string, EventCard[]>();
  for (const c of cards) {
    const key = undated || !c.startDate ? W.undatedTitle : monthTitle(c.startDate);
    groups.set(key, [...(groups.get(key) ?? []), c]);
  }
  return (
    <div className={st.groups}>
      {[...groups].map(([title, list]) => (
        <section key={title} className={st.group} aria-label={title}>
          <h2 className={st.groupTitle}>
            {title}
            <Small>{list.length}</Small>
          </h2>
          <div className={st.cards}>
            {list.map((c) => (
              <EventCardView key={c.id} e={c} />
            ))}
          </div>
        </section>
      ))}
      <Small>
        {W.upcomingFoot}
        {total > cards.length ? ` First ${cards.length} of ${total.toLocaleString("en-GB")}.` : ""}{" "}
        {undatedCount > 0 ? (
          <>
            {W.noDate(undatedCount)} <TextLink href={lp.href({ undated: "1" })}>{W.showUndated}</TextLink>
          </>
        ) : null}
      </Small>
    </div>
  );
}

/* ---------------- Calendar ---------------- */

async function calendarView(f: EventsFilters, lp: ReturnType<typeof listParams>) {
  await connection(); // today's date is read at request time
  const now = new Date().toISOString().slice(0, 10);
  const [y, m] = parseMonth(lp.get("month"), [Number(now.slice(0, 4)), Number(now.slice(5, 7))]);
  const cal = await getEventsCalendar(f, y, m);
  const mk = (yy: number, mm: number) => `${yy}-${String(mm).padStart(2, "0")}`;
  const [py, pm] = addMonths(y, m, -1);
  const [ny, nm] = addMonths(y, m, 1);
  const max = Math.max(1, ...cal.monthCounts);
  const yearTotal = cal.monthCounts.reduce((a, b) => a + b, 0);
  const monthPrefix = mk(y, m);

  return (
    <>
      <Card
        title={
          <>
            {y} <Small>{W.yearEvents(yearTotal)}</Small>
          </>
        }
        icon={<Icon name="events" size={16} />}
        action={
          <span className={st.calNav}>
            <TextLink href={lp.href({ month: mk(y - 1, m) })}>{`‹ ${y - 1}`}</TextLink>
            <TextLink href={lp.href({ month: mk(y + 1, m) })}>{`${y + 1} ›`}</TextLink>
          </span>
        }
      >
        <nav aria-label={String(y)} className={st.yearStrip}>
          {cal.monthCounts.map((c, i) => (
            <Link key={i} href={lp.href({ month: mk(y, i + 1) })} className={st.monthTile} aria-current={i + 1 === m ? "true" : undefined} scroll={false}>
              <span style={{ fontWeight: 600 }}>{MONTH_SHORT[i]}</span>
              <span className={st.monthBarTrack} aria-hidden="true">
                <span className={st.monthBar} style={{ height: `${Math.max(3, (c / max) * 40)}px` }} />
              </span>
              <Small>{W.monthEvents(c)}</Small>
            </Link>
          ))}
        </nav>
      </Card>
      <Card flush>
        <div className={st.calHead}>
          <div className={st.calNav}>
            <LinkButton href={lp.href({ month: null })}>{W.today}</LinkButton>
            <LinkButton href={lp.href({ month: mk(py, pm) })} aria-label={W.previousMonth}>
              ‹
            </LinkButton>
            <LinkButton href={lp.href({ month: mk(ny, nm) })} aria-label={W.nextMonth}>
              ›
            </LinkButton>
            <h2 className={st.calTitle}>{monthTitle(`${monthPrefix}-01`)}</h2>
          </div>
          <div className={st.legend}>
            <Tag tone="events">{W.segments.dfr}</Tag>
            <Tag tone="accounts">{W.segments.ssp}</Tag>
            <Tag tone="dashboard">{W.bothSegments}</Tag>
            <Tag>{W.segmentNotSet}</Tag>
          </div>
        </div>
        <div className={st.calScroll}>
          <div className={st.calInner}>
            <div className={st.weekdays} aria-hidden="true">
              {W.weekdays.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            {cal.weeks.map((week) => {
              const { placed, lanes } = placeWeek(week, cal.bars);
              const byId = new Map(cal.bars.map((b) => [b.id, b]));
              return (
                <div key={week[0]} className={st.week} style={{ gridTemplateRows: `28px repeat(${Math.max(lanes, 1)}, 24px) 12px` }}>
                  {week.map((d, i) => (
                    <div key={d} className={st.day} style={{ gridColumn: i + 1 }} data-out={d.startsWith(monthPrefix) ? undefined : "yes"} data-today={d === now ? "yes" : undefined}>
                      <span className={st.dayNum}>{Number(d.slice(8, 10))}</span>
                    </div>
                  ))}
                  {placed.map((p) => {
                    const b = byId.get(p.id);
                    if (!b) return null;
                    const label = `${b.title}, ${dateRange(b.start, b.end)}${b.partners.length ? `, ${W.partnersAttending}: ${b.partners.join(", ")}` : ""}`;
                    return (
                      <Link
                        key={p.id}
                        href={`/events/${b.id}`}
                        className={st.bar}
                        data-seg={segmentKey(b.segments)}
                        data-cont={p.continuesBefore ? "before" : undefined}
                        style={{ gridColumn: `${p.col} / span ${p.span}`, gridRow: p.lane + 2 }}
                        title={label}
                        aria-label={label}
                      >
                        {b.title}
                        {b.partners.length ? <span className={st.barPartner}>· {b.partners.slice(0, 2).join(", ")}</span> : null}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </Card>
      <Small>{W.calendarFoot}</Small>
    </>
  );
}

/* ---------------- Series ---------------- */

const yearOrDay = (x: { start: string | null; year: number | null }) => (x.start ? dateRange(x.start, null) : x.year ? String(x.year) : null);

/** What each Series column sorts by (dates as ISO text or the year; empty sorts last). */
const SERIES_SORT: Record<string, (r: SeriesRowV8) => string | number | null> = {
  series: (r) => r.name,
  seg: (r) => (r.segments.length ? r.segments.join(",") : null),
  cadence: (r) => W7.cadence[r.cadence],
  editions: (r) => r.editions,
  last: (r) => r.latest.start ?? (r.latest.year ? String(r.latest.year) : null),
  next: (r) => r.next.start ?? (r.next.year ? String(r.next.year) : null),
  people: (r) => r.people,
  accounts: (r) => r.accounts,
  partners: (r) => r.partners,
};

async function seriesView(f: EventsFilters, lp: ReturnType<typeof listParams>) {
  const sort = parseSort(lp, Object.keys(SERIES_SORT), { key: "editions", dir: "desc" });
  const all = await getSeriesListV8(f);
  const rows = sortRows(all, SERIES_SORT[sort.key] ?? SERIES_SORT.editions!, sort.dir); // editions always exists
  const shown = rows.slice(lp.offset, lp.offset + lp.pageSize);
  const cols: Column<SeriesRowV8>[] = [
    {
      key: "series",
      header: W.seriesCol.series,
      cell: (r) => (
        <span style={{ display: "flex", flexDirection: "column" }}>
          <b>
            <TextLink href={`/events/series/${r.id}`}>{r.name}</TextLink>
          </b>
          <Small>{place(r.usualCity, r.usualCountry)}</Small>
        </span>
      ),
    },
    { key: "seg", header: W.seriesCol.segment, cell: (r) => (r.segments.length ? <SegmentTags segments={r.segments} /> : <Muted>{W.segmentNotSet}</Muted>) },
    { key: "cadence", header: W.seriesCol.cadence, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{W7.cadence[r.cadence]}</span> },
    { key: "editions", header: W.seriesCol.editions, align: "right", sortFirst: "desc", cell: (r) => <Num>{r.editions}</Num> },
    { key: "last", header: W.seriesCol.last, sortFirst: "desc", cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{yearOrDay(r.latest) ?? <Muted>{W7.notFound}</Muted>}</span> },
    { key: "next", header: W.seriesCol.next, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{yearOrDay(r.next) ?? <Muted>{W7.notFound}</Muted>}</span> },
    { key: "people", header: W.seriesCol.people, align: "right", sortFirst: "desc", cell: (r) => (r.people ? <Num>{r.people}</Num> : <Muted>0</Muted>) },
    { key: "accounts", header: W.seriesCol.accounts, align: "right", sortFirst: "desc", cell: (r) => (r.accounts ? <Num>{r.accounts}</Num> : <Muted>0</Muted>) },
    { key: "partners", header: W.seriesCol.partners, align: "right", sortFirst: "desc", cell: (r) => (r.partners ? <Num>{r.partners}</Num> : <Muted>0</Muted>) },
  ];
  const sortedBy = cols.find((c) => c.key === sort.key)?.header;
  const sortNote = typeof sortedBy === "string" ? `sorted by ${sortedBy.toLowerCase()}, ${sort.dir === "asc" ? "ascending" : "descending"}` : undefined;
  return (
    <DataTable
      title={W.seriesCol.series}
      icon={<Icon name="events" size={16} />}
      caption={W.seriesCol.series}
      columns={cols}
      rows={shown}
      rowKey={(r) => r.id}
      empty={<EmptyState title={W7.noSeries}>{W.noUpcomingText}</EmptyState>}
      sort={tableSort(lp, sort)}
      foot={rows.length ? <Pager page={lp.page} pageSize={lp.pageSize} total={rows.length} hrefFor={(p) => lp.href({ page: p })} sortNote={sortNote} /> : undefined}
      howToRead={[
        { term: "Series", text: "The recurring event, for example The Emergency Tech Show, with its usual city; an edition is one year of it. Contacts, Accounts and Partners attending add up every edition saved in the app." },
        { term: "Segment", text: "The public-safety segments the series is for; Not set when nobody has chosen one." },
        { term: "Cadence", text: "How often the series runs: Yearly, Every 2 years, Irregular or Once." },
        { term: "Editions", text: "How many editions of the series are saved in the app. The table lists the series with the most editions first." },
        { term: "Last edition", text: "The date, or the year, of the newest edition that is past; Not found yet when none is saved." },
        { term: "Next edition", text: "The date, or the year, of the next expected or confirmed edition that has not ended; Not found yet when none is saved." },
        { term: "Contacts", text: "People seen at any edition who hold a current job at one of our accounts, each counted once. Appearances still pending review count; undone ones do not." },
        { term: "Accounts", text: "Our accounts at any edition, through one of their people or listed as an organisation, each counted once." },
        { term: "Partners attending", text: "Partners found on the programme or exhibitor list of any edition, each counted once." },
      ]}
    />
  );
}
