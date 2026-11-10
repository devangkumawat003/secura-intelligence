"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Box, Button, Divider, EmptyState, GlobeIcon, Heading, Switch, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { FEED_WORDS, DATA_SOURCE_WORDS } from "@/shared/ui/words";
import { createWatchesAction, runDueFeedsAction, runFeedNowAction, setFeedEnabledAction, setFeedSwitchAction, triagePageAction } from "../server/actions";
import type { CollectorActionResult, FeedListRow, FeedsPageView } from "../server/types";

export function useCollectorAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<CollectorActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<CollectorActionResult>) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
    });
  };
  return { run, isPending, message };
}
export const Message = ({ m }: { m: CollectorActionResult | null }) =>
  m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;

const RUN_COLOR = { running: "information", succeeded: "positive", failed: "negative", skipped: "neutral" } as const;

export function FeedStatusBadge({ f }: { f: FeedListRow }) {
  if (!f.enabled) return <Badge size="small" color="neutral">Off</Badge>;
  if (f.coolingUntil) return <Badge size="small" color="notice">{`Waiting: blocked, until ${f.coolingUntil}`}</Badge>;
  if (f.lastRunStatus) return <Badge size="small" color={RUN_COLOR[f.lastRunStatus]}>{`${FEED_WORDS.run[f.lastRunStatus]}${f.lastRunOn ? ` · ${f.lastRunOn}` : ""}`}</Badge>;
  return <Badge size="small" color="information">On, not run yet</Badge>;
}

export function FeedRow({ f, canManage, showAgency }: { f: FeedListRow; canManage: boolean; showAgency?: boolean }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Box minWidth="0px" flex="1">
          <AppLink href={`/research/feeds/${f.id}`}>{f.name}</AppLink>
          {showAgency && f.accountId && (
            <Text as="span" size="small" color="surface.text.gray.muted">
              {" · "}
              <AppLink href={`/accounts/${f.accountId}`} size="small">
                {f.accountName ?? "agency"}
              </AppLink>
            </Text>
          )}
        </Box>
        <FeedStatusBadge f={f} />
        {f.yieldFlag && <Badge size="small" color="notice">Low yield: consider switching off</Badge>}
        {canManage && (
          <>
            <Switch accessibilityLabel={`${f.name} on or off`} isChecked={f.enabled} isDisabled={isPending} size="small" onChange={({ isChecked }) => run(() => setFeedEnabledAction({ feedId: f.id, enabled: isChecked }))} />
            <Button icon={ACTION_ICONS.run} size="xsmall" variant="secondary" isLoading={isPending} isDisabled={!f.enabled} onClick={() => run(() => runFeedNowAction({ feedId: f.id }))}>
              Run now
            </Button>
          </>
        )}
      </Box>
      <Text size="xsmall" color="surface.text.gray.muted">
        {`${FEED_WORDS.kind[f.kind]}${f.country ? ` · ${f.country}` : ""}${f.language ? ` · ${f.language}` : ""} · every ${f.cadenceDays} day${f.cadenceDays === 1 ? "" : "s"} · this week ${f.pagesWeek} page${f.pagesWeek === 1 ? "" : "s"} · turned into facts ${f.pagesWithFacts} · cost this month $${f.costMonthUsd.toFixed(2)}${f.pagesUnreadable ? ` · ${f.pagesUnreadable} may not have saved properly` : ""}${f.pagesNoise ? ` · ${f.pagesNoise} hidden as noise` : ""}`}
      </Text>
      {f.lastRunError && f.lastRunStatus === "failed" && (
        <Text size="xsmall" color="feedback.text.negative.intense">
          {f.lastRunError}
        </Text>
      )}
      <Message m={message} />
    </Box>
  );
}

/** Research › Feeds. */
export function FeedsView({ v, show, watches }: { v: FeedsPageView; show: "feeds" | "watches" | "hidden" | "runs" | "ask"; watches: FeedListRow[] }) {
  const { run, isPending, message } = useCollectorAction();
  const lanes = ["register", "news", "agency_site"] as const;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Discovery
        </Text>
        <Heading as="h1" size="large">
          Research
        </Heading>
        <Box marginTop="spacing.2" maxWidth="760px">
          <Text color="surface.text.gray.muted">
            Feeds ask an index a fixed question (news about an agency in its own language, the EU tender register) and save only the pages they return, exactly like a pasted URL. Every saved page waits for a person in To do.
          </Text>
        </Box>
        <Box display="flex" gap="spacing.3" marginTop="spacing.3" flexWrap="wrap">
          <AppLink href="/research?show=ask" size="small">{show === "ask" ? "• Ask the researcher" : "Ask the researcher"}</AppLink>
          <AppLink href="/research" size="small">{show === "feeds" ? "• Feeds" : "Feeds"}</AppLink>
          <AppLink href="/research?show=watches" size="small">{show === "watches" ? `• News alerts (${v.watches.total})` : `News alerts (${v.watches.total})`}</AppLink>
          <AppLink href="/research?show=hidden" size="small">{show === "hidden" ? `• Hidden pages (${v.hidden.total})` : `Hidden pages (${v.hidden.total})`}</AppLink>
          <AppLink href="/research?show=runs" size="small">{show === "runs" ? "• Research runs" : "Research runs"}</AppLink>
        </Box>
      </Box>

      {v.newsOff && (
        <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} title="News feeds are off" description="Google News RSS terms restrict its use, and the owner's fetching direction is not yet recorded as a decision. News alerts run only once an approver switches the news lane on." />
      )}

      {show === "feeds" && (
      <SectionCard title="Switches" about="All feeds, then each lane. Off stops new runs; saved pages stay. Every change is logged.">
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {v.switches.map((s) => (
            <Box key={s.job} display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
              <Switch accessibilityLabel={s.label} isChecked={s.enabled} isDisabled={!v.canManage || isPending} size="small" onChange={({ isChecked }) => run(() => setFeedSwitchAction({ job: s.job, enabled: isChecked }))} />
              <Text size="small" weight="semibold">{s.label}</Text>
              <Text size="xsmall" color="surface.text.gray.muted">{s.note ?? ""}</Text>
              {s.changedBy && <SetByLine who={s.changedBy} when={s.changedOn} />}
            </Box>
          ))}
          {v.canManage && (
            <Box display="flex" gap="spacing.3" flexWrap="wrap">
              <Button icon={ACTION_ICONS.add} size="small" variant="secondary" isLoading={isPending} onClick={() => run(() => createWatchesAction())}>
                Create watches for every agency
              </Button>
              <Button icon={ACTION_ICONS.run} size="small" variant="secondary" isLoading={isPending} onClick={() => run(() => runDueFeedsAction())}>
                Run the feeds that are due
              </Button>
            </Box>
          )}
          <Message m={message} />
        </Box>
      </SectionCard>
      )}

      {show === "feeds" &&
        lanes.map((lane) => {
          const rows = v.feeds.filter((f) => f.lane === lane);
          return (
            <SectionCard key={lane} title={FEED_WORDS.lane[lane]} about={lane === "register" ? "Official notices: money, procurement stage, dates. The strongest proof." : lane === "news" ? "Topic searches that find agencies we don't know yet. News alerts per agency are listed under their own tab." : "The agency's own newsroom: primary evidence."}>
              {rows.length === 0 ? (
                <Text size="small" color="surface.text.gray.muted">
                  {lane === "register" ? "No register feed yet. Create watches for every agency also creates one TED feed per country." : "No feed in this lane yet."}
                </Text>
              ) : (
                rows.map((f, i) => (
                  <Box key={f.id}>
                    {i > 0 && <Divider />}
                    <FeedRow f={f} canManage={lane === "register" ? false : v.canManage} />
                  </Box>
                ))
              )}
              {lane === "register" && (
                <Box marginTop="spacing.3" display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                  <Text size="small" color="surface.text.gray.muted">
                    {DATA_SOURCE_WORDS.researchRegisterHint}
                  </Text>
                  <AppLink href="/settings/data-sources" size="small">
                    {DATA_SOURCE_WORDS.manageInSettings}
                  </AppLink>
                </Box>
              )}
            </SectionCard>
          );
        })}

      {show === "watches" && (
        <SectionCard title={`News alerts · ${v.watches.enabled} of ${v.watches.total} on`} about="One per agency: its names × native drone words × vendor words, in its own language. Pages carry the agency as a hint, never a link. Switch them on in batches while review keeps up.">
          {watches.length === 0 ? (
            <EmptyState asset={<EmptyStateIcon icon={GlobeIcon} />} title="No watch yet" description="Create watches for every agency, then switch on a batch." />
          ) : (
            watches.map((f, i) => (
              <Box key={f.id}>
                {i > 0 && <Divider />}
                <FeedRow f={f} canManage={v.canManage} showAgency />
              </Box>
            ))
          )}
        </SectionCard>
      )}

      {show === "feeds" && (
        <SectionCard title="Coverage" about="Agencies and when a page about them was last saved. Tier 1 and 2 agencies with nothing in six months are the first research tasks.">
          <Text size="small">
            {`${v.coverage.agencies} agencies · ${v.coverage.watched} watched · ${v.coverage.noPage6Months} with no page in 6 months · ${v.coverage.neverSeen} never seen on a page`}
          </Text>
          <Box display="flex" flexDirection="column" gap="spacing.1" marginTop="spacing.3">
            {v.coverage.sample.map((c) => (
              <Text key={c.id} size="small" color="surface.text.gray.muted">
                <AppLink href={`/accounts/${c.id}`} size="small">{c.name}</AppLink>
                {` · ${c.tier ? `Tier ${c.tier}` : "not scored"} · ${c.lastPageOn ? `last page ${c.lastPageOn}` : "no page yet"}`}
              </Text>
            ))}
          </Box>
        </SectionCard>
      )}
    </Box>
  );
}

export type HiddenRowView = { id: string; title: string; url: string; feedName: string | null; hint: string | null; wordSort: string | null; status: "to_read" | "added" | "watching" | "dismissed"; judgeReason: string | null };

export function HiddenPagesView({ rows, total }: { rows: HiddenRowView[]; total: number }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <SectionCard title={`Hidden pages · ${total}`} about="Collected pages hidden from To do: sorted as noise by their words, or dismissed / saved for later by a person. Nothing is deleted; undo puts a page back in To do.">
      <Message m={message} />
      {rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">Nothing hidden.</Text>
      ) : (
        rows.map((r, i) => (
          <Box key={r.id}>
            {i > 0 && <Divider />}
            <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
              <Box minWidth="0px" flex="1">
                <AppLink href={`/pages/${r.id}`} size="small">{r.title}</AppLink>
                <Text size="xsmall" color="surface.text.gray.muted">
                  {`${r.feedName ?? "Added by a person"}${r.hint ? ` · looking for ${r.hint}` : ""}${r.judgeReason ? ` · ${r.judgeReason}` : ""}`}
                </Text>
              </Box>
              <Badge size="small" color={r.status === "dismissed" ? "negative" : r.status === "watching" ? "information" : "neutral"}>
                {r.status === "to_read" ? (r.wordSort ? FEED_WORDS.wordSort[r.wordSort as keyof typeof FEED_WORDS.wordSort] : "Hidden") : FEED_WORDS.triage[r.status]}
              </Badge>
              {r.status !== "to_read" ? (
                <Button icon={ACTION_ICONS.undo} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => run(() => triagePageAction({ itemId: r.id, status: "to_read" }))}>
                  Undo
                </Button>
              ) : (
                <Button icon={ACTION_ICONS.review} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => run(() => triagePageAction({ itemId: r.id, status: "added" }))}>
                  Show in To do
                </Button>
              )}
            </Box>
          </Box>
        ))
      )}
    </SectionCard>
  );
}
