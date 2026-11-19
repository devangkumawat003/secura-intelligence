import Link from "next/link";
import { LinkButton, PlainList, PriorityPill, kitStyles as k } from "@/shared/kit";
import p from "./priority.module.css";
import { countryName } from "@/shared/shell/scope";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import type { PriorityAccountsView, SignalLine, StaleRecordRow } from "../server/queries";

/** "2 AI suggestions on this source: <title>" → the count and the title, so the row can show them apart. */
function splitSuggestion(text: string): { count: number | null; title: string } {
  const m = /^(\d+) AI suggestions? on this source(?:: (.*))?$/.exec(text);
  return m ? { count: Number(m[1]), title: m[2] ?? "" } : { count: null, title: text };
}

/** One source line: count badge, the title on one line (full title on hover), the date on the right. */
function Signal({ s }: { s: SignalLine }) {
  const { count, title } = splitSuggestion(s.text);
  const body = (
    <>
      {count !== null ? <span className={p.count} title={W.suggestionsOnPage(count)}>{count}</span> : null}
      <span className={p.title}>{title || s.text}</span>
    </>
  );
  return (
    <li className={p.signal}>
      {s.href ? (
        <Link href={s.href} className={p.signalLink} title={title || s.text}>
          {body}
        </Link>
      ) : (
        <span className={p.signalLink} title={title || s.text}>
          {body}
        </span>
      )}
      {s.when ? <span className={p.when}>{s.when}</span> : null}
    </li>
  );
}

/**
 * Inbox › Priority accounts (owner decision 14): one card-like row per account, one suggested next step.
 * Owner, 18 Nov 2026: "cluttered, no spacing, no definition": the account and its tags on top, its sources grouped
 * once under their kind ("Pending review") as single lines with a count and a date, a divider between accounts.
 */
export function PriorityAccountsList({ view }: { view: PriorityAccountsView }) {
  if (view.rows.length === 0) return <p className={k.muted}>{W.empty}</p>;
  return (
    <div className={k.stack} style={{ gap: "var(--s2)" }}>
      <ul className={p.list}>
        {view.rows.map((r) => {
          const groups = new Map<string, SignalLine[]>();
          for (const sl of r.signals) {
            const g = (W.origin as Record<string, string>)[sl.origin] ?? sl.label;
            groups.set(g, [...(groups.get(g) ?? []), sl]);
          }
          return (
            <li key={r.accountId} className={p.account}>
              <div className={p.head}>
                <div className={p.who}>
                  <Link href={`/accounts/${r.accountId}`} className={p.name}>
                    {r.name}
                  </Link>
                  <div className={p.tags}>
                    {r.priority === "high" ? <PriorityPill label={`${W.columns.priority}: ${W.levels.high}`} /> : <span>{`${W.columns.priority}: ${W.levels[r.priority]}`}</span>}
                    {r.countryCode ? <span className={p.tag}>{countryName(r.countryCode)}</span> : null}
                    {r.tier ? <span className={p.tag}>{`Tier ${r.tier}`}</span> : null}
                    <span className={p.tag}>{r.qualified ? W.qualified : `${W.columns.qualification}: ${W.qualification(r.missing.length)}`}</span>
                  </div>
                </div>
                {r.next ? (
                  <LinkButton href={r.next.href} aria-label={`${r.next.label}: ${r.name}`}>
                    {r.next.label}
                  </LinkButton>
                ) : null}
              </div>
              {r.signals.length === 0 ? (
                <span className={k.small}>{W.noSignals}</span>
              ) : (
                [...groups].map(([label, lines]) => (
                  <section key={label} className={p.group} aria-label={label}>
                    <h3 className={p.groupTitle}>{label}</h3>
                    <ul className={p.signals}>
                      {lines.map((sl, j) => (
                        <Signal key={j} s={sl} />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </li>
          );
        })}
      </ul>
      {view.lowHidden > 0 ? <span className={k.small}>{W.lowHidden(view.lowHidden)}</span> : null}
    </div>
  );
}

/** Inbox › Stale records. */
export function StaleRecordsList({ rows, total }: { rows: StaleRecordRow[]; total: number }) {
  if (rows.length === 0) return <p className={k.muted}>{W.staleNone}</p>;
  return (
    <div className={k.stack} style={{ gap: "var(--s2)" }}>
      <PlainList>
        {rows.map((r, i) => (
          <li key={`${r.href}-${i}`}>
            <div className={k.stack} style={{ gap: 2 }}>
              <Link href={r.href}>{r.label}</Link>
              <span className={k.small}>{r.accountName}</span>
            </div>
          </li>
        ))}
      </PlainList>
      {total > rows.length ? <span className={k.small}>{`${total - rows.length} more`}</span> : null}
    </div>
  );
}
