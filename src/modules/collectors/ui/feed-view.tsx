"use client";

import { useState } from "react";
import Link from "next/link";
import { Breadcrumb, Button, Small, Stack, kitStyles as k } from "@/shared/kit";
import { SectionCard } from "@/shared/ui/section-card";
import { FEED_WORDS } from "@/shared/ui/words";
import { setFeedSettingsAction } from "../server/actions";
import type { FeedDetailView } from "../server/types";
import { FeedRow, Message, useCollectorAction } from "./feeds-view";

/** `/research/feeds/[id]`: one feed, its queries, runs, pages, cost, and what it missed from the gold set. */
export function FeedView({ v }: { v: FeedDetailView }) {
  const { run, isPending, message } = useCollectorAction();
  const [cadence, setCadence] = useState(String(v.feed.cadenceDays));
  const [budgetRun, setBudgetRun] = useState(String(v.feed.budgetRun));
  const [budgetMonth, setBudgetMonth] = useState(String(v.feed.budgetMonth));
  const num = (label: string, value: string, set: (s: string) => void, width: number) => (
    <label className={k.field} style={{ width, maxWidth: "100%" }}>
      <span className={k.small}>{label}</span>
      <input className={k.control} inputMode="numeric" value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );
  return (
    <div className={k.stack} style={{ gap: "var(--s6)" }}>
      <div className={k.stack} style={{ gap: "var(--s2)" }}>
        <Breadcrumb items={[{ label: "Research", href: "/research" }, { label: v.feed.name }]} />
        <h1 className={k.headline} style={{ overflowWrap: "anywhere" }}>
          {v.feed.name}
        </h1>
        <span className={k.small}>
          {`${FEED_WORDS.kind[v.feed.kind]} · ${FEED_WORDS.lane[v.feed.lane]}${v.feed.accountId ? " · " : ""}`}
          {v.feed.accountId && <Link href={`/accounts/${v.feed.accountId}`}>{v.feed.accountName ?? "agency"}</Link>}
        </span>
      </div>

      <SectionCard title="Status" about="Switch, last run, pages, facts and cost.">
        <FeedRow f={v.feed} canManage={v.canManage} />
      </SectionCard>

      {v.canManage && (
        <SectionCard title="Cadence and budget" about="How often it runs and how many pages it may save per run and per month. A run that hits a cap stops and says why.">
          <div className={k.row} style={{ alignItems: "flex-end", gap: "var(--s4)" }}>
            {num("Every N days", cadence, setCadence, 140)}
            {num("Pages per run", budgetRun, setBudgetRun, 140)}
            {num("Pages per month", budgetMonth, setBudgetMonth, 160)}
            <Button
              disabled={isPending}
              aria-busy={isPending}
              onClick={() => run(() => setFeedSettingsAction({ feedId: v.feed.id, cadenceDays: Number(cadence), budgetRun: Number(budgetRun), budgetMonth: Number(budgetMonth) }))}
            >
              Save
            </Button>
          </div>
          <Message m={message} />
        </SectionCard>
      )}

      {v.queries.length > 0 && (
        <SectionCard title="Queries" about="What this feed asks the index. Edit an agency's queries on its page; a hand-edited query is locked from automation.">
          <Stack gap={1}>
            {v.queries.map((q) => (
              <span key={q.id} style={{ overflowWrap: "anywhere" }}>
                <code>{q.query}</code>
                <span className={k.small}>{` ${q.language ?? ""} ${q.country ?? ""}${q.locked ? " · set by hand" : ""}`}</span>
              </span>
            ))}
          </Stack>
        </SectionCard>
      )}

      {v.missed.length > 0 && (
        <SectionCard title={`Missed · ${v.missed.length}`} about="Audited pages for this agency (the gold set) that no feed has saved. A miss is a query problem or a coverage problem.">
          <Stack gap={1}>
            {v.missed.map((m) => (
              <span key={m.url} style={{ overflowWrap: "anywhere" }}>
                {m.title} <span className={k.small}>{m.url}</span>
              </span>
            ))}
          </Stack>
        </SectionCard>
      )}

      <SectionCard title="Runs" about="Newest first. A run where the index itself failed is Failed, never a success with zero.">
        {v.runs.length === 0 ? (
          <Small>Not run yet.</Small>
        ) : (
          <ul className={k.plainList}>
            {v.runs.map((r) => (
              <li key={r.id}>
                <div className={k.row}>
                  <span className={k.num}>{r.startedOn}</span>
                  <span className={r.status === "failed" ? k.errorText : undefined} style={{ fontWeight: 500 }}>
                    {FEED_WORDS.run[r.status]}
                  </span>
                  <Small>{`found ${r.found ?? 0} · saved ${r.saved ?? 0}${r.costUsd ? ` · $${r.costUsd.toFixed(3)}` : ""}${r.stopReason ? ` · ${FEED_WORDS.stop[r.stopReason]}` : ""}`}</Small>
                  {r.error && (
                    <span className={r.status === "failed" ? k.errorText : k.small} style={{ overflowWrap: "anywhere" }}>
                      {r.error}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title={`Pages found · ${v.feed.pagesTotal}`} about="The last 100. The word sort and the relevance hint decide only where a page shows; a person decides what it means.">
        {v.hits.length === 0 ? (
          <Small>No page yet.</Small>
        ) : (
          <ul className={k.plainList}>
            {v.hits.map((h) => {
              const marks = [
                h.wordSort ? FEED_WORDS.wordSort[h.wordSort] : null,
                h.judgeScore !== null ? FEED_WORDS.judge[h.judgeScore as 0 | 1 | 2 | 3] : null,
                !h.readable ? FEED_WORDS.unreadable : null,
                h.status !== "to_read" ? FEED_WORDS.triage[h.status] : null,
                h.hasFacts ? "Has facts" : null,
              ].filter(Boolean);
              return (
                <li key={h.itemId}>
                  <div className={k.row}>
                    <div className={k.stack} style={{ minWidth: 0, flex: "1 1 220px", gap: 2, overflowWrap: "anywhere" }}>
                      <Link href={`/pages/${h.itemId}`}>{h.title}</Link>
                      <Small>{`${h.foundOn}${h.judgeReason ? ` · ${h.judgeReason}` : ""}`}</Small>
                    </div>
                    {marks.length ? <Small>{marks.join(", ")}</Small> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>
    </div>
  );
}
