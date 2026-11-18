"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Small, Stack, kitStyles as k } from "@/shared/kit";
import { createWatchForAccountAction, runFeedNowAction, setFeedEnabledAction, setWatchQueriesAction } from "../server/actions";
import type { AccountWatchView } from "../server/types";
import { ACCOUNT_RESEARCH_WORDS as W } from "@/shared/ui/words";
import { Message, useCollectorAction } from "./feeds-view";

/** Account page › News alerts: the agency's scheduled news search, its queries (editable), run now. */
export function WatchCard({ w }: { w: AccountWatchView }) {
  const { run, isPending, message } = useCollectorAction();
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(w.queries.map((q) => q.query).join("\n"));
  if (!w.feed) {
    return (
      <Stack gap={3}>
        <Small>No news alerts set up for this agency yet. Suggested searches:</Small>
        {w.suggested.map((q) => (
          <span key={q} className={k.small} style={{ overflowWrap: "anywhere" }}>
            <code>{q}</code>
          </span>
        ))}
        {w.canManage && (
          <div>
            <Button disabled={isPending} aria-busy={isPending} onClick={() => run(() => createWatchForAccountAction({ accountId: w.accountId }))}>
              Set up news alerts
            </Button>
          </div>
        )}
        <Message m={message} />
      </Stack>
    );
  }
  const f = w.feed;
  return (
    <Stack gap={3}>
      <div className={k.row}>
        <span style={{ fontWeight: 500 }}>{f.enabled ? W.alertsOn : W.alertsOff}</span>
        <Small>
          {f.lastRunOn ? `${W.alertsLine(f.cadenceDays, f.pagesFromAlerts)} · last run ${f.lastRunOn}` : f.enabled ? W.alertsLine(f.cadenceDays, f.pagesFromAlerts) : W.alertsNever}
        </Small>
        <Link className={k.small} href={`/research/feeds/${f.id}`}>
          Runs and pages
        </Link>
      </div>
      {w.newsOff && f.enabled && <span className={k.small} style={{ fontWeight: 600, color: "var(--ink)" }}>The news lane is switched off on Research, so these alerts do not run.</span>}
      {f.lastRunStatus === "failed" && f.lastRunError && <span className={k.errorText}>{f.lastRunError}</span>}
      {editing ? (
        <>
          <label className={k.field}>
            <span className={k.small}>Searches, one per line</span>
            <textarea className={k.control} rows={5} value={text} onChange={(e) => setText(e.target.value)} />
            <span className={k.small}>Leave empty to go back to the suggested searches. A search you edit is never changed by automation.</span>
          </label>
          <div className={k.row}>
            <Button
              variant="primary"
              disabled={isPending}
              aria-busy={isPending}
              onClick={() =>
                run(async () => {
                  const r = await setWatchQueriesAction({ feedId: f.id, queries: text.split("\n") });
                  if (r.ok) setEditing(false);
                  return r;
                })
              }
            >
              Save searches
            </Button>
            <Button variant="text" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </>
      ) : (
        <Stack gap={1}>
          {w.queries.map((q) => (
            <span key={q.id} className={k.small} style={{ overflowWrap: "anywhere" }}>
              <code>{q.query}</code>
              {q.locked && " · set by hand"}
            </span>
          ))}
        </Stack>
      )}
      <div className={k.row}>
        {!editing && (
          <Button variant="text" onClick={() => setEditing(true)}>
            Edit searches
          </Button>
        )}
        {w.canManage && (
          <>
            <Button disabled={isPending} aria-busy={isPending} onClick={() => run(() => setFeedEnabledAction({ feedId: f.id, enabled: !f.enabled }))}>
              {f.enabled ? "Switch off" : "Switch on"}
            </Button>
            <Button disabled={!f.enabled || isPending} onClick={() => run(() => runFeedNowAction({ feedId: f.id }))}>
              Run now
            </Button>
          </>
        )}
      </div>
      <Message m={message} />
    </Stack>
  );
}
