import type { Confidence } from "@/modules/claims";
import type { ChampionStatus } from "./vocab";

/**
 * Rule 9.8 (champion promotion), FR-CHAMP-3/8, G.2 `champion` row, G.4:
 * 1. Candidate: at least one Confirmed proof-of-involvement claim. Only
 *    `create_champion()` creates it; nothing transitions into Candidate.
 * 2. Engaged: a genuine reply or a held meeting, set automatically (webhook
 *    or activity job), from Candidate.
 * 3. Champion: judged by the BD owner, approver or admin only (4.1), from
 *    Candidate or Engaged.
 * 4. Lost: said no (approver/admin) or employment closed (system, FR-CHAMP-8),
 *    from any status but Lost.
 * Lost is terminal: when a person moves, a new champion record is created
 * (journey 6.4). AI never changes a champion status.
 * Mirrored in SQL by create_champion() and the status RPCs (parity-tested).
 */

export type ProposalOutcome<Code extends string> =
  | { ok: true }
  | { ok: false; code: Code; message: string };

export function canCreateCandidate(input: {
  proofClaimConfidence: Confidence | null;
}): ProposalOutcome<"proof_not_confirmed"> {
  if (input.proofClaimConfidence === "confirmed") return { ok: true };
  return {
    ok: false,
    code: "proof_not_confirmed",
    message:
      "A Candidate needs a Confirmed proof-of-involvement claim. A job title alone is not enough (FR-CHAMP-3).",
  };
}

export const CHAMPION_ACTORS = ["member", "approver", "admin", "webhook", "system"] as const;
export type ChampionActor = (typeof CHAMPION_ACTORS)[number];

export type TransitionResult = { allowed: boolean; reason?: string };

const isApproverOrAdmin = (actor: ChampionActor) => actor === "approver" || actor === "admin";

export function canTransition(input: {
  from: ChampionStatus;
  to: ChampionStatus;
  actor: ChampionActor;
}): TransitionResult {
  const { from, to, actor } = input;

  if (from === to) return { allowed: false, reason: "no_change" };
  if (from === "lost") {
    return { allowed: false, reason: "Lost is final. A move creates a new champion record (journey 6.4)." };
  }

  switch (to) {
    case "candidate":
      return { allowed: false, reason: "Candidate is only created by create_champion(), never moved into." };
    case "engaged":
      if (actor !== "webhook" && actor !== "system") {
        return { allowed: false, reason: "Engaged is set only from activity: a genuine reply or a held meeting." };
      }
      if (from !== "candidate") return { allowed: false, reason: "Engaged follows Candidate only." };
      return { allowed: true };
    case "champion":
      if (!isApproverOrAdmin(actor)) {
        return { allowed: false, reason: "Only a approver or admin promotes to Champion; a member may suggest it." };
      }
      return { allowed: true };
    case "lost":
      if (!isApproverOrAdmin(actor) && actor !== "system") {
        return {
          allowed: false,
          reason: "Lost is set by a approver or admin (said no) or by the system when employment closes.",
        };
      }
      return { allowed: true };
  }
}
