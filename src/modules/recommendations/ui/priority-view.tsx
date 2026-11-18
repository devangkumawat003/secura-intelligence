import Link from "next/link";
import { LinkButton, PlainList, PriorityPill, kitStyles as k } from "@/shared/kit";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import type { PriorityAccountsView, SignalLine, StaleRecordRow } from "../server/queries";

function Signal({ s }: { s: SignalLine }) {
  const line = `${s.text}${s.when ? ` · ${s.when}` : ""}`;
  return (
    <span className={k.small} style={{ overflowWrap: "anywhere" }}>
      {`${(W.origin as Record<string, string>)[s.origin] ?? s.label}: `}
      {s.href ? <Link href={s.href}>{line}</Link> : line}
    </span>
  );
}

/** Inbox › Priority accounts (owner decision 14): one row per account, one suggested next step. */
export function PriorityAccountsList({ view }: { view: PriorityAccountsView }) {
  if (view.rows.length === 0) return <p className={k.muted}>{W.empty}</p>;
  return (
    <div className={k.stack} style={{ gap: "var(--s2)" }}>
      <PlainList>
        {view.rows.map((r) => (
          <li key={r.accountId}>
            <div className={k.row} style={{ gap: "var(--s4)", flexWrap: "wrap", alignItems: "flex-start" }}>
              <div className={k.stack} style={{ flex: 1, minWidth: "min(260px, 100%)", gap: "var(--s1)" }}>
                <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
                  <Link href={`/accounts/${r.accountId}`}>
                    <b>{r.name}</b>
                  </Link>
                  {r.priority === "high" ? <PriorityPill label={`${W.columns.priority}: ${W.levels.high}`} /> : <span className={k.small}>{`${W.columns.priority}: ${W.levels[r.priority]}`}</span>}
                  {r.tier ? <span className={k.small}>{`Tier ${r.tier}`}</span> : null}
                  <span className={k.small}>{r.qualified ? W.qualified : `${W.columns.qualification}: ${W.qualification(r.missing.length)}`}</span>
                </div>
                {r.signals.length === 0 ? <span className={k.small}>{W.noSignals}</span> : r.signals.map((s, j) => <Signal key={j} s={s} />)}
              </div>
              {r.next ? (
                <LinkButton href={r.next.href} aria-label={`${r.next.label}: ${r.name}`}>
                  {r.next.label}
                </LinkButton>
              ) : null}
            </div>
          </li>
        ))}
      </PlainList>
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
