import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { HelpTipButton } from "./help-tip";
import s from "./kit.module.css";

/**
 * V7 kit, server-friendly primitives (owner decision 18). Built from the
 * secura-intelligence-ui skill and the V7 design canvas. No "use client" here:
 * these render on the server; interactive leaves live in ./client.tsx.
 */

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/* ---------------- text ---------------- */

export function Small({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cx(s.small, className)}>{children}</span>;
}
export function Muted({ children }: { children: ReactNode }) {
  return <span className={s.muted}>{children}</span>;
}
export function Num({ children }: { children: ReactNode }) {
  return <span className={s.num}>{children}</span>;
}
export function H2({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 className={s.section} id={id}>
      {children}
    </h2>
  );
}
export function H3({ children }: { children: ReactNode }) {
  return <h3 className={s.h3}>{children}</h3>;
}
export function Stack({ children, gap }: { children: ReactNode; gap?: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <div className={s.stack} style={gap ? { gap: `var(--s${gap})` } : undefined}>
      {children}
    </div>
  );
}
export function Row({ children, gap, justify }: { children: ReactNode; gap?: 1 | 2 | 3 | 4 | 5; justify?: "between" | "end" }) {
  return (
    <div
      className={s.row}
      style={{
        ...(gap ? { gap: `var(--s${gap})` } : {}),
        ...(justify === "between" ? { justifyContent: "space-between" } : justify === "end" ? { justifyContent: "flex-end" } : {}),
      }}
    >
      {children}
    </div>
  );
}

/* ---------------- buttons and links ---------------- */

type Variant = "secondary" | "primary" | "text";
const variantClass: Record<Variant, string | undefined> = { secondary: s.btn, primary: s.primary, text: s.textBtn };

/** A link styled as a button. One `primary` (amber) per screen region. */
export function LinkButton({
  href,
  children,
  variant = "secondary",
  disabled,
  title,
  prefetch,
  "aria-label": ariaLabel,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  disabled?: boolean;
  title?: string;
  prefetch?: boolean;
  /** Accessible name when the visible text is not enough (e.g. "Review <account>"). */
  "aria-label"?: string;
}) {
  if (disabled) {
    return (
      <span className={variantClass[variant]} aria-disabled="true" title={title} aria-label={ariaLabel}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={variantClass[variant]} title={title} prefetch={prefetch} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

/** A real <button> (forms, server actions). */
export function Button({
  variant = "secondary",
  className,
  danger,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; danger?: boolean }) {
  return <button type="button" {...rest} className={cx(variantClass[variant], danger && s.danger, className)} />;
}

/** Plain text link (underlined, ink). */
export function TextLink({ href, children, external }: { href: string; children: ReactNode; external?: boolean }) {
  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    );
  }
  return <Link href={href}>{children}</Link>;
}

/* ---------------- pills: AI mark, Priority, role tag only ---------------- */

export function AiMark() {
  return (
    <span className={s.ai} aria-label="Written by AI">
      AI
    </span>
  );
}
export function PriorityPill({ label = "Priority" }: { label?: string }) {
  return <span className={s.prio}>{label}</span>;
}
/** Object colours from tokens.css; a Tag or chart takes one by name. */
export type Tone = "dashboard" | "signals" | "ask" | "leads" | "accounts" | "contacts" | "events" | "markets" | "outreach" | "review" | "settings";
export function Tag({ children, tone }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={s.tag} data-tone={tone}>
      {children}
    </span>
  );
}
/** A word with a coloured dot before it: evidence (rule 9.2) and freshness (rule 9.5) values. */
export function DotWord({ value, children }: { value: string; children: ReactNode }) {
  return (
    <span className={s.dotWord} data-v={value}>
      {children}
    </span>
  );
}

/**
 * The `?` next to a column header or label. Opens its text on click, tap, Enter or Space,
 * and on hover; closes on Escape or a click elsewhere (QA 11 Nov 2026: a bare `title` showed
 * nothing on click or touch).
 */
export function HelpTip({ text }: { text: string }) {
  return <HelpTipButton text={text} />;
}

/* ---------------- page structure ---------------- */

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <header className={s.pageHeader}>
      <div className={s.pageHeaderText}>
        {eyebrow ? <span className={s.small}>{eyebrow}</span> : null}
        <h1 className={s.headline}>{title}</h1>
        {description ? <p className={s.muted}>{description}</p> : null}
      </div>
      {actions ? <div className={s.pageHeaderActions}>{actions}</div> : null}
    </header>
  );
}

/** One line under a record header: short facts separated by dots. */
export function StatusLine({ items }: { items: ReactNode[] }) {
  const shown = items.filter((i) => i !== null && i !== undefined && i !== false && i !== "");
  if (shown.length === 0) return null;
  return (
    <p className={s.statusLine}>
      {shown.map((item, i) => (
        <span key={i}>{item}</span>
      ))}
    </p>
  );
}

export type KeyField = { label: string; value: ReactNode; note?: ReactNode; help?: string };
/** The four key fields under a record header (skill: Record page template). */
export function KeyFields({ fields }: { fields: KeyField[] }) {
  return (
    <dl className={s.keyFields}>
      {fields.map((f) => (
        <div key={f.label} className={s.keyField}>
          <dt className={s.small}>
            {f.label}
            {f.help ? <HelpTip text={f.help} /> : null}
          </dt>
          <dd className={s.keyValue} style={{ margin: 0 }}>
            {f.value}
          </dd>
          {f.note ? <dd className={s.small} style={{ margin: 0 }}>{f.note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/**
 * Every key fact of a record in one grid (board V9_AccOverview › Details): label above value,
 * a short note under it. Four even columns; two under 1100px. Put it inside a Card.
 */
export function FieldGrid({ fields }: { fields: KeyField[] }) {
  return (
    <dl className={s.fieldGrid}>
      {fields.map((f) => (
        <div key={f.label} className={s.fieldCell}>
          <dt className={s.small}>
            {f.label}
            {f.help ? <HelpTip text={f.help} /> : null}
          </dt>
          <dd className={s.fieldValue}>{f.value}</dd>
          {f.note ? <dd className={s.small} style={{ margin: 0 }}>{f.note}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

/**
 * A titled block. When it holds a table it becomes that table's card (the
 * title is the card's title row; see kit.module.css). `icon` puts the
 * object's icon tile before the title, so the card takes the object colour.
 */
export function Section({
  title,
  action,
  children,
  id,
  description,
  icon,
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
  description?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <section className={s.sectionBlock} aria-labelledby={id}>
      {title || action ? (
        <div className={s.sectionHead}>
          {title ? (
            <H2 id={id}>
              {icon ? (
                <span className={s.iconTile} aria-hidden="true">
                  {icon}
                </span>
              ) : null}
              {title}
            </H2>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {description ? <p className={s.muted}>{description}</p> : null}
      {children}
    </section>
  );
}

/** Main column + right rail (related lists). Stacks below 1100px. */
export function RecordLayout({ main, rail }: { main: ReactNode; rail?: ReactNode }) {
  if (!rail) return <>{main}</>;
  return (
    <div className={s.recordLayout}>
      <div style={{ minWidth: 0 }}>{main}</div>
      <aside className={s.rightRail} aria-label="Related">
        {rail}
      </aside>
    </div>
  );
}

export type Crumb = { label: string; href?: string };
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={s.breadcrumb}>
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <span key={`${c.label}-${i}`} style={{ display: "inline-flex", gap: "var(--s2)" }}>
            {c.href && !last ? <Link href={c.href}>{c.label}</Link> : <span aria-current={last ? "page" : undefined}>{c.label}</span>}
            {!last ? <span aria-hidden="true">›</span> : null}
          </span>
        );
      })}
    </nav>
  );
}

export type TabItem = { label: string; href: string; count?: number };
/** Route-based tabs: each tab is a link; `active` is the current tab's href. */
export function Tabs({ items, active, label = "Sections" }: { items: TabItem[]; active: string; label?: string }) {
  return (
    <nav aria-label={label} className={s.tabs}>
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={s.tab} aria-current={t.href === active ? "page" : undefined} scroll={false}>
          {t.label}
          {t.count !== undefined ? <span className={s.num}>{t.count.toLocaleString("en-GB")}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

export type QuickView = { label: string; href: string; count?: number | null; active?: boolean };
/** Quick views: chips with counts, plain words; each is a URL. */
export function QuickViews({ items }: { items: QuickView[] }) {
  return (
    <div role="group" aria-label="Quick views" className={s.quickViews}>
      {items.map((q) => (
        <Link key={q.label} href={q.href} className={s.qv} aria-current={q.active ? "true" : undefined} scroll={false}>
          {q.label}
          {q.count !== undefined && q.count !== null ? ` · ${q.count.toLocaleString("en-GB")}` : ""}
        </Link>
      ))}
    </div>
  );
}

export function EmptyState({ title, action, children }: { title: ReactNode; action?: ReactNode; children?: ReactNode }) {
  return (
    <div className={s.empty}>
      <b>{title}</b>
      {children ? <p className={s.muted}>{children}</p> : null}
      {action}
    </div>
  );
}

export function Banner({ children, title }: { children: ReactNode; title?: ReactNode }) {
  return (
    <div className={s.banner} role="note">
      <div className={s.stack}>
        {title ? <b>{title}</b> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}

/** "How to read this table" and other collapsed explanations. */
export function Disclosure({ summary, children, open }: { summary: ReactNode; children: ReactNode; open?: boolean }) {
  return (
    <details className={s.disclose} open={open}>
      <summary>{summary}</summary>
      <div className={s.muted} style={{ paddingBottom: "var(--s3)" }}>
        {children}
      </div>
    </details>
  );
}

export function PlainList({ children }: { children: ReactNode }) {
  return <ul className={s.plainList}>{children}</ul>;
}

/**
 * On/off switch (owner, 17 Nov 2026: "a proper switch on off toggle").
 * A submit button inside the caller's form: clicking it sends the opposite
 * state. `label` names what it switches; screen readers hear "<label>, on".
 */
export function Switch({ on, label, disabled }: { on: boolean; label: string; disabled?: boolean }) {
  return (
    <button type="submit" role="switch" aria-checked={on} aria-label={label} className={s.switch} disabled={disabled}>
      <span className={s.switchTrack} aria-hidden="true">
        <span className={s.switchKnob} />
      </span>
      <span className={s.switchWord} aria-hidden="true">
        {on ? "On" : "Off"}
      </span>
    </button>
  );
}

/* ---------------- tables ---------------- */

export type Column<T> = {
  key: string;
  header: ReactNode;
  help?: string;
  align?: "right";
  cell: (row: T) => ReactNode;
  width?: string;
};

/**
 * A table in its own card (owner, 17 Nov 2026: every table sits in a defined
 * container). `title` / `icon` / `action` give the card its title row; inside a
 * Card the frame drops away and the table runs flush. Paging and sorting are
 * URL-driven by the page; pass `foot` for the "1–50 of 312, sorted by …" line
 * and the pager. Selection is added by wrapping in <SelectableTable> (client).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  foot,
  howToRead,
  caption,
  title,
  icon,
  action,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: ReactNode;
  foot?: ReactNode;
  howToRead?: ReactNode;
  caption?: string;
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <TableCard title={title} icon={icon} action={action}>
      <div className={s.tableWrap}>
        <table className={s.table}>
          {caption ? <caption className={s.visuallyHidden}>{caption}</caption> : null}
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} className={c.align === "right" ? s.right : undefined} style={c.width ? { width: c.width } : undefined} scope="col">
                  {c.header}
                  {c.help ? <HelpTip text={c.help} /> : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>{empty ?? <EmptyState title="No rows match these filters." />}</td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={rowKey(r)}>
                  {columns.map((c) => (
                    <td key={c.key} className={c.align === "right" ? s.right : undefined}>
                      {c.cell(r)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {foot ? <div className={s.tableFoot}>{foot}</div> : null}
      {howToRead ? <Disclosure summary="How to read this table">{howToRead}</Disclosure> : null}
    </TableCard>
  );
}

/**
 * The card frame every table sits in. DataTable uses it; a hand-built <table>
 * goes inside it too (`<TableCard title=…><div className=…tableWrap><table…`).
 */
export function TableCard({ title, icon, action, children, label }: { title?: ReactNode; icon?: ReactNode; action?: ReactNode; children: ReactNode; label?: string }) {
  return (
    <section className={s.tableCard} aria-label={label}>
      {title || action ? (
        <div className={s.cardHead}>
          {title ? (
            <h2 className={s.cardTitle}>
              {icon ? (
                <span className={s.iconTile} aria-hidden="true">
                  {icon}
                </span>
              ) : null}
              {title}
            </h2>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** "1–50 of 312, sorted by …" + Previous / Next page links (URL `page`). */
export function Pager({
  page,
  pageSize,
  total,
  hrefFor,
  sortNote,
}: {
  page: number;
  pageSize: number;
  total: number;
  hrefFor: (page: number) => string;
  sortNote?: string;
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <>
      <span className={s.num}>
        {from.toLocaleString("en-GB")}–{to.toLocaleString("en-GB")} of {total.toLocaleString("en-GB")}
        {sortNote ? `, ${sortNote}` : ""}
      </span>
      <span className={s.row}>
        {page > 1 ? (
          <Link className={s.textBtn} href={hrefFor(page - 1)} scroll={false}>
            Previous page
          </Link>
        ) : null}
        {page < pages ? (
          <Link className={s.textBtn} href={hrefFor(page + 1)} scroll={false}>
            Next page
          </Link>
        ) : null}
      </span>
    </>
  );
}

/* ---------------- drawer (URL-controlled, server-rendered) ---------------- */

/**
 * A right-hand drawer opened by a URL parameter (e.g. `?signal=<id>`). The
 * page renders it only when the parameter is set; Close is a link back to the
 * list URL without it, so the drawer works without client JavaScript.
 */
export function Drawer({
  title,
  subtitle,
  closeHref,
  children,
  footer,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  closeHref: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <>
      <Link href={closeHref} className={s.drawerScrim} aria-label="Close" scroll={false} tabIndex={-1} />
      <aside className={s.drawer} role="dialog" aria-modal="false" aria-label={typeof title === "string" ? title : "Details"}>
        <div className={s.drawerHead}>
          <div className={s.stack} style={{ gap: 2, minWidth: 0 }}>
            <h2 className={s.section}>{title}</h2>
            {subtitle ? <span className={s.small}>{subtitle}</span> : null}
          </div>
          <Link href={closeHref} className={s.btn} scroll={false}>
            Close
          </Link>
        </div>
        <div className={s.drawerBody}>{children}</div>
        {footer ? <div className={s.drawerFoot}>{footer}</div> : null}
      </aside>
    </>
  );
}

/* ---------------- evidence and status ---------------- */

export type EvidenceValue = "verified" | "likely" | "single_weak_source" | "sources_disagree";
export const EVIDENCE_WORD: Record<EvidenceValue, string> = {
  verified: "Verified",
  likely: "Likely",
  single_weak_source: "Single weak source",
  sources_disagree: "Sources disagree",
};

/** Evidence word + "Set by hand" note (rule 9.2, V7 words). */
export function EvidenceLine({ value, setByHand, note }: { value: EvidenceValue | null | undefined; setByHand?: string | boolean; note?: ReactNode }) {
  if (!value) return <span className={s.muted}>Not enough evidence yet</span>;
  return (
    <span className={s.evidence}>
      <DotWord value={value}>{EVIDENCE_WORD[value]}</DotWord>
      {setByHand ? <span className={s.small}>{typeof setByHand === "string" ? setByHand : "Set by hand"}</span> : null}
      {note ? <span className={s.small}>{note}</span> : null}
    </span>
  );
}

export type TimelineEntry = { key: string; date: string | null; dateLabel?: ReactNode; body: ReactNode };
/** Grouped by year, newest first, undated last. `date` is ISO (yyyy-mm-dd…). */
/**
 * `layout="rows"` (board V9_AccActivity): one row per entry, date column left and the entry right, years as
 * dividers; made for a flush Card. The default draws a vertical line with one dot per entry.
 */
export function Timeline({ entries, empty, layout = "rail" }: { entries: TimelineEntry[]; empty?: ReactNode; layout?: "rail" | "rows" }) {
  if (entries.length === 0) return <>{empty ?? <EmptyState title="Nothing here yet." />}</>;
  const dated = entries.filter((e) => e.date).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const undated = entries.filter((e) => !e.date);
  const groups = new Map<string, TimelineEntry[]>();
  for (const e of dated) {
    const y = (e.date ?? "").slice(0, 4);
    groups.set(y, [...(groups.get(y) ?? []), e]);
  }
  if (undated.length) groups.set("No date", undated);
  if (layout === "rows")
    return (
      <div className={s.timelineRows}>
        {[...groups.entries()].map(([year, items]) => (
          <div key={year}>
            <div className={s.timelineRowsYear}>
              <h3 className={s.h3}>{year}</h3>
            </div>
            <ol className={s.timelineRowList}>
              {items.map((e) => (
                <li key={e.key} className={s.timelineRow}>
                  <span className={cx(s.small, s.num, s.timelineDate)}>{e.dateLabel ?? (e.date ? formatDay(e.date) : "No date")}</span>
                  <div style={{ minWidth: 0 }}>{e.body}</div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    );
  return (
    <div className={s.timeline}>
      {[...groups.entries()].map(([year, items]) => (
        <div key={year} className={s.timelineYear}>
          <h3 className={s.h3}>{year}</h3>
          {/* QA 11 Nov 2026: a vertical line with one dot per entry, the date above its text. */}
          <ol className={s.timelineList}>
            {items.map((e) => (
              <li key={e.key} className={s.timelineItem}>
                <span className={cx(s.small, s.num, s.timelineDate)}>{e.dateLabel ?? (e.date ? formatDay(e.date) : "No date")}</span>
                <div style={{ minWidth: 0 }}>{e.body}</div>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** Original-language quote with an optional English line, and its source. */
export function QuoteBlock({ quote, english, source }: { quote: string; english?: string | null; source?: ReactNode }) {
  return (
    <figure className={s.quote}>
      <blockquote>“{quote}”</blockquote>
      {english && english !== quote ? (
        <details className={s.disclose}>
          <summary className={s.small}>English</summary>
          <p className={s.muted}>{english}</p>
        </details>
      ) : null}
      {source ? <figcaption className={s.small}>{source}</figcaption> : null}
    </figure>
  );
}

/** AI-written text: always marked AI; "Not written yet" when absent (field contract). */
export function AiText({ text, as = "p" }: { text: string | null | undefined; as?: "p" | "span" | "div" }) {
  const Tag = as;
  if (!text) {
    return (
      <Tag className={s.muted}>
        <AiMark />
        Not written yet
      </Tag>
    );
  }
  return (
    <Tag className={s.aiText}>
      <AiMark />
      {text}
    </Tag>
  );
}

export function Stepper({ steps, current }: { steps: Array<{ label: string; href?: string }>; current: number }) {
  return (
    <ol className={s.stepper} aria-label="Steps">
      {steps.map((st, i) => {
        const n = i + 1;
        const inner = (
          <>
            <span className={s.stepNum}>{n}</span>
            {st.label}
          </>
        );
        return (
          <li key={st.label} className={s.step} aria-current={n === current ? "step" : undefined} data-done={n < current ? "true" : undefined}>
            {st.href && n !== current ? (
              <Link href={st.href} style={{ display: "inline-flex", gap: "var(--s2)", alignItems: "center", textDecoration: "none", color: "inherit" }}>
                {inner}
              </Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ol>
  );
}

export type BoardColumn<T> = { key: string; title: string; note?: ReactNode; items: T[] };
export function KanbanBoard<T>({
  columns,
  card,
  itemKey,
  emptyText = "No cards",
  minColumnWidth,
}: {
  columns: BoardColumn<T>[];
  card: (item: T) => ReactNode;
  itemKey: (item: T) => string;
  emptyText?: string;
  /** Narrower columns so more fit before the board scrolls sideways (default 220px). */
  minColumnWidth?: number;
}) {
  return (
    <div className={s.board} style={minColumnWidth ? { gridAutoColumns: `minmax(${minColumnWidth}px, 1fr)` } : undefined}>
      {columns.map((c) => (
        <section key={c.key} className={s.boardCol} aria-label={c.title}>
          <div className={s.boardColHead}>
            <h3 className={s.h3}>{c.title}</h3>
            <span className={cx(s.small, s.num)}>{c.items.length}</span>
          </div>
          {c.note ? <span className={s.small}>{c.note}</span> : null}
          {c.items.length === 0 ? <span className={s.small}>{emptyText}</span> : null}
          {c.items.map((it) => (
            <div key={itemKey(it)} className={s.card}>
              {card(it)}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

/** Ink tints for categorical parts (dataviz: one hue, lightness steps, AA against white for labels). */
/** Ordered series colours: the blue ramp in tokens.css (owner, 17 Nov 2026: colour instead of ink tints). */
export const INK_TINTS = ["var(--seq-1)", "var(--seq-2)", "var(--seq-3)", "var(--seq-4)", "var(--seq-5)"] as const;

/** `compact` drops the legend (e.g. one bar per table row, with the legend once above the table). */
export function StackedBar({ parts, label, compact }: { parts: Array<{ label: string; value: number; color?: string }>; label: string; compact?: boolean }) {
  const total = parts.reduce((a, p) => a + p.value, 0);
  return (
    <div className={s.stack}>
      <div className={s.bar} role="img" aria-label={`${label}: ${parts.map((p) => `${p.label} ${p.value}`).join(", ")}`}>
        {total > 0
          ? parts.map((p, i) => (
              <span key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color ?? INK_TINTS[i % INK_TINTS.length] }} />
            ))
          : null}
      </div>
      {compact ? null : <div className={s.legend}>
        {parts.map((p, i) => (
          <span key={p.label}>
            <span className={s.swatch} style={{ background: p.color ?? INK_TINTS[i % INK_TINTS.length] }} />
            {p.label} <span className={s.num}>{p.value.toLocaleString("en-GB")}</span>
          </span>
        ))}
      </div>}
    </div>
  );
}

/* ---------------- cards (card UI, 12 Nov 2026) ---------------- */

/**
 * A white card on the content panel. One level only: never put a Card inside a Card.
 * `flush` drops the inner padding so a DataTable runs edge to edge under the title.
 */
export function Card({
  title,
  icon,
  action,
  children,
  flush,
  label,
}: {
  title?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
  label?: string;
}) {
  return (
    <section className={cx(s.card, flush && s.cardFlush)} aria-label={label}>
      {title || action ? (
        <div className={s.cardHead}>
          {title ? (
            <h2 className={s.cardTitle}>
              {icon ? (
                <span className={s.iconTile} aria-hidden="true">
                  {icon}
                </span>
              ) : null}
              {title}
            </h2>
          ) : (
            <span />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Responsive grid of cards: `cols` on wide screens, 2 under 1100px, 1 on phones. */
export function CardGrid({ children, cols = 4 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  return (
    <div className={s.cardGrid} style={{ ["--cols" as string]: cols }}>
      {children}
    </div>
  );
}

/** Change against an earlier value. Render only when the earlier value is known (never invent a delta). */
export function ChangeChip({ now, before }: { now: number; before: number }) {
  const diff = now - before;
  const tone = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
  const text = before === 0 ? (diff === 0 ? "0" : `${diff > 0 ? "+" : ""}${diff.toLocaleString("en-GB")}`) : `${Math.abs(Math.round((diff / before) * 100))}%`;
  return (
    <span className={s.chip} data-tone={tone}>
      <span aria-hidden="true">{tone === "up" ? "↑" : tone === "down" ? "↓" : "–"}</span>
      <span className={s.visuallyHidden}>{tone === "up" ? "Up" : tone === "down" ? "Down" : "No change"}</span>
      {text}
    </span>
  );
}

/** KPI card: label, big number, a note, optional change chip. The whole card links to its list. */
export function StatCard({
  label,
  value,
  note,
  href,
  help,
  icon,
  change,
}: {
  label: string;
  value: number;
  note?: ReactNode;
  href?: string;
  help?: string;
  icon?: ReactNode;
  change?: { before: number; note?: string };
}) {
  const body = (
    <>
      <span className={s.cardTitle}>
        {icon ? (
          <span className={s.iconTile} aria-hidden="true">
            {icon}
          </span>
        ) : null}
        {label}
        {help ? <HelpTip text={help} /> : null}
      </span>
      <span className={s.statValue}>{value.toLocaleString("en-GB")}</span>
      {note || change ? (
        <span className={s.statFoot}>
          {change ? <ChangeChip now={value} before={change.before} /> : null}
          {change?.note ? <span className={s.small}>{change.note}</span> : null}
          {note ? <span className={s.small}>{note}</span> : null}
        </span>
      ) : null}
    </>
  );
  return href ? (
    <Link href={href} className={cx(s.card, s.stat)}>
      {body}
    </Link>
  ) : (
    <div className={cx(s.card, s.stat)}>{body}</div>
  );
}

/** Small rounded count, e.g. in the sidebar. `warn` = waiting on a person. */
export function CountBadge({ value, tone = "neutral", label }: { value: number; tone?: "neutral" | "warn" | "ok"; label?: string }) {
  return (
    <span className={s.badge} data-tone={tone} aria-label={label ? `${value} ${label}` : undefined}>
      {value.toLocaleString("en-GB")}
    </span>
  );
}

/**
 * Vertical bar chart in plain SVG (no chart library). One ink hue; the last bar can be
 * highlighted. A visually hidden table carries the numbers for screen readers.
 */
export function BarChart({ data, label, height = 200 }: { data: Array<{ label: string; value: number }>; label: string; height?: number }) {
  const W = 640;
  const pad = { top: 8, right: 4, bottom: 22, left: 32 };
  const max = Math.max(1, ...data.map((d) => d.value));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const innerW = W - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const slot = data.length > 0 ? innerW / data.length : innerW;
  const barW = Math.max(2, slot * 0.62);
  const ticks: number[] = [];
  for (let t = 0; t <= top; t += step) ticks.push(t);
  const every = Math.max(1, Math.ceil(data.length / 8));
  return (
    <div>
      <svg className={s.chart} viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label}>
        {ticks.map((t) => {
          const y = pad.top + innerH - (t / top) * innerH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} stroke="var(--hairline)" strokeDasharray={t === 0 ? undefined : "2 3"} />
              <text x={pad.left - 6} y={y + 4} textAnchor="end">
                {t.toLocaleString("en-GB")}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / top) * innerH;
          const x = pad.left + i * slot + (slot - barW) / 2;
          return (
            <g key={`${d.label}-${i}`}>
              <rect x={x} y={pad.top + innerH - h} width={barW} height={Math.max(h, d.value > 0 ? 2 : 0)} rx={3} style={{ fill: i === data.length - 1 ? "var(--tone, var(--brand))" : "color-mix(in srgb, var(--tone, var(--brand)) 45%, var(--surface))" }}>
                <title>{`${d.label}: ${d.value.toLocaleString("en-GB")}`}</title>
              </rect>
              {i % every === 0 || i === data.length - 1 ? (
                <text x={x + barW / 2} y={height - 6} textAnchor="middle">
                  {d.label}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      <table className={s.visuallyHidden}>
        <caption>{label}</caption>
        <tbody>
          {data.map((d, i) => (
            <tr key={`${d.label}-${i}`}>
              <th scope="row">{d.label}</th>
              <td>{d.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function niceStep(max: number): number {
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / mag;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
}

/** Horizontal bars, one row each, with a link on the label. Length shows magnitude. */
export function BarList({ rows, label }: { rows: Array<{ key: string; label: string; href?: string; value: number }>; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <div role="list" aria-label={label}>
      {rows.map((r) => (
        <div key={r.key} role="listitem" className={s.barRow}>
          {r.href ? <Link href={r.href}>{r.label}</Link> : <span>{r.label}</span>}
          <span className={s.barTrack} aria-hidden="true">
            <span className={s.barFill} style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
          <span className={s.num} style={{ textAlign: "right" }}>
            {r.value.toLocaleString("en-GB")}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- dates ---------------- */

const DAY = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
/** "3 Nov 2026". Accepts an ISO date or timestamp; returns "" for null. */
export function formatDay(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? iso : DAY.format(d);
}

/* ---------------- tile map (V7_Markets) ---------------- */

/**
 * Fixed Europe tile layout: [row, column] per ISO 3166-1 alpha-2 code, each
 * square placed roughly where the country sits (V7_Markets board).
 */
export const EUROPE_TILES: Readonly<Record<string, readonly [number, number]>> = {
  IS: [1, 1], NO: [1, 5], SE: [1, 6], FI: [1, 7], EE: [1, 8],
  IE: [2, 2], GB: [2, 3], DK: [2, 5], LV: [2, 8],
  NL: [3, 4], DE: [3, 5], PL: [3, 6], LT: [3, 8],
  BE: [4, 3], LU: [4, 4], CZ: [4, 6], SK: [4, 7], UA: [4, 8],
  FR: [5, 3], CH: [5, 4], LI: [5, 5], AT: [5, 6], HU: [5, 7], RO: [5, 8], MD: [5, 9],
  PT: [6, 1], ES: [6, 2], AD: [6, 3], MC: [6, 4], SI: [6, 6], HR: [6, 7], RS: [6, 8], BG: [6, 9],
  SM: [7, 4], IT: [7, 5], BA: [7, 7], ME: [7, 8], XK: [7, 9],
  VA: [8, 4], MT: [8, 5], AL: [8, 8], MK: [8, 9], TR: [8, 10],
  GR: [9, 9], CY: [9, 10],
};

export type Tile = {
  code: string;
  name: string;
  href: string;
  /** Ink tint: high = ink, medium, low, none = white with a hairline. */
  tone: "high" | "medium" | "low" | "none";
  note?: string;
  /** Accessible name, e.g. "Norway: High priority, 4 agencies with a dock, 3 DJI". */
  label: string;
};

/** A grid of country tiles, each a link; tiles without a layout position are left out. */
export function TileMap({ tiles, layout = EUROPE_TILES, label }: { tiles: Tile[]; layout?: Readonly<Record<string, readonly [number, number]>>; label: string }) {
  const placed = tiles.filter((t) => layout[t.code]);
  return (
    <div className={s.tileScroll}>
      <ul className={s.tileMap} aria-label={label}>
        {placed.map((t) => {
          const pos = layout[t.code];
          return (
            <li key={t.code} style={{ gridRow: pos?.[0], gridColumn: pos?.[1], display: "flex" }}>
              <Link href={t.href} className={s.tile} data-tone={t.tone} aria-label={t.label} title={t.label} style={{ flex: 1 }}>
                <span>{t.name}</span>
                {t.note ? <span className={s.tileNote}>{t.note}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
