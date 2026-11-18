import type { LeadMissingPart } from "@/modules/leads";

/**
 * Next best action (owner decision 14), pure: a fixed mapping from what the
 * account lacks to ONE existing screen or action. The app recommends; a
 * person clicks. Order (first that applies):
 *  1. write_brief    a qualified lead without a brief
 *  2. qualify        meets every qualification criterion, no open lead
 *  3. bid_decision   an open tender notice with no Bid/No-Bid decision
 *  4. review         AI suggestions pending review
 *  5. reverify       a champion whose job was not verified recently
 *  6. verify_vendor  no Proven DJI dock, but a dock whose vendor is Unknown → the account page (owner, 3 Nov 2026)
 *  7. find_dock      no Proven DJI dock fact → research goal "find dock evidence"
 *  8. find_champion  no champion we can approach → research goal "find who leads"
 *  9. score          not scored yet (no tier)
 *  otherwise none (e.g. Tier 3 with nothing to do: not a lead yet).
 */
export const NEXT_ACTIONS = ["write_brief", "qualify", "bid_decision", "review", "reverify", "verify_vendor", "find_dock", "find_champion", "score"] as const;
export type NextActionKind = (typeof NEXT_ACTIONS)[number];

export type NextActionInput = {
  accountId: string;
  tier: number | null;
  missing: readonly LeadMissingPart[];
  openLeadId: string | null;
  openLeadHasBrief: boolean;
  undecidedTenders: number;
  /** One of those tenders (a notice id): the Next step then opens that tender, not the whole list (owner, 18 Nov 2026). */
  undecidedTenderId?: string | null;
  pendingSuggestions: number;
  staleContactPersonId: string | null;
  /** A live dock fact whose vendor is Unknown. */
  unknownVendorDock?: boolean;
};

export type NextAction = { kind: NextActionKind; href: string } | null;

export function nextBestAction(i: NextActionInput): NextAction {
  const acct = `/accounts/${i.accountId}`;
  if (i.openLeadId && !i.openLeadHasBrief) return { kind: "write_brief", href: `/briefs?create=${i.openLeadId}` };
  if (!i.openLeadId && i.missing.length === 0) return { kind: "qualify", href: "/leads" };
  if (i.undecidedTenders > 0)
    return { kind: "bid_decision", href: i.undecidedTenderId ? `/tenders?record=${i.undecidedTenderId}` : "/tenders" };
  if (i.pendingSuggestions > 0) return { kind: "review", href: `${acct}/review` };
  if (i.staleContactPersonId) return { kind: "reverify", href: `/people/${i.staleContactPersonId}` };
  if (i.missing.includes("confirmed_dji_dock") && i.unknownVendorDock) return { kind: "verify_vendor", href: acct };
  if (i.missing.includes("confirmed_dji_dock")) return { kind: "find_dock", href: acct };
  // S-local-64: a Verified DJI dock that is planned, ended or only proven by pages older than 24 months needs a newer proof.
  if (i.missing.includes("dji_dock_not_live") || i.missing.includes("dji_dock_too_old")) return { kind: "find_dock", href: acct };
  if (i.missing.includes("approachable_champion")) return { kind: "find_champion", href: acct };
  if (i.tier === null) return { kind: "score", href: acct };
  return null;
}
