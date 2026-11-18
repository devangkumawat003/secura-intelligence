"use client";

import { useState } from "react";
import Link from "next/link";
import { Button, Small, Stack, kitStyles as k } from "@/shared/kit";
import { PLAYBOOKS, PLAYBOOK_WORDS, type Playbook } from "@/modules/extraction";
import { ACCOUNT_RESEARCH_WORDS as W } from "@/shared/ui/words";
import { linkFoundNameAction, researchAccountAction } from "../server/actions";
import type { AccountResearchView, ResearchRunRow, UnlinkedName } from "../server/research";
import { Message, useCollectorAction } from "./feeds-view";

const TOOL_WORDS: Record<string, string> = { web_search: "Searched the web", pick: "Chose pages to open", read: "Read with AI", news_search: "Searched news", site_search: "Searched the agency's site", tender_search: "Searched tenders (TED)", open_and_save: "Opened and saved", read_saved: "Read a saved page", stop: "Stopped" };

export function RunTrace({ r, showAgency }: { r: ResearchRunRow; showAgency?: boolean }) {
  return (
    <Stack gap={2}>
      <div className={k.row}>
        {showAgency && r.accountId && <Link href={`/accounts/${r.accountId}`}>{r.accountName ?? "agency"}</Link>}
        <span className={k.num}>{`${r.startedOn}${r.by ? ` · started by ${r.by}` : r.trigger === "job" ? " · scheduled" : ""}`}</span>
        <span className={r.status === "failed" ? k.errorText : undefined} style={{ fontWeight: 500 }}>
          {r.status === "succeeded" ? "Done" : r.status === "failed" ? "Failed" : r.status === "running" ? "Running" : "Skipped"}
        </span>
        <Small>{`${r.kind === "research" ? W.runLine(r.pagesSaved, r.suggestions) : `${r.pagesSaved} page${r.pagesSaved === 1 ? "" : "s"} saved`} · ${r.steps.length} step${r.steps.length === 1 ? "" : "s"}${r.costUsd ? ` · $${r.costUsd.toFixed(3)}` : ""}`}</Small>
      </div>
      {r.error && (
        <span className={k.errorText} style={{ overflowWrap: "anywhere" }}>
          {r.error}
        </span>
      )}
      {r.steps.length > 0 && (
        <details className={k.disclose}>
          <summary>Show the steps</summary>
          <div className={k.stack} style={{ gap: "var(--s2)", paddingTop: "var(--s2)" }}>
            {r.steps.map((s) => (
              <div key={s.no} style={{ overflowWrap: "anywhere" }}>
                <span>
                  {`${s.no}. ${TOOL_WORDS[s.tool] ?? s.tool}${s.input ? `: ${s.input}` : ""}${s.resultCount !== null && s.tool !== "stop" ? ` → ${s.resultCount} result${s.resultCount === 1 ? "" : "s"}` : ""}${s.skipped ? ` (${s.skipped} skipped)` : ""}`}
                </span>
                {s.savedItemIds.map((id) => (
                  <div key={id} style={{ paddingLeft: "var(--s5)" }}>
                    <Link className={k.small} href={`/pages/${id}`}>
                      saved page
                    </Link>
                  </div>
                ))}
                {s.why && (
                  <div style={{ paddingLeft: "var(--s5)" }}>
                    <Small>{`Why: ${s.why}`}</Small>
                  </div>
                )}
              </div>
            ))}
          </div>
        </details>
      )}
    </Stack>
  );
}

/** A name found on this account's pages that is not linked yet: one click links every mention of it here. */
function UnlinkedNameRow({ accountId, n }: { accountId: string; n: UnlinkedName }) {
  const { run, isPending, message } = useCollectorAction();
  return (
    <Stack gap={1}>
      <div className={k.row}>
        <b>{n.name}</b>
        {n.nameEnglish && <Small>{`(${n.nameEnglish})`}</Small>}
        <Small>{W.unlinkedLine(n.pages, n.parked)}</Small>
        {!message?.ok && (
          <Button disabled={isPending} aria-busy={isPending} onClick={() => run(() => linkFoundNameAction({ accountId, mentionIds: n.mentionIds }))}>
            {W.linkHere}
          </Button>
        )}
      </div>
      <Message m={message} />
    </Stack>
  );
}

/** Account page › Research: what is waiting, names to link, run research, see the runs, read the Kundli. */
export function ResearchCard({ v }: { v: AccountResearchView }) {
  const { run, isPending, message } = useCollectorAction();
  const [playbook, setPlaybook] = useState<Playbook>("find-dock-evidence");
  const box = { padding: "var(--s3)", background: "var(--fill)", borderRadius: "var(--radius)" } as const;
  return (
    <Stack gap={3}>
      <div className={k.row}>
        {v.pendingReview > 0 ? (
          <>
            <span style={{ fontWeight: 500 }}>{W.pendingReview(v.pendingReview)}</span>
            <Link href={`/accounts/${v.accountId}/review`}>{W.openReview}</Link>
          </>
        ) : (
          <Small>{W.noPending}</Small>
        )}
      </div>
      {v.unlinkedNames.length > 0 && (
        <div className={k.stack} style={{ ...box, gap: "var(--s2)" }}>
          <b>{W.unlinkedTitle}</b>
          <Small>{W.unlinkedHelp}</Small>
          {v.unlinkedNames.map((n) => (
            <UnlinkedNameRow key={n.mentionIds[0]} accountId={v.accountId} n={n} />
          ))}
        </div>
      )}
      <Small>
        {v.lastResearchedOn ? `Last researched ${v.lastResearchedOn}.` : "Not researched by the assistant yet."}
        {!v.newsOn ? " The news lane is off, so the assistant can only search the tender register and open known pages." : ""}
      </Small>
      {v.canRun && (
        <div className={k.row} style={{ alignItems: "flex-end" }}>
          <label className={k.field} style={{ width: 220, maxWidth: "100%" }}>
            <span className={k.small}>{W.goal}</span>
            <select className={k.control} value={playbook} onChange={(e) => setPlaybook((e.target.value as Playbook) || "find-dock-evidence")}>
              {PLAYBOOKS.map((p) => (
                <option key={p} value={p}>
                  {PLAYBOOK_WORDS[p]}
                </option>
              ))}
            </select>
          </label>
          <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={() => run(() => researchAccountAction({ accountId: v.accountId, playbook }))}>
            {W.run}
          </Button>
        </div>
      )}
      {isPending && <Small>{W.running}</Small>}
      <Message m={message} />
      {v.kundli && (
        <details className={k.disclose}>
          <summary>{`Kundli v${v.kundli.version} · ${v.kundli.createdOn} · ${v.kundli.pages} page${v.kundli.pages === 1 ? "" : "s"} cited`}</summary>
          <div className={k.stack} style={{ gap: "var(--s2)" }}>
            <pre className={k.small} style={{ ...box, margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>
              {v.kundli.markdown}
            </pre>
            <Small>A research document, not a fact. Facts come only from the review screen.</Small>
          </div>
        </details>
      )}
      {v.runs.length > 0 && (
        <ul className={k.plainList}>
          {v.runs.map((r) => (
            <li key={r.id}>
              <RunTrace r={r} />
            </li>
          ))}
        </ul>
      )}
      {v.runs.length > 0 && (
        <Link className={k.small} href="/research?show=runs">
          All runs
        </Link>
      )}
    </Stack>
  );
}

export function RunsView({ runs }: { runs: ResearchRunRow[] }) {
  if (runs.length === 0) return <Small>No research run yet. Start one from an agency page (Research now).</Small>;
  return (
    <ul className={k.plainList}>
      {runs.map((r) => (
        <li key={r.id}>
          <RunTrace r={r} showAgency />
        </li>
      ))}
    </ul>
  );
}
