"use client";

import { useState } from "react";
import { Button, kitStyles as k } from "@/shared/kit";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { PLAYBOOK_WORDS } from "@/modules/extraction";
import { AI_MONITORING_WORDS, BID_WORDS, LEAD_WORDS } from "@/shared/ui/words";

/** A reason code in screen words (the review screen's reject reasons, the Leads disqualify reasons); never the code. */
const reasonWord = (code: string): string =>
  (AI_MONITORING_WORDS.reasons as Record<string, string>)[code] ?? (LEAD_WORDS.disqualify as Record<string, string>)[code] ?? "Other";
import s from "./researcher.module.css";
import { WRITE_TOOL_INPUTS, WRITE_TOOL_TITLES, type WriteToolName, type WriteToolOutput } from "../rules/write-tools";

/**
 * A change the Researcher proposes. Nothing happens until the person clicks
 * Approve; then the same server action a screen button calls runs as them.
 * After the decision the card shows what happened.
 */
const STATUS_WORDS = { not_researched: "Not researched yet", researching: "Being researched", researched: "Researched" } as const;

/** What will change, one line per item, in plain words. */
export function proposalLines(tool: WriteToolName, raw: unknown): string[] {
  const parsed = WRITE_TOOL_INPUTS[tool].safeParse(raw);
  if (!parsed.success) return ["The proposal is incomplete; ask the Researcher to try again."];
  switch (tool) {
    case "add_accounts":
      return WRITE_TOOL_INPUTS.add_accounts.parse(parsed.data).names.map((n) => `${n.name} · ${AGENCY_TYPE_LABELS[n.agencyType]}`);
    case "link_name": {
      const i = WRITE_TOOL_INPUTS.link_name.parse(parsed.data);
      return [`“${i.name}” is ${i.accountName}. Its parked suggestions move to the account.`];
    }
    case "dismiss_names": {
      const i = WRITE_TOOL_INPUTS.dismiss_names.parse(parsed.data);
      return [`“${i.name}”: ${i.reason}. Its suggestions are rejected and the name will not come back.`];
    }
    case "approve_suggestions": {
      const i = WRITE_TOOL_INPUTS.approve_suggestions.parse(parsed.data);
      return [`${i.accountName}:`, ...i.groups.map((g) => `• ${g.summary}`)];
    }
    case "reject_suggestions": {
      const i = WRITE_TOOL_INPUTS.reject_suggestions.parse(parsed.data);
      return [`${i.accountName}: ${i.summary}`, `Reason: ${reasonWord(i.reason)}${i.note ? ` (${i.note})` : ""}`];
    }
    case "start_discovery": {
      const i = WRITE_TOOL_INPUTS.start_discovery.parse(parsed.data);
      return [i.goal, `Countries: ${i.countries.join(", ")}`, "Runs in the background and uses the AI and search budget."];
    }
    case "run_playbook": {
      const i = WRITE_TOOL_INPUTS.run_playbook.parse(parsed.data);
      return [`${i.accountName}: ${PLAYBOOK_WORDS[i.playbook]}`, "Runs in the background; suggestions land in the account's review."];
    }
    case "qualify_lead": {
      const i = WRITE_TOOL_INPUTS.qualify_lead.parse(parsed.data);
      return [`${i.accountName}, champion ${i.championName}${i.note ? ` · ${i.note}` : ""}`];
    }
    case "disqualify_lead": {
      const i = WRITE_TOOL_INPUTS.disqualify_lead.parse(parsed.data);
      return [`${i.accountName}: ${reasonWord(i.reason)}${i.note ? ` (${i.note})` : ""}`];
    }
    case "create_brief":
      return [`Champion Brief for ${WRITE_TOOL_INPUTS.create_brief.parse(parsed.data).accountName}, pre-filled from accepted facts.`];
    case "set_research_status": {
      const i = WRITE_TOOL_INPUTS.set_research_status.parse(parsed.data);
      return [`${i.accountName} → ${STATUS_WORDS[i.status]}`];
    }
    case "decide_bid": {
      const i = WRITE_TOOL_INPUTS.decide_bid.parse(parsed.data);
      return [
        `${i.tenderTitle} (${i.buyer})`,
        `${BID_WORDS.stages[i.decision]}${i.reason ? ` · ${BID_WORDS.reasons[i.reason]}` : ""}${i.note ? ` · ${i.note}` : ""}`,
      ];
    }
  }
}

export function ApprovalCard({
  tool,
  input,
  output,
  waitReason,
  isNewest,
  onDecide,
}: {
  tool: WriteToolName;
  input: unknown;
  output: WriteToolOutput | null;
  /** Why the buttons wait (the answer is still streaming); null when the person can decide now. */
  waitReason: string | null;
  /** Only the newest waiting card carries the lime primary (one primary per area). */
  isNewest: boolean;
  onDecide: (approve: boolean) => Promise<void>;
}) {
  const [pending, setPending] = useState<"approve" | "deny" | null>(null);
  const lines = proposalLines(tool, input);
  const valid = WRITE_TOOL_INPUTS[tool].safeParse(input).success;
  const decide = async (approve: boolean) => {
    setPending(approve ? "approve" : "deny");
    try {
      await onDecide(approve);
    } finally {
      setPending(null);
    }
  };
  const state = output === null ? "Needs your approval" : !output.approved ? "Declined" : output.ok ? "Done" : "Did not go through";
  return (
    <div className={s.card}>
      <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "wrap" }}>
        <b>{WRITE_TOOL_TITLES[tool]}</b>
        <span className={output !== null && output.approved && !output.ok ? k.errorText : k.small}>{state}</span>
      </div>
      <div className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
        {lines.slice(0, 30).map((l, i) => (
          <span key={i}>{l}</span>
        ))}
        {lines.length > 30 ? <span className={k.small}>{`+${lines.length - 30} more`}</span> : null}
      </div>
      {output === null ? (
        <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
          <Button
            variant={isNewest ? "primary" : "secondary"}
            aria-busy={pending === "approve"}
            disabled={!valid || waitReason !== null || pending !== null}
            onClick={() => void decide(true)}
          >
            {pending === "approve" ? "Approving…" : "Approve"}
          </Button>
          <Button variant="text" aria-busy={pending === "deny"} disabled={waitReason !== null || pending !== null} onClick={() => void decide(false)}>
            Decline
          </Button>
          {waitReason ? <span className={k.small}>{waitReason}</span> : null}
          {!valid ? <span className={k.errorText}>This proposal is incomplete; Decline it and ask again.</span> : null}
        </div>
      ) : (
        <span className={k.small} style={{ whiteSpace: "pre-wrap" }}>
          {output.message}
        </span>
      )}
    </div>
  );
}
