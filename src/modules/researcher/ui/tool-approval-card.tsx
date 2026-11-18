"use client";

import { useState } from "react";
import { Button, kitStyles as k } from "@/shared/kit";
import s from "./researcher.module.css";
import { APPROVAL_TITLES, isRadarTool, type RadarToolName, type SkillWriteToolName } from "../rules/approval-policy";

/**
 * A radar search or a skill save the Researcher wants to run (owner decision 22). Nothing runs until the person
 * clicks Approve (the AI SDK's tool approval); Decline tells the model it was refused. A skill shows its full text.
 */
type Input = Record<string, unknown> | undefined;

function lines(tool: RadarToolName | SkillWriteToolName, input: Input): string[] {
  const i = input ?? {};
  const str = (v: unknown) => (typeof v === "string" ? v : v === undefined || v === null ? "" : JSON.stringify(v));
  switch (tool) {
    case "radar_news_search":
    case "radar_web_search":
      return [`“${str(i.query)}”${i.country ? ` in ${str(i.country)}` : ""}${i.recent ? " · past year" : ""}`];
    case "radar_tender_search":
      return [`${str(i.country)}${i.words ? ` · “${str(i.words)}”` : ""} · last 12 months`];
    case "radar_open_and_save":
      return [str(i.url)];
    case "run_radar_feed":
      return [`Source ${str(i.feedId)}`];
    case "save_skill":
      return [`${str(i.name)} (${i.origin === "installed" ? `installed from ${str(i.sourceUrl)}` : "written in this conversation"})${i.live === false ? " · draft" : " · live"}`, str(i.description)];
  }
}

export function ToolApprovalCard({
  tool,
  input,
  state,
  approved,
  isNewest,
  waitReason,
  onDecide,
}: {
  tool: RadarToolName | SkillWriteToolName;
  input: unknown;
  /** approval-requested: waiting; approval-responded / output-*: decided. */
  state: string;
  approved: boolean | null;
  isNewest: boolean;
  waitReason: string | null;
  onDecide: (approve: boolean) => void;
}) {
  const [pending, setPending] = useState(false);
  const [showBody, setShowBody] = useState(false);
  const waiting = state === "approval-requested";
  const body = tool === "save_skill" && typeof (input as Input)?.body === "string" ? ((input as Input)?.body as string) : null;
  const status = waiting ? "Needs your approval" : approved === false ? "Declined" : state === "output-error" ? "Did not go through" : state === "output-available" ? "Done" : "Approved";
  return (
    <div className={s.card}>
      <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "wrap" }}>
        <b>{APPROVAL_TITLES[tool]}</b>
        <span className={state === "output-error" ? k.errorText : k.small}>{status}</span>
      </div>
      <div className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
        {lines(tool, input as Input).map((l, i) => (
          <span key={i} style={{ overflowWrap: "anywhere" }}>
            {l}
          </span>
        ))}
        {isRadarTool(tool) ? <span className={k.small}>Saved pages wait for review like any other page.</span> : null}
        {body ? (
          <>
            <Button variant="text" aria-expanded={showBody} onClick={() => setShowBody((v) => !v)}>
              {showBody ? "Hide the instructions" : "Show the instructions"}
            </Button>
            {showBody ? (
              <pre className={k.small} style={{ whiteSpace: "pre-wrap", maxHeight: 320, overflow: "auto", margin: 0 }}>
                {body}
              </pre>
            ) : null}
          </>
        ) : null}
      </div>
      {waiting ? (
        <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
          <Button
            variant={isNewest ? "primary" : "secondary"}
            aria-busy={pending}
            disabled={pending || waitReason !== null}
            onClick={() => {
              setPending(true);
              onDecide(true);
            }}
          >
            Approve
          </Button>
          <Button
            variant="text"
            disabled={pending || waitReason !== null}
            onClick={() => {
              setPending(true);
              onDecide(false);
            }}
          >
            Decline
          </Button>
          {waitReason ? <span className={k.small}>{waitReason}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
