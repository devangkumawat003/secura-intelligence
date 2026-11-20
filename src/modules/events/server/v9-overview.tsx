import "server-only";
import Link from "next/link";
import type { ReactNode } from "react";
import { Tabs } from "@/shared/kit";
import { countryName } from "@/shared/shell/scope";
import { EVENTS_V8_WORDS, EVENTS_V9_WORDS as W } from "@/shared/ui/words-v8-events";
import { isAttending } from "../rules/attendance";
import { dateRange, daysUntil, MONTH_SHORT, monthTitle } from "../rules/v8";
import type { EventSegment } from "../rules/vocab";
import { AttendanceSelect, AttendanceYesNo, DialogButton } from "../ui/v9-controls";
import st from "../ui/events-v9.module.css";
import type { EventRow, EventsBoard } from "./v9-queries";

/**
 * Events › Overview (board V12_EventsOverview, S-local-91): key figures, Confirm attendance (target events in the next
 * 2 months, not answered Not going, a scrollable row), the 12-month strip, By priority, and the Target events table.
 */

/** Board V12 lines that have no entry in EVENTS_V9_WORDS yet (words exactly as on the board). */
const B = {
  taggedBoth: (n: number) => `${n} tagged both`,
  needYesNo: (n: number) => `${n} target ${n === 1 ? "event needs" : "events need"} Yes or No`,
  speakersAcross: (s: number, t: number) => `${s} speakers, across ${t} target ${t === 1 ? "event" : "events"}`,
  priorityAt: (p: number, t: number) => `${p} priority ${p === 1 ? "partner" : "partners"}, at ${t} target ${t === 1 ? "event" : "events"}`,
  planTogether: "Plan together",
  daysApart: (n: number) => `${n} ${n === 1 ? "day" : "days"} apart`,
  incl: (n: number, names: string[]) => `${n} ${n === 1 ? "account" : "accounts"}${names.length ? `, incl. ${names.join(", ")}` : ""}`,
  monthGroup: (events: number, accounts: number) => `${W.events(events)} · ${W.accountsN(accounts)}`,
};

const fmt = (n: number) => n.toLocaleString("en-GB");
const place = (r: EventRow) => [r.city, countryName(r.countryCode)].filter(Boolean).join(", ");
const shortRange = (r: EventRow) => dateRange(r.start, r.end).replace(/ \d{4}$/, "");
const ongoing = (r: EventRow, today: string) => r.start <= today && r.end >= today;

function SegTags({ segments }: { segments: readonly EventSegment[] }) {
  if (!segments.length) return null;
  return (
    <span className={st.tags}>
      {segments.map((s) => (
        <span key={s} className={st.tag} data-seg={s}>
          {s.toUpperCase()}
        </span>
      ))}
    </span>
  );
}

function WhenChip({ r, today }: { r: EventRow; today: string }) {
  if (ongoing(r, today)) return <span className={st.chip} data-when="now">{W.ongoing}</span>;
  const n = daysUntil(r.start, today);
  return (
    <span className={st.chip} data-when={n <= 7 ? "soon" : "later"}>
      {W.inDays(n)}
    </span>
  );
}

const priorityPartners = (r: EventRow) => r.partners.filter((p) => p.isPriority);

/** The Why line: priority partners first, else the event's scale when that made it a target, else the Tier 1–2 accounts. */
function whyText(r: EventRow): string {
  const pp = priorityPartners(r);
  if (pp.length) return `${pp.map((p) => p.name).join(", ")}${r.targetAccounts ? ` + ${W.allPage.accountsTier(r.targetAccounts)}` : `, ${W.page.priorityPartner.toLowerCase()}`}`;
  if ((r.reason === "scale_high" || r.reason === "scale_medium") && r.scale) return r.scale.text;
  return W.allPage.accountsTier(r.targetAccounts);
}

/* ---------------- 1. key figures ---------------- */

function Kpis({ board, rows, targets }: { board: EventsBoard; rows: EventRow[]; targets: EventRow[] }) {
  const undated = board.undated.reduce((a, u) => a + u.count, 0);
  const has = (r: EventRow, s: EventSegment) => r.segments.includes(s);
  const dfr = targets.filter((r) => has(r, "dfr")).length;
  const ssp = targets.filter((r) => has(r, "ssp")).length;
  const both = targets.filter((r) => has(r, "dfr") && has(r, "ssp")).length;
  const now = rows.filter((r) => ongoing(r, board.today));
  const decided = targets.filter((r) => r.attendance !== "none").length;
  const accounts = new Set(targets.flatMap((r) => r.accountNames.map((a) => a.id)));
  const withAccounts = targets.filter((r) => r.accounts > 0);
  const speakers = withAccounts.reduce((a, r) => a + r.speakers, 0);
  const partners = new Map(rows.flatMap((r) => r.partners.map((p) => [p.partnerId, p] as const)));
  const prio = [...partners.values()].filter((p) => p.isPriority).length;
  const prioTargets = targets.filter((r) => priorityPartners(r).length > 0).length;
  return (
    <section aria-label="Key figures" className={st.kpis}>
      <a className={st.kpi} href="#target">
        <span className={st.mono}>{W.kpi.target}</span>
        <span className={st.big}>
          {fmt(targets.length)} <small>{W.of(rows.length)}</small>
        </span>
        <span className={st.small}>
          {/* Owner, 19 Nov 2026: the figures count the dated events All events lists; editions with only a year are said apart. */}
          {dfr + ssp > 0 ? `${[`DFR ${dfr}`, `SSP ${ssp}`, B.taggedBoth(both)].join(" · ")}. ` : ""}
          {undated ? EVENTS_V8_WORDS.noDate(undated) : null}
        </span>
      </a>
      <a className={st.kpi} href="#week">
        <span className={st.mono}>{W.kpi.ongoing}</span>
        <span className={st.big}>{fmt(now.length)}</span>
        <span className={st.small}>{now.length ? now.map((r) => r.seriesName).join(", ") : "–"}</span>
      </a>
      <a className={st.kpi} href="#week" data-warn={decided < targets.length ? "yes" : undefined}>
        <span className={st.mono}>{W.kpi.decided}</span>
        <span className={st.big}>
          {fmt(decided)} <small>{W.of(targets.length)}</small>
        </span>
        <span className={st.small}>{B.needYesNo(targets.length - decided)}</span>
      </a>
      <a className={st.kpi} href="#target">
        <span className={st.mono}>{W.kpi.accounts}</span>
        <span className={st.big}>{fmt(accounts.size)}</span>
        <span className={st.small}>{B.speakersAcross(speakers, withAccounts.length)}</span>
      </a>
      <Link className={st.kpi} href="/events?view=partners">
        <span className={st.mono}>{W.kpi.partners}</span>
        <span className={st.big}>{fmt(partners.size)}</span>
        <span className={st.small}>{B.priorityAt(prio, prioTargets)}</span>
      </Link>
    </section>
  );
}

/* ---------------- 2. Confirm attendance ---------------- */

const CONFIRM_DAYS = 61; // the next 2 months

function ConfirmCards({ today, targets }: { today: string; targets: EventRow[] }) {
  // Owner, 19 Nov 2026: target events in the next 2 months, soonest first, and an event answered Not going leaves the row.
  const week = targets
    .filter((r) => r.attendance !== "not_going")
    .filter((r) => ongoing(r, today) || (r.start >= today && daysUntil(r.start, today) <= CONFIRM_DAYS))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  return (
    <section id="week" aria-label={W.confirm.title} style={{ display: "flex", flexDirection: "column", gap: "var(--s4)" }}>
      <div className={st.sec}>
        <div className={st.secText}>
          <h2 className={st.h2}>
            {W.confirm.title}
            <span className={st.count}>{week.length}</span>
          </h2>
          <span className={st.small}>{W.confirm.sub}</span>
        </div>
        <a className={st.link} href="#target">
          {W.confirm.all}
        </a>
      </div>
      {week.length === 0 ? (
        <p className={st.small} style={{ margin: 0 }}>
          {W.confirm.none}
        </p>
      ) : (
        <div className={st.dcs}>
          {week.map((r) => (
            <article key={r.id} className={st.dc}>
              <div className={st.dcHead}>
                <WhenChip r={r} today={today} />
                <span className={`${st.small} ${st.num}`}>{shortRange(r)}</span>
              </div>
              <div className={st.dcTitle}>
                <h3 className={st.h3}>
                  <Link className={st.link} href={`/events/${r.id}`}>
                    {r.title}
                  </Link>
                </h3>
                <span className={st.small}>{place(r)}</span>
              </div>
              <div className={st.tags} style={{ minHeight: 20 }}>
                <SegTags segments={r.segments} />
              </div>
              <div className={st.stat}>
                <div>
                  <b data-zero={r.accounts ? undefined : "yes"}>{r.accounts}</b>
                  <span className={st.small}>{W.stat.accounts}</span>
                </div>
                <div>
                  <b data-zero={r.speakers ? undefined : "yes"}>{r.speakers || "–"}</b>
                  <span className={st.small}>{W.stat.speakers}</span>
                </div>
                <div>
                  <b data-zero={r.partners.length ? undefined : "yes"}>{r.partners.length}</b>
                  <span className={st.small}>{W.stat.partners}</span>
                </div>
              </div>
              <span className={`${st.small} ${st.why}`}>
                {W.why}: <span style={{ color: "var(--ink)" }}>{whyText(r)}</span>
              </span>
              <AttendanceYesNo editionId={r.id} value={r.attendance} name={r.title} />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- 3. the year at a glance ---------------- */

type MonthCell = { key: string; year: number; month: number; rows: EventRow[] };

function months(today: string, rows: EventRow[]): MonthCell[] {
  const out: MonthCell[] = [];
  let y = Number(today.slice(0, 4));
  let m = Number(today.slice(5, 7));
  for (let i = 0; i < 12; i++) {
    const key = `${y}-${String(m).padStart(2, "0")}`;
    out.push({ key, year: y, month: m, rows: rows.filter((r) => r.start.slice(0, 7) === key) });
    m += 1;
    if (m === 13) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

/** Year tile before the first month of each year in the strip. */
function withYears(cells: MonthCell[]): Array<{ year: number; count: number } | MonthCell> {
  const out: Array<{ year: number; count: number } | MonthCell> = [];
  let last = 0;
  for (const c of cells) {
    if (c.year !== last) {
      out.push({ year: c.year, count: cells.filter((x) => x.year === c.year).reduce((a, x) => a + x.rows.length, 0) });
      last = c.year;
    }
    out.push(c);
  }
  return out;
}

/** Two target events starting within 7 days of each other in different cities (board: "Plan together"). */
function planTogether(targets: EventRow[], today: string): [EventRow, EventRow] | null {
  const up = targets.filter((r) => r.start >= today).sort((a, b) => a.start.localeCompare(b.start));
  for (let i = 0; i + 1 < up.length; i++) {
    const a = up[i] as EventRow;
    const b = up[i + 1] as EventRow;
    if (a.city && b.city && a.city !== b.city && daysUntil(b.start, a.end) <= 7) return [a, b];
  }
  return null;
}

type MonthCellRows = { key: string; month: number; rows: EventRow[] };

function MonthFace({ c, mine = false }: { c: MonthCellRows; mine?: boolean }) {
  return (
    <>
      <span className={st.moHead}>
        <span className={st.moName}>{MONTH_SHORT[c.month - 1]}</span>
        <span className={st.moCount}>{c.rows.length}</span>
      </span>
      <span className={st.dots} aria-hidden="true">
        {c.rows.map((r) => (
          <i key={r.id} data-t={mine || r.priority === "high" ? "yes" : undefined} />
        ))}
      </span>
      <span className={st.tn}>
        {c.rows
          .filter((r) => mine || r.priority === "high")
          .map((r) => r.seriesName)
          .join(", ")}
      </span>
    </>
  );
}

/** The events of one month (soonest first): date, name (to its page), place, priority, partners, Tier 1–2 accounts. */
function MonthEvents({ rows }: { rows: EventRow[] }) {
  const sorted = [...rows].sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
  return (
    <div className={st.monthList}>
      {sorted.map((r) => (
        <div key={r.id} className={st.monthItem}>
          <span className={`${st.num} ${st.monthWhen}`}>{dateRange(r.start, r.end)}</span>
          <span className={st.monthMain}>
            <Link className={st.evName} href={`/events/${r.id}`}>
              {r.title}
            </Link>
            <span className={st.small}>{[r.city, countryName(r.countryCode)].filter(Boolean).join(", ")}</span>
          </span>
          <span className={st.monthMeta}>
            <span className={st.pr} data-p={r.priority}>
              {W.priority[r.priority]}
            </span>
            <span className={st.small}>{r.partners.length ? r.partners.map((p) => p.name).join(", ") : W.allPage.noneFound}</span>
            <span className={st.small}>{W.allPage.accountsTier(r.targetAccounts)}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Events per month. My events (owner, 19 Nov 2026) switches the same strip in place to the events marked Going, L1, L2
 * or L3: only those are counted, dotted and named; months with none of them look empty, like a month with no event.
 */
function MonthStrip({ board, rows, mine, mineHref, allHref }: { board: EventsBoard; rows: EventRow[]; mine: boolean; mineHref: string; allHref: string }) {
  const shown = mine ? rows.filter((r) => isAttending(r.attendance)) : rows;
  const cells = months(board.today, shown);
  const targets = rows.filter((r) => r.priority === "high");
  const plan = mine ? null : planTogether(targets, board.today);
  return (
    <div className={st.card}>
      <div className={st.sec}>
        <div className={st.secText}>
          <h2 className={st.h2}>
            {mine ? W.myEvents.title : W.calendar.title}
            <span className={st.count}>{shown.length}</span>
          </h2>
          <span className={st.small}>{mine ? W.myEvents.sub : W.calendar.sub}</span>
        </div>
        <div style={{ display: "flex", gap: "var(--s4)", flexWrap: "wrap", alignItems: "center" }}>
          {mine ? null : (
            <>
          <span className={`${st.small} ${st.legend}`}>
            <i style={{ background: "var(--forest-800)" }} />
            {W.calendar.target}
          </span>
          <span className={`${st.small} ${st.legend}`}>
            <i style={{ background: "var(--line-control)" }} />
            {W.calendar.other}
          </span>
            </>
          )}
          <Link className={st.myBtn} href={mine ? allHref : mineHref} aria-pressed={mine} data-on={mine ? "yes" : undefined} scroll={false}>
            {W.myEvents.button}
          </Link>
        </div>
      </div>
      <div className={st.cal}>
        {withYears(cells).map((c) =>
          "key" in c && c.rows.length ? (
            // Owner, 19 Nov 2026: clicking a month opens the list of its events.
            <DialogButton
              key={c.key}
              title={monthTitle(`${c.key}-01`)}
              sub={W.events(c.rows.length)}
              triggerClass={`${st.mo} ${st.moBtn}`}
              triggerAttrs={{ "data-hot": c.rows.some((r) => mine || r.priority === "high") ? "yes" : undefined, "aria-label": `${monthTitle(`${c.key}-01`)}: ${W.events(c.rows.length)}` }}
              trigger={<MonthFace c={c} mine={mine} />}
            >
              <MonthEvents rows={c.rows} />
            </DialogButton>
          ) : "key" in c ? (
            <div key={c.key} className={st.mo} data-zero="yes" aria-label={`${monthTitle(`${c.key}-01`)}: ${W.events(0)}`}>
              <MonthFace c={c} />
            </div>
          ) : (
            <div key={`y${c.year}`} className={st.yr} aria-label={String(c.year)}>
              <b>{c.year}</b>
              <span>
                {W.events(c.count)}
                <br />
                {W.calendar.ahead}
              </span>
            </div>
          ),
        )}
      </div>
      {plan ? (
        <div className={st.plan} aria-label={B.planTogether}>
          <div>
            <span className={st.mono} style={{ color: "var(--rust-900)" }}>
              {B.planTogether}
            </span>
            <b>
              {plan[0].seriesName} + {plan[1].seriesName}
            </b>
            <ul className={st.small}>
              <li>{`${plan[0].city}, ${shortRange(plan[0])}`}</li>
              <li>{`${plan[1].city}, ${shortRange(plan[1])}`}</li>
              <li>{B.daysApart(Math.max(0, daysUntil(plan[1].start, plan[0].end)))}</li>
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const BAND_COLOUR = { high: "var(--lime-deep)", medium: "var(--lime-strong)", low: "var(--line-control)", undated: "var(--hairline)" } as const;

function ByPriority({ board, rows }: { board: EventsBoard; rows: EventRow[] }) {
  const undated = board.undated.reduce((a, u) => a + u.count, 0);
  const band = (p: EventRow["priority"]) => rows.filter((r) => r.priority === p).sort((a, b) => b.accounts - a.accounts || a.start.localeCompare(b.start));
  const high = band("high");
  const medium = band("medium");
  const low = band("low");
  const list = (items: EventRow[], cap?: number) => (
    <ul>
      {(cap ? items.slice(0, cap) : items).map((r) => (
        <li key={r.id}>
          <Link className={st.link} href={`/events/${r.id}`}>
            {r.title}
          </Link>
          <span>{W.accountsN(r.accounts)}</span>
        </li>
      ))}
      {cap && items.length > cap ? (
        <li>
          <Link className={st.link} href="/events?view=all">
            {W.byPriority.more(items.length - cap)}
          </Link>
        </li>
      ) : null}
    </ul>
  );
  const row = (label: string, colour: string, count: number, body: ReactNode) => (
    <details className={st.pd}>
      <summary>
        <span className={st.legend}>
          <i style={{ background: colour }} />
          {label}
        </span>
        <span className={st.pdCount}>{fmt(count)}</span>
      </summary>
      {body}
    </details>
  );
  const parts = [
    { n: high.length, c: BAND_COLOUR.high },
    { n: medium.length, c: BAND_COLOUR.medium },
    { n: low.length, c: BAND_COLOUR.low },
  ];
  return (
    <div className={st.card}>
      <div className={st.secText}>
        <h2 className={st.h2}>
          {W.byPriority.title}
          <span className={st.count}>{rows.length}</span>
        </h2>
        <span className={st.small}>{W.byPriority.sub}</span>
      </div>
      <div
        className={st.stack}
        role="img"
        aria-label={`${W.priority.high} ${high.length}, ${W.priority.medium} ${medium.length}, ${W.priority.low} ${low.length}`}
      >
        {parts
          .filter((p) => p.n > 0)
          .map((p, i) => (
            <span key={i} style={{ flex: p.n, background: p.c }} />
          ))}
      </div>
      <div>
        {row(W.byPriority.high, BAND_COLOUR.high, high.length, list(high))}
        {row(W.priority.medium, BAND_COLOUR.medium, medium.length, list(medium))}
        {row(W.priority.low, BAND_COLOUR.low, low.length, list(low, 3))}
        {row(
          W.byPriority.noDate,
          BAND_COLOUR.undated,
          undated,
          <ul>
            {board.undated.map((u) => (
              <li key={u.year}>
                <span style={{ color: "var(--ink)" }}>{W.byPriority.expected(u.year)}</span>
                <span>{W.byPriority.editions(u.count)}</span>
              </li>
            ))}
            <li>
              <Link className={st.link} href="/events?view=all#undated">
                {W.byPriority.addDates}
              </Link>
            </li>
          </ul>,
        )}
      </div>
    </div>
  );
}

/* ---------------- 4. Target events table ---------------- */

function TargetTable({ today, targets }: { today: string; targets: EventRow[] }) {
  const groups = new Map<string, EventRow[]>();
  for (const r of targets) groups.set(r.start.slice(0, 7), [...(groups.get(r.start.slice(0, 7)) ?? []), r]);
  const thisMonth = today.slice(0, 7);
  const c = W.targetTable.cols;
  return (
    <section id="target" className={`${st.card} ${st.flush}`} aria-label={W.targetTable.title}>
      <div className={st.cardHead}>
        <div className={st.secText}>
          <h2 className={st.h2}>
            {W.targetTable.title}
            <span className={st.count}>{targets.length}</span>
          </h2>
          <span className={st.small}>{W.targetTable.sub}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--s3)", flexWrap: "wrap" }}>
          <span className={st.small}>{W.targetTable.groupBy}</span>
          <Tabs
            label={W.targetTable.groupBy}
            active="/events#target"
            items={[
              { label: W.targetTable.when, href: "/events#target" },
              { label: W.targetTable.partner, href: "/events?view=partners" },
            ]}
          />
        </div>
      </div>
      <div className={st.tableWrap}>
        <table className={st.table} style={{ minWidth: 980 }}>
          <thead>
            <tr>
              <th>{c.when}</th>
              <th>{c.event}</th>
              <th>{c.why}</th>
              <th className={st.right}>{c.accounts}</th>
              <th className={st.right}>{c.speakers}</th>
              <th>{c.attending}</th>
            </tr>
          </thead>
          <tbody>
            {[...groups].map(([month, list]) => (
              <GroupRows key={month} title={month === thisMonth ? W.targetTable.thisMonth : monthTitle(`${month}-01`)} list={list} today={today} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function GroupRows({ title, list, today }: { title: string; list: EventRow[]; today: string }) {
  const accounts = new Set(list.flatMap((r) => r.accountNames.map((a) => a.id))).size;
  return (
    <>
      <tr className={st.grp}>
        <td colSpan={6}>
          {title}
          <span className={st.small}>{B.monthGroup(list.length, accounts)}</span>
        </td>
      </tr>
      {list.map((r) => {
        const pp = priorityPartners(r);
        return (
          <tr key={r.id} className={ongoing(r, today) ? st.live : undefined}>
            <td style={{ whiteSpace: "nowrap" }}>
              <div>{shortRange(r)}</div>
              <div style={{ marginTop: 4 }}>
                <WhenChip r={r} today={today} />
              </div>
            </td>
            <td>
              <Link className={st.evName} href={`/events/${r.id}`}>
                {r.title}
              </Link>
              <div className={st.sub}>
                <span className={st.small}>{place(r)}</span>
                <SegTags segments={r.segments} />
              </div>
            </td>
            <td>
              {pp.length ? (
                <span className={st.tags}>
                  {pp.map((p) => (
                    <Link key={p.partnerId} className={st.pchip} data-priority="yes" href={`/partners/${p.partnerId}`} title={W.page.priorityPartner}>
                      {p.name}
                    </Link>
                  ))}
                </span>
              ) : (
                <span className={st.small} style={{ color: "var(--ink)" }}>
                  {whyText(r)}
                </span>
              )}
            </td>
            <td className={st.right}>{r.accounts ? <span className={st.bigNum}>{r.accounts}</span> : <span className={st.zero}>0</span>}</td>
            <td className={st.right}>{r.speakers ? <span className={st.num}>{r.speakers}</span> : <span className={st.zero}>–</span>}</td>
            <td>
              <AttendanceSelect editionId={r.id} value={r.attendance} label={`${W.attendance}, ${r.title}`} />
            </td>
          </tr>
        );
      })}
    </>
  );
}

/* ---------------- the view ---------------- */

export function OverviewView({ board, rows, mine = false, mineHref, allHref }: { board: EventsBoard; rows: EventRow[]; mine?: boolean; mineHref?: string; allHref?: string }): ReactNode {
  const targets = rows.filter((r) => r.priority === "high");
  return (
    <>
      <Kpis board={board} rows={rows} targets={targets} />
      <ConfirmCards today={board.today} targets={targets} />
      <section aria-label={W.calendar.title} className={st.glance}>
        <MonthStrip board={board} rows={rows} mine={mine} mineHref={mineHref ?? "/events?mine=1"} allHref={allHref ?? "/events"} />
        <ByPriority board={board} rows={rows} />
      </section>
      <TargetTable today={board.today} targets={targets} />
    </>
  );
}
