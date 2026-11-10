"use client";

import { useRouter } from "next/navigation";
import { Box, Heading, Tabs, TabItem, TabList, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableHeaderRow, TableRow, Text } from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import { KeyFigure } from "@/shared/ui/key-figure";
import { REPORT_WORDS as W } from "@/shared/ui/words";
import type { AiReportView, QualityView, ReportTab, WeeklyRow } from "../server/queries";

const pct = (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`);
const usd = (n: number | null) => (n === null ? "—" : `${n.toFixed(2)} USD`);
const fmtWeek = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

function Weekly({ rows }: { rows: WeeklyRow[] }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box overflowX="auto">
        <Table data={{ nodes: rows.map((r) => ({ ...r, id: r.week })) }} rowDensity="compact" gridTemplateColumns="120px repeat(4, minmax(110px, 1fr))">
          {(nodes) => (
            <>
              <TableHeader>
                <TableHeaderRow>
                  <TableHeaderCell>{W.week}</TableHeaderCell>
                  <TableHeaderCell>{W.weekly.triaged}</TableHeaderCell>
                  <TableHeaderCell>{W.weekly.accepted}</TableHeaderCell>
                  <TableHeaderCell>{W.weekly.qualified}</TableHeaderCell>
                  <TableHeaderCell>{W.weekly.ready}</TableHeaderCell>
                </TableHeaderRow>
              </TableHeader>
              <TableBody>
                {nodes.map((r) => (
                  <TableRow key={r.id} item={r}>
                    <TableCell>{fmtWeek(r.week)}</TableCell>
                    <TableCell>{String(r.triaged)}</TableCell>
                    <TableCell>{String(r.accepted)}</TableCell>
                    <TableCell>{r.qualified ? <AppLink href="/leads" size="small">{String(r.qualified)}</AppLink> : "0"}</TableCell>
                    <TableCell>{r.ready ? <AppLink href="/briefs" size="small">{String(r.ready)}</AppLink> : "0"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </>
          )}
        </Table>
      </Box>
      <Text size="small" color="surface.text.gray.muted">{`${W.weekly.outreach}: ${W.weekly.onHold}`}</Text>
    </Box>
  );
}

function Quality({ q }: { q: QualityView }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <KeyFigure label={W.quality.precision} value="—" hint={W.quality.precisionNotMeasured} />
        <KeyFigure label={W.quality.contradicted} value={q.contradicted} />
        <KeyFigure label={W.quality.staleStages} value={q.staleStages} />
      </Box>
      <Heading as="h3" size="small">
        {W.quality.tierMix}
      </Heading>
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        {q.tiers.map((t) => (
          <KeyFigure key={String(t.tier)} label={W.quality.tierLabel(t.tier)} value={t.count} />
        ))}
      </Box>
      <AppLink href="/accounts" size="small">
        Open Accounts
      </AppLink>
    </Box>
  );
}

function Ai({ a }: { a: AiReportView }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <KeyFigure label={W.ai.decided} value={a.decided} />
        <KeyFigure label={W.ai.approvalRate} value={pct(a.rate)} />
        <KeyFigure label={W.ai.costPerApproved} value={usd(a.costPerApproved)} />
        <KeyFigure label={W.ai.switchesOff} value={a.switchesOff} />
      </Box>
      <AppLink href="/settings/ai/monitoring" size="small">
        {W.ai.details}
      </AppLink>
      <Heading as="h3" size="small">
        {W.ai.feeds}
      </Heading>
      {a.feeds.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          No data source or feed is switched on.
        </Text>
      ) : (
        <Box overflowX="auto">
          <Table data={{ nodes: a.feeds }} rowDensity="compact" gridTemplateColumns="minmax(220px, 2fr) 110px 110px 90px 120px">
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>{W.ai.feed}</TableHeaderCell>
                    <TableHeaderCell>{W.ai.pagesMonth}</TableHeaderCell>
                    <TableHeaderCell>{W.ai.withFacts}</TableHeaderCell>
                    <TableHeaderCell>{W.ai.yield}</TableHeaderCell>
                    <TableHeaderCell>{W.ai.costMonth}</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        <AppLink href={`/research/feeds/${r.id}`} size="small">
                          {r.name}
                        </AppLink>
                      </TableCell>
                      <TableCell>{String(r.pagesMonth)}</TableCell>
                      <TableCell>{String(r.withFacts)}</TableCell>
                      <TableCell>{pct(r.yield)}</TableCell>
                      <TableCell>{usd(r.costMonth)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
        </Box>
      )}
    </Box>
  );
}

export function ReportsView({ tab, weekly, quality, ai }: { tab: ReportTab; weekly: WeeklyRow[] | null; quality: QualityView | null; ai: AiReportView | null }) {
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Tabs value={tab} onChange={(v) => router.push(v === "weekly" ? "/reports" : `/reports?tab=${v}`)}>
        <TabList>
          <TabItem value="weekly">{W.tabs.weekly}</TabItem>
          <TabItem value="quality">{W.tabs.quality}</TabItem>
          <TabItem value="ai">{W.tabs.ai}</TabItem>
        </TabList>
      </Tabs>
      {tab === "weekly" && weekly && <Weekly rows={weekly} />}
      {tab === "quality" && quality && <Quality q={quality} />}
      {tab === "ai" && ai && <Ai a={ai} />}
    </Box>
  );
}
