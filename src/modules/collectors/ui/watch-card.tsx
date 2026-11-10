"use client";

import { useState } from "react";
import { Badge, Box, Button, Text, TextArea } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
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
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Text size="small" color="surface.text.gray.muted">No news alerts set up for this agency yet. Suggested searches:</Text>
        {w.suggested.map((q) => (
          <Text key={q} size="xsmall"><code>{q}</code></Text>
        ))}
        {w.canManage && (
          <Box>
            <Button icon={ACTION_ICONS.add} size="small" variant="secondary" isLoading={isPending} onClick={() => run(() => createWatchForAccountAction({ accountId: w.accountId }))}>
              Set up news alerts
            </Button>
          </Box>
        )}
        <Message m={message} />
      </Box>
    );
  }
  const f = w.feed;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Badge size="small" color={f.enabled ? "positive" : "neutral"}>{f.enabled ? W.alertsOn : W.alertsOff}</Badge>
        <Text size="xsmall" color="surface.text.gray.muted">
          {f.lastRunOn ? `${W.alertsLine(f.cadenceDays, f.pagesFromAlerts)} · last run ${f.lastRunOn}` : f.enabled ? W.alertsLine(f.cadenceDays, f.pagesFromAlerts) : W.alertsNever}
        </Text>
        <AppLink href={`/research/feeds/${f.id}`} size="xsmall">Runs and pages</AppLink>
      </Box>
      {w.newsOff && f.enabled && (
        <Text size="xsmall" color="feedback.text.notice.intense">The news lane is switched off on Research, so these alerts do not run.</Text>
      )}
      {f.lastRunStatus === "failed" && f.lastRunError && (
        <Text size="xsmall" color="feedback.text.negative.intense">{f.lastRunError}</Text>
      )}
      {editing ? (
        <>
          <TextArea label="Searches, one per line" value={text} onChange={({ value }) => setText(value ?? "")} numberOfLines={5} helpText="Leave empty to go back to the suggested searches. A search you edit is never changed by automation." />
          <Box display="flex" gap="spacing.3">
            <Button icon={ACTION_ICONS.save} size="small" variant="primary" isLoading={isPending} onClick={() => run(async () => { const r = await setWatchQueriesAction({ feedId: f.id, queries: text.split("\n") }); if (r.ok) setEditing(false); return r; })}>
              Save searches
            </Button>
            <Button size="small" variant="tertiary" onClick={() => setEditing(false)}>Cancel</Button>
          </Box>
        </>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.1">
          {w.queries.map((q) => (
            <Text key={q.id} size="xsmall">
              <code>{q.query}</code>
              {q.locked && <Text as="span" size="xsmall" color="surface.text.gray.muted"> · set by hand</Text>}
            </Text>
          ))}
        </Box>
      )}
      <Box display="flex" gap="spacing.3" flexWrap="wrap">
        {!editing && (
          <Button icon={ACTION_ICONS.edit} size="xsmall" variant="tertiary" onClick={() => setEditing(true)}>Edit searches</Button>
        )}
        {w.canManage && (
          <>
            <Button size="xsmall" variant="secondary" isLoading={isPending} onClick={() => run(() => setFeedEnabledAction({ feedId: f.id, enabled: !f.enabled }))}>
              {f.enabled ? "Switch off" : "Switch on"}
            </Button>
            <Button icon={ACTION_ICONS.run} size="xsmall" variant="secondary" isDisabled={!f.enabled || isPending} onClick={() => run(() => runFeedNowAction({ feedId: f.id }))}>
              Run now
            </Button>
          </>
        )}
      </Box>
      <Message m={message} />
    </Box>
  );
}
