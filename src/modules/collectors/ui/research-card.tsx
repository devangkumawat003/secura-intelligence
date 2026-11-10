"use client";

import { useState } from "react";
import { ActionList, ActionListItem, Badge, Box, Button, Collapsible, CollapsibleBody, CollapsibleLink, Divider, Dropdown, DropdownOverlay, SelectInput, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PLAYBOOKS, PLAYBOOK_WORDS, type Playbook } from "@/modules/extraction";
import { AppLink } from "@/shared/ui/app-link";
import { ACCOUNT_RESEARCH_WORDS as W } from "@/shared/ui/words";
import { linkFoundNameAction, researchAccountAction } from "../server/actions";
import type { AccountResearchView, ResearchRunRow, UnlinkedName } from "../server/research";
import { Message, useCollectorAction } from "./feeds-view";

const RUN_COLOR = { running: "information", succeeded: "positive", failed: "negative", skipped: "neutral" } as const;
const TOOL_WORDS: Record<string, string> = { web_search: "Searched the web", pick: "Chose pages to open", read: "Read with AI", news_search: "Searched news", site_search: "Searched the agency's site", tender_search: "Searched tenders (TED)", open_and_save: "Opened and saved", read_saved: "Read a saved page", stop: "Stopped" };

export function RunTrace({ r, showAgency }: { r: ResearchRunRow; showAgency?: boolean }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        {showAgency && r.accountId && <AppLink href={`/accounts/${r.accountId}`} size="small">{r.accountName ?? "agency"}</AppLink>}
        <Text size="small">{`${r.startedOn}${r.by ? ` · started by ${r.by}` : r.trigger === "job" ? " · scheduled" : ""}`}</Text>
        <Badge size="small" color={RUN_COLOR[r.status]}>{r.status === "succeeded" ? "Done" : r.status === "failed" ? "Failed" : r.status === "running" ? "Running" : "Skipped"}</Badge>
        <Text size="xsmall" color="surface.text.gray.muted">{`${r.kind === "research" ? W.runLine(r.pagesSaved, r.suggestions) : `${r.pagesSaved} page${r.pagesSaved === 1 ? "" : "s"} saved`} · ${r.steps.length} step${r.steps.length === 1 ? "" : "s"}${r.costUsd ? ` · $${r.costUsd.toFixed(3)}` : ""}`}</Text>
      </Box>
      {r.error && <Text size="xsmall" color="feedback.text.negative.intense">{r.error}</Text>}
      {r.steps.length > 0 && (
        <Collapsible>
          <CollapsibleLink>Show the steps</CollapsibleLink>
          <CollapsibleBody>
            <Box display="flex" flexDirection="column" gap="spacing.2" paddingTop="spacing.2">
              {r.steps.map((s) => (
                <Box key={s.no}>
                  <Text size="small">
                    {`${s.no}. ${TOOL_WORDS[s.tool] ?? s.tool}${s.input ? `: ${s.input}` : ""}${s.resultCount !== null && s.tool !== "stop" ? ` → ${s.resultCount} result${s.resultCount === 1 ? "" : "s"}` : ""}${s.skipped ? ` (${s.skipped} skipped)` : ""}`}
                  </Text>
                  {s.savedItemIds.map((id) => (
                    <Box key={id} paddingLeft="spacing.5">
                      <AppLink href={`/pages/${id}`} size="xsmall">saved page</AppLink>
                    </Box>
                  ))}
                  {s.why && <Box paddingLeft="spacing.5"><Text size="xsmall" color="surface.text.gray.muted">{`Why: ${s.why}`}</Text></Box>}
                </Box>
              ))}
            </Box>
          </CollapsibleBody>
        </Collapsible>
      )}
    </Box>
  );
}

/** A name found on this account's pages that is not linked yet: one click links every mention of it here. */
function UnlinkedNameRow({ accountId, n }: { accountId: string; n: UnlinkedName }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Text size="small" weight="semibold">{n.name}</Text>
        {n.nameEnglish && <Text size="xsmall" color="surface.text.gray.muted">{`(${n.nameEnglish})`}</Text>}
        <Text size="xsmall" color="surface.text.gray.muted">{W.unlinkedLine(n.pages, n.parked)}</Text>
        {!message?.ok && (
          <Button icon={ACTION_ICONS.accept} size="xsmall" variant="secondary" isLoading={isPending} onClick={() => run(() => linkFoundNameAction({ accountId, mentionIds: n.mentionIds }))}>
            {W.linkHere}
          </Button>
        )}
      </Box>
      <Message m={message} />
    </Box>
  );
}

/** Account page › Research: what is waiting, names to link, run research, see the runs, read the Kundli. */
export function ResearchCard({ v }: { v: AccountResearchView }) {
  const { run, isPending, message } = useCollectorAction();
  const [playbook, setPlaybook] = useState<Playbook>("find-dock-evidence");
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        {v.pendingReview > 0 ? (
          <>
            <Badge size="small" color="notice">{W.pendingReview(v.pendingReview)}</Badge>
            <AppLink href={`/accounts/${v.accountId}/review`} size="small">{W.openReview}</AppLink>
          </>
        ) : (
          <Text size="xsmall" color="surface.text.gray.muted">{W.noPending}</Text>
        )}
      </Box>
      {v.unlinkedNames.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.2" padding="spacing.3" backgroundColor="surface.background.gray.moderate" borderRadius="medium">
          <Text size="small" weight="semibold">{W.unlinkedTitle}</Text>
          <Text size="xsmall" color="surface.text.gray.muted">{W.unlinkedHelp}</Text>
          {v.unlinkedNames.map((n) => (
            <UnlinkedNameRow key={n.mentionIds[0]} accountId={v.accountId} n={n} />
          ))}
        </Box>
      )}
      <Text size="xsmall" color="surface.text.gray.muted">
        {v.lastResearchedOn ? `Last researched ${v.lastResearchedOn}.` : "Not researched by the assistant yet."}
        {!v.newsOn ? " The news lane is off, so the assistant can only search the tender register and open known pages." : ""}
      </Text>
      {v.canRun && (
        <Box display="flex" gap="spacing.3" alignItems="flex-end" flexWrap="wrap">
          <Box width="220px">
            <Dropdown selectionType="single">
              <SelectInput label={W.goal} value={playbook} onChange={({ values }) => setPlaybook((values[0] as Playbook) ?? "find-dock-evidence")} />
              <DropdownOverlay>
                <ActionList>
                  {PLAYBOOKS.map((p) => (
                    <ActionListItem key={p} title={PLAYBOOK_WORDS[p]} value={p} />
                  ))}
                </ActionList>
              </DropdownOverlay>
            </Dropdown>
          </Box>
          <Button icon={ACTION_ICONS.run} size="small" variant="primary" isLoading={isPending} onClick={() => run(() => researchAccountAction({ accountId: v.accountId, playbook }))}>
            {W.run}
          </Button>
        </Box>
      )}
      {isPending && <Text size="xsmall" color="surface.text.gray.muted">{W.running}</Text>}
      <Message m={message} />
      {v.kundli && (
        <Collapsible>
          <CollapsibleLink>{`Kundli v${v.kundli.version} · ${v.kundli.createdOn} · ${v.kundli.pages} page${v.kundli.pages === 1 ? "" : "s"} cited`}</CollapsibleLink>
          <CollapsibleBody>
            <Box padding="spacing.3" backgroundColor="surface.background.gray.moderate" borderRadius="medium">
              <Text size="small">
                <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{v.kundli.markdown}</pre>
              </Text>
            </Box>
            <Text size="xsmall" color="surface.text.gray.muted">A research document, not a fact. Facts come only from the review screen.</Text>
          </CollapsibleBody>
        </Collapsible>
      )}
      {v.runs.map((r, i) => (
        <Box key={r.id}>
          {i > 0 && <Divider />}
          <RunTrace r={r} />
        </Box>
      ))}
      {v.runs.length > 0 && <AppLink href="/research?show=runs" size="xsmall">All runs</AppLink>}
    </Box>
  );
}

export function RunsView({ runs }: { runs: ResearchRunRow[] }) {
  if (runs.length === 0) return <Text size="small" color="surface.text.gray.muted">No research run yet. Start one from an agency page (Research now).</Text>;
  return (
    <Box display="flex" flexDirection="column">
      {runs.map((r, i) => (
        <Box key={r.id}>
          {i > 0 && <Divider />}
          <RunTrace r={r} showAgency />
        </Box>
      ))}
    </Box>
  );
}
