import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AiText, BarChart, BarList, Card, CardGrid, DataTable, EmptyState, LinkButton, PageHeader, Small, Stack, StatCard, Tag, TextLink, formatDay, type Column } from "@/shared/kit";
import { Icon, type NavIcon } from "@/shared/shell/icons";
import type { SignalDetail } from "@/modules/recommendations/server";
import { countryName, getScopeCountry } from "@/shared/shell/scope";
import { reviewCountSentence } from "@/shared/review-counts";
import { AUTO_ACCEPT_WORDS as AW, V7_DASHBOARD_WORDS as W, V7_EVENT_WORDS as EW, V7_LEAD_WORDS as LW, V7_SIGNAL_WORDS as SW } from "@/shared/ui/words";
import { dashboardHeadline, oneStepNote } from "../rules/headline";
import {
  getCountryWidget,
  getDashboardAsOf,
  getDashboardKpis,
  getEditionsWidget,
  getKundliWidget,
  getOneStepWidget,
  getPriorityWidget,
  getSignalsWeekly,
  getWaitingWidget,
} from "../server/queries";
import s from "./dashboard.module.css";
import { WidgetErrorBoundary } from "./widget-error";
import { readOrTimeout, TIMED_OUT } from "@/shared/db-errors";
import { TimeoutNotice } from "@/shared/ui/timeout-notice";

/**
 * V7-9 Dashboard (board V7_Dashboard). Server Components; each widget sits in
 * its own <Suspense> and error boundary so one slow view never blanks the page.
 * Every widget shows at most five rows and links to its full list.
 */

function Loading() {
  return (
    <div aria-busy="true" className={s.loading}>
      <Small>{W.loading}</Small>
    </div>
  );
}

function Widget({ label, children }: { label: string; children: ReactNode }) {
  return (
    <WidgetErrorBoundary label={label}>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </WidgetErrorBoundary>
  );
}

const n = (v: number) => v.toLocaleString("en-GB");
const dayTime = (iso: string) =>
  `${formatDay(iso)}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" })}`;

/* ---------------- header ---------------- */

async function AsOf() {
  const scope = await getScopeCountry();
  let asOf: Awaited<ReturnType<typeof getDashboardAsOf>> = { factsUpTo: null, tiersUpdated: null };
  try {
    asOf = await getDashboardAsOf();
  } catch (err) {
    // The line under the title is a convenience: keep the scope word when the read fails.
    unstable_rethrow(err);
    console.error("dashboard as-of failed", err);
  }
  const { factsUpTo, tiersUpdated } = asOf;
  const parts = [scope ? countryName(scope) : W.europe, factsUpTo ? W.factsUpTo(formatDay(factsUpTo)) : null, tiersUpdated ? W.tiersUpdated(dayTime(tiersUpdated)) : null];
  return <>{parts.filter(Boolean).join(", ")}</>;
}

/* ---------------- headline + KPIs ---------------- */

async function Kpis() {
  const scope = await getScopeCountry();
  const k = await readOrTimeout(getDashboardKpis(scope));
  if (k === TIMED_OUT) return <TimeoutNotice label="the key figures" />;
  const items = [
    { label: W.kpi.mql, value: k.mql, note: W.kpi.mqlNote, href: "/leads?view=mql", icon: "leads" as const },
    { label: W.kpi.oneStep, value: k.oneStep, note: oneStepNote(k.parts, k.oneStep), href: "/leads?view=one_step_away", icon: "contacts" as const },
    { label: W.kpi.priority, value: k.prioritySignals, note: W.kpi.priorityNote, href: "/signals?view=priority", icon: "signals" as const },
    { label: W.kpi.tenders, value: k.openDockTenders, note: W.kpi.tendersNote, href: "/signals?view=money", icon: "accounts" as const },
  ];
  return (
    <>
      <p className={s.headlineLine}>{dashboardHeadline({ mql: k.mql, oneStep: k.oneStep, parts: k.parts, prioritySignals: k.prioritySignals })}</p>
      <CardGrid cols={4}>
        {items.map((i) => (
          <StatCard key={i.label} label={i.label} value={i.value} note={i.note} href={i.href} icon={<Icon name={i.icon} size={16} />} />
        ))}
      </CardGrid>
    </>
  );
}

/* ---------------- Priority signals ---------------- */

async function PrioritySignals() {
  const scope = await getScopeCountry();
  const pr = await readOrTimeout(getPriorityWidget(scope));
  if (pr === TIMED_OUT) return <TimeoutNotice label="the Priority signals" />;
  const { total, rows } = pr;
  const columns: Column<SignalDetail>[] = [
    {
      key: "account",
      header: W.cols.account,
      width: "22%",
      cell: (r) => (
        <div className={s.cellStack}>
          <Link className={s.signalName} href={r.accountId ? `/accounts/${r.accountId}` : `/signals?view=priority&signal=${encodeURIComponent(r.key)}`}>
            {r.accountLabel}
          </Link>
          {r.countryCode ? <Small>{countryName(r.countryCode)}</Small> : null}
        </div>
      ),
    },
    { key: "type", header: W.cols.type, cell: (r) => <Tag tone="signals">{r.typeLabel}</Tag> },
    {
      key: "what",
      header: W.whatHappened,
      width: "40%",
      cell: (r) => (
        <div className={s.cellStack}>
          <span>{r.what}</span>
          <AiText as="span" text={r.summary} />
          <Small>{[r.evidence, r.occurredAt ? formatDay(r.occurredAt) : null].filter(Boolean).join(", ")}</Small>
        </div>
      ),
    },
    {
      key: "action",
      header: W.cols.action,
      align: "right",
      cell: (r) => {
        const drawer = `/signals?view=priority&signal=${encodeURIComponent(r.key)}`;
        const action = r.type === "money" ? { label: W.openTender, href: drawer } : (r.next ?? { label: SW.openFullRecord, href: r.fullRecordHref });
        return <LinkButton href={action.href}>{action.label}</LinkButton>;
      },
    },
  ];
  return (
    <Card
      flush
      label={W.priorityTitle}
      icon={<Icon name="signals" size={16} />}
      title={
        <>
          <span aria-hidden="true" className={s.dot} />
          {W.priorityTitle}
          <Small>{W.prioritySub(total)}</Small>
        </>
      }
      action={<TextLink href="/signals?view=priority">{W.allSignals}</TextLink>}
    >
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.key}
        caption={W.priorityTitle}
        empty={<Small>{W.noPriority}</Small>}
        howToRead={[
          { term: W.cols.account, text: "The account the signal is about, with its country. Only reviewed Priority signals are listed, the first 5; All signals shows the rest." },
          { term: W.cols.type, text: "The kind of signal, such as a new dock, money or a contact move." },
          { term: W.whatHappened, text: "The signal, the AI-written insight when one is written, then the evidence word and the day it happened." },
          { term: W.cols.action, text: "The next step for that account. A money signal opens its tender; a signal with no account goes to Match review." },
        ]}
      />
    </Card>
  );
}

/* ---------------- charts ---------------- */

async function SignalsWeekly() {
  const scope = await getScopeCountry();
  const weeks = await readOrTimeout(getSignalsWeekly(scope));
  if (weeks === TIMED_OUT) return <TimeoutNotice label="the signals by week" />;
  const total = weeks.reduce((a, w) => a + w.count, 0);
  const data = weeks.map((w) => ({ label: formatDay(w.weekStart).replace(/ \d{4}$/, ""), value: w.count }));
  return (
    <Card title={W.signalsByWeek} icon={<Icon name="signals" size={16} />} action={<TextLink href="/signals">{W.allSignals}</TextLink>}>
      <Small>{W.signalsByWeekNote(total)}</Small>
      {total === 0 ? <Small>{W.noSignalsByWeek}</Small> : <BarChart data={data} label={`${W.signalsByWeek}: ${W.signalsByWeekNote(total)}`} />}
    </Card>
  );
}

/* ---------------- By country ---------------- */

async function ByCountry() {
  const scope = await getScopeCountry();
  const rows = await readOrTimeout(getCountryWidget(scope));
  if (rows === TIMED_OUT) return <TimeoutNotice label="the countries" />;
  const bars = rows
    .map((r) => ({ key: r.code, label: r.name, href: `/countries/${r.code}`, value: r.djiVerified + r.djiNotVerified }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
  return (
    <Card title={W.countryCols.dji} icon={<Icon name="markets" size={16} />} action={<TextLink href="/markets">{W.allMarkets}</TextLink>}>
      <Small>{W.djiByCountryNote}</Small>
      {bars.length === 0 ? <EmptyState title={W.noCountry} /> : <BarList rows={bars} label={W.countryCols.dji} />}
    </Card>
  );
}

/* ---------------- right rail ---------------- */

function RailSection({ title, icon, count, children, link }: { title: string; icon?: NavIcon; count?: number; children: ReactNode; link: { href: string; label: string } }) {
  return (
    <Card title={title} icon={icon ? <Icon name={icon} size={16} /> : undefined} action={count !== undefined ? <Small>{n(count)}</Small> : undefined}>
      <div className={s.railBody}>{children}</div>
      <div>
        <TextLink href={link.href}>{link.label}</TextLink>
      </div>
    </Card>
  );
}

async function OneStep() {
  const scope = await getScopeCountry();
  const os = await readOrTimeout(getOneStepWidget(scope));
  if (os === TIMED_OUT) return <TimeoutNotice label="the leads with 1 criterion missing" />;
  const { total, rows } = os;
  return (
    <RailSection title={W.oneStepTitle} icon="leads" count={total} link={{ href: "/leads?view=one_step_away", label: W.allLeads }}>
      {rows.length === 0 ? <Small>{W.noOneStep}</Small> : null}
      {rows.map((r) => (
        <div key={r.accountId} className={s.railItem}>
          <Link href={`/accounts/${r.accountId}`}>{r.name}</Link>
          <Small>{[LW.tierShort(r.tier), ...r.missing.map((m) => W.missing(W.part[m]))].join(" · ")}</Small>
        </div>
      ))}
    </RailSection>
  );
}

/**
 * "Pending review" (board V8_Dashboard): accounts with items added automatically (owner decision 23), then what is
 * pending review in the Scope country, in the same units and numbers as the Review queue tabs (S-local-80).
 */
async function Waiting() {
  const scope = await getScopeCountry();
  const wr = await readOrTimeout(getWaitingWidget(scope));
  if (wr === TIMED_OUT) return <TimeoutNotice label="the review counts" />;
  const { counts, auto } = wr;
  return (
    <Card title={AW.pendingReview} icon={<Icon name="review" size={16} />} action={<Small>{n(auto.total)}</Small>}>
      <div className={s.railBody}>
        {auto.rows.length === 0 ? <Small>{AW.dashboard.empty}</Small> : null}
        {auto.rows.map((r) => (
          <div key={r.accountId} className={s.railItem}>
            <Link href={`/accounts/${r.accountId}`}>{r.accountName}</Link>
            <Small>{AW.dashboard.items(r.items)}</Small>
          </div>
        ))}
        {auto.rows.length > 0 ? <Small>{AW.dashboard.note}</Small> : null}
      </div>
      <Stack gap={1}>
        <TextLink href="/review?tab=auto">{AW.dashboard.all}</TextLink>
        <TextLink href="/review">{W.openReview}</TextLink>
        <Small>{counts.ok ? reviewCountSentence(counts.tabs) : counts.message}</Small>
      </Stack>
    </Card>
  );
}

async function Editions() {
  const scope = await getScopeCountry();
  const ed = await readOrTimeout(getEditionsWidget(scope));
  if (ed === TIMED_OUT) return <TimeoutNotice label="the upcoming editions" />;
  const { rows, total } = ed;
  return (
    <RailSection title={W.editionsTitle} icon="events" count={total} link={{ href: "/events", label: W.allEvents }}>
      {rows.length === 0 ? <Small>{EW.noUpcoming}</Small> : null}
      {rows.map((e) => {
        const place = [e.city, e.dateText].filter(Boolean).join(", ");
        const line = [place ? `${place}.` : null, `${EW.goNoGoLine[e.decision ?? "undecided"]}.`, e.champions > 0 ? `${W.championsAttending(e.champions)}.` : null].filter(Boolean).join(" ");
        return (
          <div key={e.id} className={s.railItem}>
            <Link href={`/events/${e.id}`}>{e.title}</Link>
            <Small>{line}</Small>
          </div>
        );
      })}
    </RailSection>
  );
}

async function Kundlis() {
  const scope = await getScopeCountry();
  const k = await readOrTimeout(getKundliWidget(scope));
  if (k === TIMED_OUT) return <TimeoutNotice label="the Kundlis" />;
  const generated = k.ready + k.changedTotal;
  const head = generated === 0 ? W.kundliNone : `${[W.kundliReady(k.ready), k.changedTotal ? W.kundliChanged(k.changedTotal) : null].filter(Boolean).join(", ")}.`;
  return (
    <RailSection title={W.kundlisTitle} icon="accounts" link={{ href: "/accounts", label: W.allAccounts }}>
      <Small>
        {head}
        {k.missingTier12Dji > 0 ? ` ${W.kundliMissing(k.missingTier12Dji)}` : ""}
      </Small>
      {k.changed.map((c) => (
        <div key={c.accountId} className={s.railItem}>
          <Link href={`/accounts/${c.accountId}/kundli`}>{c.name}</Link>
          <Small>{W.recordsChanged(c.records)}</Small>
        </div>
      ))}
    </RailSection>
  );
}

/* ---------------- page ---------------- */

/** `/dashboard`: KPIs, Priority signals, By country and the right rail. Server Component; per-user reads stay inside <Suspense>. */
export function DashboardPanel() {
  return (
    <div className={s.page}>
      <PageHeader
        title={W.title}
        description={
          <Suspense fallback={W.europe}>
            <AsOf />
          </Suspense>
        }
      />
      <Widget label="the key figures">
        <Kpis />
      </Widget>
      <div className={s.charts}>
        <Widget label="the countries">
          <ByCountry />
        </Widget>
        <Widget label="the signals by week">
          <SignalsWeekly />
        </Widget>
      </div>
      <Widget label="the Priority signals">
        <PrioritySignals />
      </Widget>
      <CardGrid cols={4}>
        <Widget label="the leads with 1 criterion missing">
          <OneStep />
        </Widget>
        <Widget label="the review counts">
          <Waiting />
        </Widget>
        <Widget label="the upcoming editions">
          <Editions />
        </Widget>
        <Widget label="the Kundlis">
          <Kundlis />
        </Widget>
      </CardGrid>
    </div>
  );
}
