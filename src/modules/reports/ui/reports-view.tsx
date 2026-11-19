import Link from "next/link";
import { DataTable, H3, Muted, Small, Stack, Tabs } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { KeyFigure, KeyFigures } from "@/shared/ui/key-figure";
import { REPORT_WORDS as W } from "@/shared/ui/words";
import type { AiReportView, QualityView, ReportTab, WeeklyRow } from "../server/queries";

const pct = (n: number | null) => (n === null ? "—" : `${Math.round(n * 100)}%`);
const usd = (n: number | null) => (n === null ? "—" : `${n.toFixed(2)} USD`);
const fmtWeek = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

function Weekly({ rows }: { rows: WeeklyRow[] }) {
  return (
    <Stack gap={3}>
      <DataTable
        rows={rows}
        rowKey={(r) => r.week}
        columns={[
          { key: "week", header: W.week, cell: (r) => fmtWeek(r.week) },
          { key: "triaged", header: W.weekly.triaged, align: "right", cell: (r) => String(r.triaged) },
          { key: "accepted", header: W.weekly.accepted, align: "right", cell: (r) => String(r.accepted) },
          { key: "qualified", header: W.weekly.qualified, align: "right", cell: (r) => (r.qualified ? <Link href="/leads">{String(r.qualified)}</Link> : "0") },
          { key: "ready", header: W.weekly.ready, align: "right", cell: (r) => (r.ready ? <Link href="/briefs">{String(r.ready)}</Link> : "0") },
        ]}
        howToRead={[
          { term: W.week, text: "The Monday the week starts (UTC). The last 8 weeks, newest first." },
          { term: W.weekly.triaged, text: "Facts triaged that week, from the audit log. Members see 0 here, because only approvers and admins can read the audit log." },
          { term: W.weekly.accepted, text: "AI suggestions approved that week, with or without changes." },
          { term: W.weekly.qualified, text: "Leads qualified that week; the number opens Leads." },
          { term: W.weekly.ready, text: "Briefs marked Ready that week; the number opens Briefs." },
        ]}
      />
      <Small>{`${W.weekly.outreach}: ${W.weekly.onHold}`}</Small>
    </Stack>
  );
}

function Quality({ q }: { q: QualityView }) {
  return (
    <Stack gap={5}>
      <KeyFigures>
        <KeyFigure label={W.quality.precision} value="—" hint={W.quality.precisionNotMeasured} />
        <KeyFigure label={W.quality.contradicted} value={q.contradicted} />
        <KeyFigure label={W.quality.staleStages} value={q.staleStages} />
      </KeyFigures>
      <H3>{W.quality.tierMix}</H3>
      <KeyFigures>
        {q.tiers.map((t) => (
          <KeyFigure key={String(t.tier)} label={W.quality.tierLabel(t.tier)} value={t.count} />
        ))}
      </KeyFigures>
      <Link href="/accounts">Open Accounts</Link>
    </Stack>
  );
}

function Ai({ a }: { a: AiReportView }) {
  return (
    <Stack gap={5}>
      <KeyFigures>
        <KeyFigure label={W.ai.decided} value={a.decided} />
        <KeyFigure label={W.ai.approvalRate} value={pct(a.rate)} />
        <KeyFigure label={W.ai.costPerApproved} value={usd(a.costPerApproved)} />
        <KeyFigure label={W.ai.switchesOff} value={a.switchesOff} />
      </KeyFigures>
      <Link href="/settings/ai/monitoring">{W.ai.details}</Link>
      {a.feeds.length === 0 ? (
        <>
          <H3>{W.ai.feeds}</H3>
          <Muted>No data source or feed is switched on.</Muted>
        </>
      ) : (
        <DataTable
          title={W.ai.feeds}
          icon={<Icon name="markets" size={16} />}
          rows={a.feeds}
          rowKey={(r) => r.id}
          columns={[
            { key: "feed", header: W.ai.feed, cell: (r) => <Link href={`/research/feeds/${r.id}`}>{r.name}</Link> },
            { key: "pages", header: W.ai.pagesMonth, align: "right", cell: (r) => String(r.pagesMonth) },
            { key: "facts", header: W.ai.withFacts, align: "right", cell: (r) => String(r.withFacts) },
            { key: "yield", header: W.ai.yield, align: "right", cell: (r) => pct(r.yield) },
            { key: "cost", header: W.ai.costMonth, align: "right", cell: (r) => usd(r.costMonth) },
          ]}
          howToRead={[
            { term: W.ai.feed, text: "A data source or feed that is switched on, the busiest first. Click it to open the feed." },
            { term: W.ai.pagesMonth, text: "Pages the feed found in the last 30 days." },
            { term: W.ai.withFacts, text: "Pages the feed has ever found that back a fact still in use." },
            { term: W.ai.yield, text: "Pages with a fact divided by every page the feed has ever found; a dash means it has found none." },
            { term: W.ai.costMonth, text: "What the feed's runs cost since the first of this month, in US dollars." },
          ]}
        />
      )}
    </Stack>
  );
}

export function ReportsView({ tab, weekly, quality, ai }: { tab: ReportTab; weekly: WeeklyRow[] | null; quality: QualityView | null; ai: AiReportView | null }) {
  const href = (v: ReportTab) => (v === "weekly" ? "/reports" : `/reports?tab=${v}`);
  return (
    <Stack gap={5}>
      <Tabs
        label="Reports"
        active={href(tab)}
        items={[
          { label: W.tabs.weekly, href: href("weekly") },
          { label: W.tabs.quality, href: href("quality") },
          { label: W.tabs.ai, href: href("ai") },
        ]}
      />
      {tab === "weekly" && weekly && <Weekly rows={weekly} />}
      {tab === "quality" && quality && <Quality q={quality} />}
      {tab === "ai" && ai && <Ai a={ai} />}
    </Stack>
  );
}
