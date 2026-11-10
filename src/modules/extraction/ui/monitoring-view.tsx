"use client";

import { type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Heading,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AI_MONITORING_WORDS as W } from "@/shared/ui/words";
import { resolveAiAlertAction } from "../server/actions";
import type { AiMonitoringView, AlertView, ApprovalRow } from "../server/monitoring";
import type { AiActionResult } from "../server/types";

const pct = (n: number) => `${Math.round(n * 100)}%`;

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Heading as="h3" size="small">
        {title}
      </Heading>
      {hint && (
        <Text size="small" color="surface.text.gray.muted">
          {hint}
        </Text>
      )}
      {children}
    </Box>
  );
}

function ApprovalTable({ title, rows, threshold }: { title: string; rows: ApprovalRow[]; threshold: number }) {
  return (
    <Block title={title}>
      {rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {W.noDecisions}
        </Text>
      ) : (
        <Box overflowX="auto">
          <Table data={{ nodes: rows.map((r) => ({ ...r, id: r.key })) }} rowDensity="compact" gridTemplateColumns="minmax(200px, 1fr) 100px 100px 100px 110px minmax(180px, 1fr)">
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>{title.replace(/^By /, "")}</TableHeaderCell>
                    <TableHeaderCell>{W.decided}</TableHeaderCell>
                    <TableHeaderCell>{W.approved}</TableHeaderCell>
                    <TableHeaderCell>{W.rejected}</TableHeaderCell>
                    <TableHeaderCell>{W.approvalRate}</TableHeaderCell>
                    <TableHeaderCell>{W.topReason}</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        <Text size="small">{r.label}</Text>
                      </TableCell>
                      <TableCell>{String(r.decided)}</TableCell>
                      <TableCell>{String(r.approved)}</TableCell>
                      <TableCell>{String(r.rejected)}</TableCell>
                      <TableCell>
                        <Badge size="small" color={r.rate * 100 < threshold ? "negative" : "positive"}>
                          {pct(r.rate)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Text size="small" color="surface.text.gray.muted">
                          {r.topReason ?? "—"}
                        </Text>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
        </Box>
      )}
    </Block>
  );
}

function AlertRow({ a, canResolve }: { a: AlertView; canResolve: boolean }) {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<AiActionResult | null>(null);
  const router = useRouter();
  const open = !a.resolvedOn;
  const kind = a.kind in W.alertKinds ? W.alertKinds[a.kind as keyof typeof W.alertKinds] : a.kind;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3" borderBottomWidth="thin" borderBottomColor="surface.border.gray.muted">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Badge size="small" color={open ? "negative" : "neutral"}>
          {open ? kind : W.resolved}
        </Badge>
        <Text size="small" weight="semibold">
          {a.label || kind}
        </Text>
        <Text size="xsmall" color="surface.text.gray.muted">
          {`${W.raised} ${a.raisedOn}`}
        </Text>
        {open && canResolve && (
          <Button
            icon={ACTION_ICONS.accept}
            size="xsmall"
            variant="tertiary"
            isLoading={isPending}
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
        )}
      </Box>
      {a.why && (
        <Text size="small" color="surface.text.gray.muted">
          {a.why}
        </Text>
      )}
      {!open && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {`${W.resolved} by ${a.resolvedBy ?? "a teammate"} on ${a.resolvedOn}${a.note ? `: ${a.note}` : ""}`}
        </Text>
      )}
      {message && !message.ok && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
    </Box>
  );
}

/** Settings › AI › Monitoring (P11a). */
export function AiMonitoringView({ view }: { view: AiMonitoringView }) {
  const open = view.alerts.filter((a) => !a.resolvedOn);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.8">
      <Block title={W.alerts} hint={open.length ? W.resumeHint : undefined}>
        {view.alerts.length === 0 ? (
          <Text size="small" color="surface.text.gray.muted">
            {W.noAlerts}
          </Text>
        ) : (
          <Box>
            {view.alerts.map((a) => (
              <AlertRow key={a.id} a={a} canResolve={view.canResolve} />
            ))}
          </Box>
        )}
      </Block>

      <Block title={W.switchedOff}>
        {view.off.length === 0 ? (
          <Text size="small" color="surface.text.gray.muted">
            {W.noneOff}
          </Text>
        ) : (
          view.off.map((o) => (
            <Text key={o.label} size="small">
              {`${o.label} — ${o.changedBy ?? "a teammate"}${o.changedOn ? ` on ${o.changedOn}` : ""}`}
            </Text>
          ))
        )}
      </Block>

      <Block title={`${W.approvalRate} · ${W.window(view.windowDays)}`} hint={W.threshold(view.threshold.pct, view.threshold.days, view.threshold.min)}>
        <Box display="flex" flexDirection="column" gap="spacing.6">
          <ApprovalTable title={W.byPrompt} rows={view.byPrompt} threshold={view.threshold.pct} />
          <ApprovalTable title={W.byClaimType} rows={view.byFactType} threshold={view.threshold.pct} />
          <ApprovalTable title={W.bySource} rows={view.bySource} threshold={view.threshold.pct} />
        </Box>
      </Block>

      <Block title={W.testSet}>
        {view.scores.map((s) => (
          <Box key={s.label} display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Text size="small" weight="semibold">
              {`${s.step} · ${s.label}`}
            </Text>
            <Text size="small" color="surface.text.gray.muted">
              {s.reader
                ? `${W.precision} ${pct(s.reader.precision)} · ${W.recall} ${pct(s.reader.recall)} · ${W.quotesFound} ${pct(s.reader.quotesFound)} · ${W.overstated} ${s.reader.overstated} · ${W.inventedDates} ${s.reader.inventedDates} (${s.reader.cases} pages, ${W.evaluatedOn.toLowerCase()} ${s.evalOn})`
                : s.checks
                  ? `${W.checks}: ${s.checks.passed ? W.checksPassed : `${W.checksFailed} (${s.checks.why.join("; ")})`}, ${W.evaluatedOn.toLowerCase()} ${s.evalOn}`
                  : W.noScore}
            </Text>
          </Box>
        ))}
      </Block>
    </Box>
  );
}
