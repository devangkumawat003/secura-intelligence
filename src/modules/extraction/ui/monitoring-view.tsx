"use client";

import { type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, DataTable, H3, PlainList, Stack, kitStyles as k } from "@/shared/kit";
import { Icon, type NavIcon } from "@/shared/shell/icons";
import { AI_MONITORING_WORDS as W } from "@/shared/ui/words";
import { resolveAiAlertAction } from "../server/actions";
import type { AiMonitoringView, AlertView, ApprovalRow } from "../server/monitoring";
import type { AiActionResult } from "../server/types";

const pct = (n: number) => `${Math.round(n * 100)}%`;

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Stack gap={3}>
      <H3>{title}</H3>
      {hint ? <p className={k.muted}>{hint}</p> : null}
      {children}
    </Stack>
  );
}

function ApprovalTable({ title, rows, threshold, icon }: { title: string; rows: ApprovalRow[]; threshold: number; icon: NavIcon }) {
  return (
    <DataTable<ApprovalRow>
      title={title}
      icon={<Icon name={icon} size={16} />}
      caption={title}
      rows={rows}
      rowKey={(r) => r.key}
      empty={<span className={k.small}>{W.noDecisions}</span>}
      columns={[
        { key: "label", header: title.replace(/^By /, ""), frozen: true, cell: (r) => r.label },
        { key: "decided", header: W.decided, align: "right", cell: (r) => <span className={k.num}>{r.decided}</span> },
        { key: "approved", header: W.approved, align: "right", cell: (r) => <span className={k.num}>{r.approved}</span> },
        { key: "rejected", header: W.rejected, align: "right", cell: (r) => <span className={k.num}>{r.rejected}</span> },
        {
          key: "rate",
          header: W.approvalRate,
          align: "right",
          cell: (r) => <span className={`${k.num} ${r.rate * 100 < threshold ? k.errorText : ""}`}>{pct(r.rate)}</span>,
        },
        { key: "reason", header: W.topReason, cell: (r) => <span className={k.muted}>{r.topReason ?? "—"}</span> },
      ]}
      howToRead={[
        { term: title.replace(/^By /, ""), text: "What the AI suggestions are grouped by. The lowest approval rate comes first." },
        { term: W.decided, text: "AI suggestions a person decided on in this window." },
        { term: W.approved, text: "Suggestions approved, with or without changes." },
        { term: W.rejected, text: "Suggestions rejected." },
        { term: W.approvalRate, text: `Approved divided by reviewed. Shown in red below ${threshold}%; a source or feature that stays below it is paused automatically.` },
        { term: W.topReason, text: "The reason given most often when rejecting; a dash means none were rejected." },
      ]}
    />
  );
}

function AlertRow({ a, canResolve }: { a: AlertView; canResolve: boolean }) {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<AiActionResult | null>(null);
  const router = useRouter();
  const open = !a.resolvedOn;
  const kind = a.kind in W.alertKinds ? W.alertKinds[a.kind as keyof typeof W.alertKinds] : a.kind;
  return (
    <li>
      <Stack gap={1}>
        <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
          <span className={open ? k.errorText : k.small}>{open ? kind : W.resolved}</span>
          <b>{a.label || kind}</b>
          <span className={k.small}>{`${W.raised} ${a.raisedOn}`}</span>
          {open && canResolve ? (
            <Button
              variant="text"
              disabled={isPending}
              onClick={() =>
                start(async () => {
                  const r = await resolveAiAlertAction({ id: a.id });
                  setMessage(r);
                  if (r.ok) router.refresh();
                })
              }
            >
              {W.resolve}
            </Button>
          ) : null}
        </div>
        {a.why ? <span className={k.small}>{a.why}</span> : null}
        {!open ? <span className={k.small}>{`${W.resolved} by ${a.resolvedBy ?? "a teammate"} on ${a.resolvedOn}${a.note ? `: ${a.note}` : ""}`}</span> : null}
        {message && !message.ok ? (
          <p role="alert" className={k.errorText}>
            {message.message}
          </p>
        ) : null}
      </Stack>
    </li>
  );
}

/** Settings › AI › Monitoring (P11a). */
export function AiMonitoringView({ view }: { view: AiMonitoringView }) {
  const open = view.alerts.filter((a) => !a.resolvedOn);
  return (
    <Stack gap={5}>
      <Block title={W.alerts} hint={open.length ? W.resumeHint : undefined}>
        {view.alerts.length === 0 ? (
          <p className={k.muted}>{W.noAlerts}</p>
        ) : (
          <PlainList>
            {view.alerts.map((a) => (
              <AlertRow key={a.id} a={a} canResolve={view.canResolve} />
            ))}
          </PlainList>
        )}
      </Block>

      <Block title={W.switchedOff}>
        {view.off.length === 0 ? (
          <p className={k.muted}>{W.noneOff}</p>
        ) : (
          view.off.map((o) => <span key={o.label}>{`${o.label} — ${o.changedBy ?? "a teammate"}${o.changedOn ? ` on ${o.changedOn}` : ""}`}</span>)
        )}
      </Block>

      <Block title={`${W.approvalRate} · ${W.window(view.windowDays)}`} hint={W.threshold(view.threshold.pct, view.threshold.days, view.threshold.min)}>
        <Stack gap={5}>
          <ApprovalTable title={W.byPrompt} rows={view.byPrompt} threshold={view.threshold.pct} icon="ask" />
          <ApprovalTable title={W.byClaimType} rows={view.byFactType} threshold={view.threshold.pct} icon="ask" />
          <ApprovalTable title={W.bySource} rows={view.bySource} threshold={view.threshold.pct} icon="markets" />
        </Stack>
      </Block>

      <Block title={W.testSet}>
        <PlainList>
          {view.scores.map((s) => (
            <li key={s.label}>
              <div className={k.stack} style={{ gap: "var(--s1)" }}>
                <b>{`${s.step} · ${s.label}`}</b>
                <span className={k.small}>
                  {s.reader
                    ? `${W.precision} ${pct(s.reader.precision)} · ${W.recall} ${pct(s.reader.recall)} · ${W.quotesFound} ${pct(s.reader.quotesFound)} · ${W.overstated} ${s.reader.overstated} · ${W.inventedDates} ${s.reader.inventedDates} (${s.reader.cases} pages, ${W.evaluatedOn.toLowerCase()} ${s.evalOn})`
                    : s.checks
                      ? `${W.checks}: ${s.checks.passed ? W.checksPassed : `${W.checksFailed} (${s.checks.why.join("; ")})`}, ${W.evaluatedOn.toLowerCase()} ${s.evalOn}`
                      : W.noScore}
                </span>
              </div>
            </li>
          ))}
        </PlainList>
      </Block>
    </Stack>
  );
}
