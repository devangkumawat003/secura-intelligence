"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banner, Button, EmptyState, PageHeader, Small, Stack, Tabs, kitStyles as k } from "@/shared/kit";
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
  m ? (
    <p className={m.ok ? k.small : k.errorText} role={m.ok ? "status" : "alert"}>
      {m.message}
    </p>
  ) : null;

/** An on/off switch as a labelled checkbox (V7 kit has no toggle). */
export function OnOff({ label, checked, disabled, onChange, visibleLabel }: { label: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void; visibleLabel?: string }) {
  return (
    <label className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
      <input type="checkbox" aria-label={label} checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} style={{ width: 16, height: 16, accentColor: "var(--ink)" }} />
      {visibleLabel ? <span style={{ fontWeight: 500 }}>{visibleLabel}</span> : <span className={k.small}>On</span>}
    </label>
  );
}

export function FeedStatusBadge({ f }: { f: FeedListRow }) {
  const text = !f.enabled
    ? "Off"
    : f.coolingUntil
      ? `Waiting: blocked, until ${f.coolingUntil}`
      : f.lastRunStatus
        ? `${FEED_WORDS.run[f.lastRunStatus]}${f.lastRunOn ? ` · ${f.lastRunOn}` : ""}`
        : "On, not run yet";
  return <span className={f.enabled && f.lastRunStatus === "failed" ? k.errorText : k.small}>{text}</span>;
}

export function FeedRow({ f, canManage, showAgency }: { f: FeedListRow; canManage: boolean; showAgency?: boolean }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <Stack gap={2}>
      <div className={k.row}>
        <div style={{ minWidth: 0, flex: "1 1 220px", overflowWrap: "anywhere" }}>
          <Link href={`/research/feeds/${f.id}`}>{f.name}</Link>
          {showAgency && f.accountId && (
            <span className={k.small}>
              {" · "}
              <Link href={`/accounts/${f.accountId}`}>{f.accountName ?? "agency"}</Link>
            </span>
          )}
        </div>
        <FeedStatusBadge f={f} />
        {f.yieldFlag && <Small>Low yield: consider switching off</Small>}
        {canManage && (
          <>
            <OnOff label={`${f.name} on or off`} checked={f.enabled} disabled={isPending} onChange={(on) => run(() => setFeedEnabledAction({ feedId: f.id, enabled: on }))} />
            <Button disabled={!f.enabled || isPending} aria-busy={isPending} onClick={() => run(() => runFeedNowAction({ feedId: f.id }))}>
              Run now
            </Button>
          </>
        )}
      </div>
      <Small>
        {`${FEED_WORDS.kind[f.kind]}${f.country ? ` · ${f.country}` : ""}${f.language ? ` · ${f.language}` : ""} · every ${f.cadenceDays} day${f.cadenceDays === 1 ? "" : "s"} · this week ${f.pagesWeek} page${f.pagesWeek === 1 ? "" : "s"} · turned into facts ${f.pagesWithFacts} · cost this month $${f.costMonthUsd.toFixed(2)}${f.pagesUnreadable ? ` · ${f.pagesUnreadable} may not have saved properly` : ""}${f.pagesNoise ? ` · ${f.pagesNoise} hidden as noise` : ""}`}
      </Small>
      {f.lastRunError && f.lastRunStatus === "failed" && <span className={k.errorText}>{f.lastRunError}</span>}
      <Message m={message} />
    </Stack>
  );
}

/** Research › Feeds. */
export function FeedsView({ v, show, watches }: { v: FeedsPageView; show: "feeds" | "watches" | "hidden" | "runs" | "ask"; watches: FeedListRow[] }) {
  const { run, isPending, message } = useCollectorAction();
  const lanes = ["register", "news", "agency_site"] as const;
  const href = { ask: "/research?show=ask", feeds: "/research", watches: "/research?show=watches", hidden: "/research?show=hidden", runs: "/research?show=runs" } as const;
  return (
    <div className={k.stack} style={{ gap: "var(--s6)" }}>
      <div>
        <PageHeader
          eyebrow="Discovery"
          title="Research"
          description="Feeds ask an index a fixed question (news about an agency in its own language, the EU tender register) and save only the pages they return, exactly like a pasted URL. Every saved page waits for a person in To do."
        />
        <Tabs
          label="Research"
          active={href[show]}
          items={[
            { label: "Ask the researcher", href: href.ask },
            { label: "Feeds", href: href.feeds },
            { label: "News alerts", href: href.watches, count: v.watches.total },
            { label: "Hidden pages", href: href.hidden, count: v.hidden.total },
            { label: "Research runs", href: href.runs },
          ]}
        />
      </div>

      {v.newsOff && (
        <Banner title="News feeds are off">
          Google News RSS terms restrict its use, and the owner&apos;s fetching direction is not yet recorded as a decision. News alerts run only once an approver
          switches the news lane on.
        </Banner>
      )}

      {show === "feeds" && (
        <SectionCard title="Switches" about="All feeds, then each lane. Off stops new runs; saved pages stay. Every change is logged.">
          <Stack gap={3}>
            {v.switches.map((s) => (
              <div key={s.job} className={k.row}>
                <OnOff label={s.label} visibleLabel={s.label} checked={s.enabled} disabled={!v.canManage || isPending} onChange={(on) => run(() => setFeedSwitchAction({ job: s.job, enabled: on }))} />
                <Small>{s.note ?? ""}</Small>
                {s.changedBy && <SetByLine who={s.changedBy} when={s.changedOn} />}
              </div>
            ))}
            {v.canManage && (
              <div className={k.row}>
                <Button disabled={isPending} aria-busy={isPending} onClick={() => run(() => createWatchesAction())}>
                  Create watches for every agency
                </Button>
                <Button disabled={isPending} aria-busy={isPending} onClick={() => run(() => runDueFeedsAction())}>
                  Run the feeds that are due
                </Button>
              </div>
            )}
            <Message m={message} />
          </Stack>
        </SectionCard>
      )}

      {show === "feeds" &&
        lanes.map((lane) => {
          const rows = v.feeds.filter((f) => f.lane === lane);
          return (
            <SectionCard
              key={lane}
              title={FEED_WORDS.lane[lane]}
              about={
                lane === "register"
                  ? "Official notices: money, procurement stage, dates. The strongest proof."
                  : lane === "news"
                    ? "Topic searches that find agencies we don't know yet. News alerts per agency are listed under their own tab."
                    : "The agency's own newsroom: primary evidence."
              }
            >
              {rows.length === 0 ? (
                <Small>{lane === "register" ? "No register feed yet. Create watches for every agency also creates one TED feed per country." : "No feed in this lane yet."}</Small>
              ) : (
                <ul className={k.plainList}>
                  {rows.map((f) => (
                    <li key={f.id}>
                      <FeedRow f={f} canManage={lane === "register" ? false : v.canManage} />
                    </li>
                  ))}
                </ul>
              )}
              {lane === "register" && (
                <div className={k.row} style={{ gap: "var(--s2)" }}>
                  <Small>{DATA_SOURCE_WORDS.researchRegisterHint}</Small>
                  <Link className={k.small} href="/settings/data-sources">
                    {DATA_SOURCE_WORDS.manageInSettings}
                  </Link>
                </div>
              )}
            </SectionCard>
          );
        })}

      {show === "watches" && (
        <SectionCard
          title={`News alerts · ${v.watches.enabled} of ${v.watches.total} on`}
          about="One per agency: its names × native drone words × vendor words, in its own language. Pages carry the agency as a hint, never a link. Switch them on in batches while review keeps up."
        >
          {watches.length === 0 ? (
            <EmptyState title="No watch yet">Create watches for every agency, then switch on a batch.</EmptyState>
          ) : (
            <ul className={k.plainList}>
              {watches.map((f) => (
                <li key={f.id}>
                  <FeedRow f={f} canManage={v.canManage} showAgency />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      )}

      {show === "feeds" && (
        <SectionCard title="Coverage" about="Agencies and when a page about them was last saved. Tier 1 and 2 agencies with nothing in six months are the first research tasks.">
          <p>{`${v.coverage.agencies} agencies · ${v.coverage.watched} watched · ${v.coverage.noPage6Months} with no page in 6 months · ${v.coverage.neverSeen} never seen on a page`}</p>
          <Stack gap={1}>
            {v.coverage.sample.map((c) => (
              <span key={c.id} className={k.small}>
                <Link href={`/accounts/${c.id}`}>{c.name}</Link>
                {` · ${c.tier ? `Tier ${c.tier}` : "not scored"} · ${c.lastPageOn ? `last page ${c.lastPageOn}` : "no page yet"}`}
              </span>
            ))}
          </Stack>
        </SectionCard>
      )}
    </div>
  );
}

export type HiddenRowView = { id: string; title: string; url: string; feedName: string | null; hint: string | null; wordSort: string | null; status: "to_read" | "added" | "watching" | "dismissed"; judgeReason: string | null };

export function HiddenPagesView({ rows, total }: { rows: HiddenRowView[]; total: number }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <SectionCard
      title={`Hidden pages · ${total}`}
      about="Collected pages hidden from To do: sorted as noise by their words, or dismissed / saved for later by a person. Nothing is deleted; undo puts a page back in To do."
    >
      <Message m={message} />
      {rows.length === 0 ? (
        <Small>Nothing hidden.</Small>
      ) : (
        <ul className={k.plainList}>
          {rows.map((r) => (
            <li key={r.id}>
              <div className={k.row}>
                <div className={k.stack} style={{ minWidth: 0, flex: "1 1 220px", gap: 2, overflowWrap: "anywhere" }}>
                  <Link href={`/pages/${r.id}`}>{r.title}</Link>
                  <Small>{`${r.feedName ?? "Added by a person"}${r.hint ? ` · looking for ${r.hint}` : ""}${r.judgeReason ? ` · ${r.judgeReason}` : ""}`}</Small>
                </div>
                <Small>{r.status === "to_read" ? (r.wordSort ? FEED_WORDS.wordSort[r.wordSort as keyof typeof FEED_WORDS.wordSort] : "Hidden") : FEED_WORDS.triage[r.status]}</Small>
                {r.status !== "to_read" ? (
                  <Button variant="text" disabled={isPending} onClick={() => run(() => triagePageAction({ itemId: r.id, status: "to_read" }))}>
                    Undo
                  </Button>
                ) : (
                  <Button variant="text" disabled={isPending} onClick={() => run(() => triagePageAction({ itemId: r.id, status: "added" }))}>
                    Show in To do
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
