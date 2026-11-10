"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  Divider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
} from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import { SelectField } from "@/shared/ui/select-field";
import { setJobSwitchAction, type ActionResult } from "../server/actions";
import type { AuditPage, JobsPage, RuleVersionRow } from "../server/console";

const SOURCE_WORDS: Record<string, string> = { ui: "Person", job: "Job", ai_agent: "AI", webhook: "Webhook" };
const RUN_COLOR = { running: "information", succeeded: "positive", failed: "negative", skipped: "neutral" } as const;

/** Settings › Audit log (approver/admin): newest first, 50 a page, filter by record type and source. */
export function AuditLogView({ page }: { page: AuditPage }) {
  const router = useRouter();
  if (!page.canRead) return <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} description="Only approvers and admins can read the audit log." />;
  const href = (patch: Partial<{ page: number; table: string | null; source: string | null }>) => {
    const p = new URLSearchParams();
    const table = patch.table !== undefined ? patch.table : page.table;
    const source = patch.source !== undefined ? patch.source : page.source;
    if (table) p.set("table", table);
    if (source) p.set("source", source);
    const n = patch.page ?? 1;
    if (n > 1) p.set("page", String(n));
    const qs = p.toString();
    return qs ? `/settings/audit?${qs}` : "/settings/audit";
  };
  const last = Math.max(1, Math.ceil(page.total / page.pageSize));
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <Box width={{ base: "100%", s: "240px" }}>
          <SelectField label="Record type" value={page.table ?? "all"} items={[{ value: "all", title: "All" }, ...page.tables.map((t) => ({ value: t, title: t }))]} onChange={(v) => router.push(href({ table: v === "all" ? null : v }))} />
        </Box>
        <Box width={{ base: "100%", s: "200px" }}>
          <SelectField label="Changed by" value={page.source ?? "all"} items={[{ value: "all", title: "All" }, ...Object.entries(SOURCE_WORDS).map(([value, title]) => ({ value, title }))]} onChange={(v) => router.push(href({ source: v === "all" ? null : v }))} />
        </Box>
      </Box>
      {page.rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          No changes recorded for this filter.
        </Text>
      ) : (
        <Box overflowX="auto">
          <Table data={{ nodes: page.rows }} rowDensity="compact" gridTemplateColumns="150px 130px 150px minmax(140px, 1fr) minmax(240px, 2fr) minmax(160px, 1fr)">
            {(rows) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>When</TableHeaderCell>
                    <TableHeaderCell>Who</TableHeaderCell>
                    <TableHeaderCell>Record</TableHeaderCell>
                    <TableHeaderCell>Field</TableHeaderCell>
                    <TableHeaderCell>Change</TableHeaderCell>
                    <TableHeaderCell>Reason</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        <Text size="xsmall">{r.at}</Text>
                      </TableCell>
                      <TableCell>
                        <Text size="xsmall">{`${r.actor} · ${SOURCE_WORDS[r.source] ?? r.source}`}</Text>
                      </TableCell>
                      <TableCell>
                        {r.href ? (
                          <AppLink href={r.href} size="xsmall">
                            {r.table}
                          </AppLink>
                        ) : (
                          <Text size="xsmall">{r.table}</Text>
                        )}
                      </TableCell>
                      <TableCell>
                        <Text size="xsmall">{r.field ?? "created"}</Text>
                      </TableCell>
                      <TableCell>
                        <Text size="xsmall">{r.change}</Text>
                      </TableCell>
                      <TableCell>
                        <Text size="xsmall" color="surface.text.gray.muted">
                          {r.reason ?? "—"}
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
      <Box display="flex" gap="spacing.3" alignItems="center">
        <Button size="small" variant="tertiary" isDisabled={page.page <= 1} onClick={() => router.push(href({ page: page.page - 1 }))}>
          Previous
        </Button>
        <Text size="small">{`Page ${page.page} of ${last} · ${page.total} changes`}</Text>
        <Button size="small" variant="tertiary" isDisabled={page.page >= last} onClick={() => router.push(href({ page: page.page + 1 }))}>
          Next
        </Button>
      </Box>
    </Box>
  );
}

function JobSwitch({ job, enabled, canSwitch }: { job: string; enabled: boolean; canSwitch: boolean }) {
  const [isPending, start] = useTransition();
  const [msg, setMsg] = useState<ActionResult | null>(null);
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1">
      <Switch
        accessibilityLabel={`${job} switch`}
        isChecked={enabled}
        isDisabled={!canSwitch || isPending}
        onChange={({ isChecked }) =>
          start(async () => {
            const r = await setJobSwitchAction({ job, enabled: isChecked });
            setMsg(r);
            if (r.ok) router.refresh();
          })
        }
      />
      {msg && !msg.ok && (
        <Text size="xsmall" color="feedback.text.negative.intense">
          {msg.message}
        </Text>
      )}
    </Box>
  );
}

/** Settings › Jobs: each job's switch, last run and failures in the last 7 days. */
export function JobsView({ page }: { page: JobsPage }) {
  return (
    <Box display="flex" flexDirection="column">
      {page.rows.map((j, i) => (
        <Box key={j.job}>
          {i > 0 && <Divider />}
          <Box display="flex" gap="spacing.4" alignItems="flex-start" flexWrap="wrap" paddingY="spacing.3">
            <JobSwitch job={j.job} enabled={j.enabled} canSwitch={page.canSwitch} />
            <Box flex="1" minWidth="min(260px, 100%)" display="flex" flexDirection="column" gap="spacing.1">
              <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                <Text weight="semibold">{j.job}</Text>
                {j.lastStatus && (
                  <Badge size="small" color={RUN_COLOR[j.lastStatus as keyof typeof RUN_COLOR] ?? "neutral"}>
                    {j.lastStatus}
                  </Badge>
                )}
                {j.failedLast7 > 0 && <Badge size="small" color="negative">{`${j.failedLast7} failed in 7 days`}</Badge>}
              </Box>
              {j.note && (
                <Text size="small" color="surface.text.gray.muted">
                  {j.note}
                </Text>
              )}
              <Text size="xsmall" color="surface.text.gray.muted">
                {`Last run: ${j.lastStarted ?? "none in 7 days"}${j.changedOn ? ` · switch set by ${j.changedBy ?? "a job"} on ${j.changedOn}` : ""}`}
              </Text>
              {j.lastError && (
                <Text size="xsmall" color="feedback.text.negative.intense">
                  {j.lastError}
                </Text>
              )}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

/** Settings › Rule versions (read only). */
export function RuleVersionsView({ rows }: { rows: RuleVersionRow[] }) {
  const rules = [...new Set(rows.map((r) => r.rule))];
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {rules.map((rule) => (
        <Box key={rule} display="flex" flexDirection="column" gap="spacing.2">
          <Text weight="semibold">{rule}</Text>
          {rows
            .filter((r) => r.rule === rule)
            .map((r) => (
              <Collapsible key={r.id}>
                <CollapsibleLink>{`v${r.version}${r.live ? " · Live" : ""}`}</CollapsibleLink>
                <CollapsibleBody>
                  <Box display="flex" flexDirection="column" gap="spacing.2">
                    <Text size="xsmall" color="surface.text.gray.muted">{`Valid from ${r.validFrom ?? "?"}${r.validTo ? ` to ${r.validTo}` : " (open)"}`}</Text>
                    {r.reason && <Text size="small">{r.reason}</Text>}
                    <Box padding="spacing.3" backgroundColor="surface.background.gray.moderate" borderRadius="medium" overflowX="auto">
                      <Text as="span" size="xsmall">
                        <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{r.params}</pre>
                      </Text>
                    </Box>
                  </Box>
                </CollapsibleBody>
              </Collapsible>
            ))}
        </Box>
      ))}
    </Box>
  );
}
