"use client";

import { useState } from "react";
import { Badge, Box, Button, Divider, Heading, Text, TextInput } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { FEED_WORDS } from "@/shared/ui/words";
import { setFeedSettingsAction } from "../server/actions";
import type { FeedDetailView } from "../server/types";
import { FeedRow, Message, useCollectorAction } from "./feeds-view";

const RUN_COLOR = { running: "information", succeeded: "positive", failed: "negative", skipped: "neutral" } as const;

/** `/research/feeds/[id]`: one feed, its queries, runs, pages, cost, and what it missed from the gold set. */
export function FeedView({ v }: { v: FeedDetailView }) {
  const { run, isPending, message } = useCollectorAction();
  const [cadence, setCadence] = useState(String(v.feed.cadenceDays));
  const [budgetRun, setBudgetRun] = useState(String(v.feed.budgetRun));
  const [budgetMonth, setBudgetMonth] = useState(String(v.feed.budgetMonth));
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box>
        <AppLink icon={ACTION_ICONS.back} href="/research" size="small">
          Research
        </AppLink>
        <Heading as="h1" size="large">
          {v.feed.name}
        </Heading>
        <Text size="small" color="surface.text.gray.muted">
          {`${FEED_WORDS.kind[v.feed.kind]} · ${FEED_WORDS.lane[v.feed.lane]}${v.feed.accountId ? " · " : ""}`}
          {v.feed.accountId && (
            <AppLink href={`/accounts/${v.feed.accountId}`} size="small">
              {v.feed.accountName ?? "agency"}
            </AppLink>
          )}
        </Text>
      </Box>

      <SectionCard title="Status" about="Switch, last run, pages, facts and cost.">
        <FeedRow f={v.feed} canManage={v.canManage} />
      </SectionCard>

      {v.canManage && (
        <SectionCard title="Cadence and budget" about="How often it runs and how many pages it may save per run and per month. A run that hits a cap stops and says why.">
          <Box display="flex" gap="spacing.4" flexWrap="wrap" alignItems="flex-end">
            <Box width="140px"><TextInput label="Every N days" value={cadence} onChange={({ value }) => setCadence(value ?? "")} /></Box>
            <Box width="140px"><TextInput label="Pages per run" value={budgetRun} onChange={({ value }) => setBudgetRun(value ?? "")} /></Box>
            <Box width="160px"><TextInput label="Pages per month" value={budgetMonth} onChange={({ value }) => setBudgetMonth(value ?? "")} /></Box>
            <Button icon={ACTION_ICONS.save} size="small" variant="secondary" isLoading={isPending} onClick={() => run(() => setFeedSettingsAction({ feedId: v.feed.id, cadenceDays: Number(cadence), budgetRun: Number(budgetRun), budgetMonth: Number(budgetMonth) }))}>
              Save
            </Button>
          </Box>
          <Message m={message} />
        </SectionCard>
      )}

      {v.queries.length > 0 && (
        <SectionCard title="Queries" about="What this feed asks the index. Edit an agency's queries on its page; a hand-edited query is locked from automation.">
          <Box display="flex" flexDirection="column" gap="spacing.1">
            {v.queries.map((q) => (
              <Text key={q.id} size="small">
                <code>{q.query}</code>
                <Text as="span" size="xsmall" color="surface.text.gray.muted">{` ${q.language ?? ""} ${q.country ?? ""}${q.locked ? " · set by hand" : ""}`}</Text>
              </Text>
            ))}
          </Box>
        </SectionCard>
      )}

      {v.missed.length > 0 && (
        <SectionCard title={`Missed · ${v.missed.length}`} about="Audited pages for this agency (the gold set) that no feed has saved. A miss is a query problem or a coverage problem.">
          {v.missed.map((m) => (
            <Text key={m.url} size="small">
              {m.title}{" "}
              <Text as="span" size="xsmall" color="surface.text.gray.muted">{m.url}</Text>
            </Text>
          ))}
        </SectionCard>
      )}

      <SectionCard title="Runs" about="Newest first. A run where the index itself failed is Failed, never a success with zero.">
        {v.runs.length === 0 ? (
          <Text size="small" color="surface.text.gray.muted">Not run yet.</Text>
        ) : (
          v.runs.map((r, i) => (
            <Box key={r.id}>
              {i > 0 && <Divider />}
              <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
                <Text size="small">{r.startedOn}</Text>
                <Badge size="small" color={RUN_COLOR[r.status]}>{FEED_WORDS.run[r.status]}</Badge>
                <Text size="xsmall" color="surface.text.gray.muted">
                  {`found ${r.found ?? 0} · saved ${r.saved ?? 0}${r.costUsd ? ` · $${r.costUsd.toFixed(3)}` : ""}${r.stopReason ? ` · ${FEED_WORDS.stop[r.stopReason]}` : ""}`}
                </Text>
                {r.error && (
                  <Text size="xsmall" color={r.status === "failed" ? "feedback.text.negative.intense" : "surface.text.gray.muted"}>
                    {r.error}
                  </Text>
                )}
              </Box>
            </Box>
          ))
        )}
      </SectionCard>

      <SectionCard title={`Pages found · ${v.feed.pagesTotal}`} about="The last 100. The word sort and the relevance hint decide only where a page shows; a person decides what it means.">
        {v.hits.length === 0 ? (
          <Text size="small" color="surface.text.gray.muted">No page yet.</Text>
        ) : (
          v.hits.map((h, i) => (
            <Box key={h.itemId}>
              {i > 0 && <Divider />}
              <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
                <Box minWidth="0px" flex="1">
                  <AppLink href={`/pages/${h.itemId}`} size="small">{h.title}</AppLink>
                  <Text size="xsmall" color="surface.text.gray.muted">{`${h.foundOn}${h.judgeReason ? ` · ${h.judgeReason}` : ""}`}</Text>
                </Box>
                {h.wordSort && <Badge size="small" color={h.wordSort === "relevant" ? "positive" : h.wordSort === "maybe" ? "neutral" : "notice"}>{FEED_WORDS.wordSort[h.wordSort]}</Badge>}
                {h.judgeScore !== null && <Badge size="small" color={h.judgeScore >= 2 ? "positive" : "neutral"}>{FEED_WORDS.judge[h.judgeScore as 0 | 1 | 2 | 3]}</Badge>}
                {!h.readable && <Badge size="small" color="notice">{FEED_WORDS.unreadable}</Badge>}
                {h.status !== "to_read" && <Badge size="small" color="information">{FEED_WORDS.triage[h.status]}</Badge>}
                {h.hasFacts && <Badge size="small" color="positive">Has facts</Badge>}
              </Box>
            </Box>
          ))
        )}
      </SectionCard>
    </Box>
  );
}
