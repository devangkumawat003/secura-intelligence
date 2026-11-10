import { z } from "zod";
import { AGENCY_TYPES, REJECT_REASONS, RESEARCH_STATUSES } from "@/modules/accounts";
import { PLAYBOOKS } from "@/modules/extraction";
import { BID_REASONS } from "@/modules/bids";
import { DISQUALIFY_REASONS } from "@/modules/leads";

/**
 * The Researcher's write tools (owner, 1 Nov 2026: "search, open, save and read
 * pages; everything else asks"). The model may only PROPOSE these: the server
 * never runs them. The chat shows an approval card; the person's click calls the
 * same server action a screen button calls (one write path, FR-AIC-3), and the
 * result goes back to the model as the tool's output. Client-safe.
 */
const uuid = z.uuid();
const reasonText = z.string().trim().min(3).max(300);

export const WRITE_TOOL_INPUTS = {
  add_accounts: z.object({
    names: z
      .array(
        z.object({
          mentionIds: z.array(uuid).min(1).max(200).describe("The pending name's mention ids, from get_inbox"),
          name: z.string().trim().min(1).max(300).describe("The name as shown, for the person"),
          agencyType: z.enum(AGENCY_TYPES).describe("A public-safety type; names without one are not added"),
        }),
      )
      .min(1)
      .max(50),
  }),
  link_name: z.object({
    mentionId: uuid.describe("A pending name's mention id"),
    name: z.string().trim().min(1).max(300),
    accountId: uuid.describe("The account it is"),
    accountName: z.string().trim().min(1).max(300),
  }),
  dismiss_names: z.object({
    mentionIds: z.array(uuid).min(1).max(200),
    name: z.string().trim().min(1).max(300),
    reason: reasonText,
  }),
  approve_suggestions: z.object({
    accountId: uuid,
    accountName: z.string().trim().min(1).max(300),
    groups: z
      .array(z.object({ answerIds: z.array(uuid).min(1).max(50), summary: z.string().trim().min(1).max(300).describe("What will become a fact, in a few words") }))
      .min(1)
      .max(30),
  }),
  reject_suggestions: z.object({
    accountId: uuid,
    accountName: z.string().trim().min(1).max(300),
    answerIds: z.array(uuid).min(1).max(50),
    summary: z.string().trim().min(1).max(300),
    reason: z.enum(REJECT_REASONS),
    note: z.string().trim().max(500).optional(),
  }),
  start_discovery: z.object({
    goal: z.string().trim().min(3).max(300),
    countries: z.array(z.string().regex(/^[A-Z]{2}$/)).min(1).max(40).describe("ISO country codes, from plan_region"),
  }),
  run_playbook: z.object({
    accountId: uuid,
    accountName: z.string().trim().min(1).max(300),
    playbook: z.enum(PLAYBOOKS).describe("kundli writes the dossier"),
  }),
  qualify_lead: z.object({
    accountId: uuid,
    accountName: z.string().trim().min(1).max(300),
    championId: uuid,
    championName: z.string().trim().min(1).max(300),
    dockClaimId: uuid,
    note: z.string().trim().max(500).optional(),
  }),
  disqualify_lead: z.object({
    leadId: uuid,
    accountName: z.string().trim().min(1).max(300),
    reason: z.enum(DISQUALIFY_REASONS),
    note: z.string().trim().max(500).optional(),
  }),
  create_brief: z.object({ leadId: uuid, accountName: z.string().trim().min(1).max(300) }),
  set_research_status: z.object({ accountId: uuid, accountName: z.string().trim().min(1).max(300), status: z.enum(RESEARCH_STATUSES) }),
  decide_bid: z
    .object({
      tenderId: uuid.describe("The tender id, from get_tenders"),
      tenderTitle: z.string().trim().min(1).max(300),
      buyer: z.string().trim().min(1).max(300),
      decision: z.enum(["bid", "no_bid"]),
      reason: z.enum(BID_REASONS).optional().describe("Required for no_bid"),
      note: z.string().trim().max(500).optional(),
    })
    .refine((v) => v.decision === "bid" || v.reason, { message: "A no-bid needs a reason" }),
} as const;

export type WriteToolName = keyof typeof WRITE_TOOL_INPUTS;
export const WRITE_TOOLS = Object.keys(WRITE_TOOL_INPUTS) as WriteToolName[];
export const isWriteTool = (name: string): name is WriteToolName => name in WRITE_TOOL_INPUTS;
export type WriteToolInput<T extends WriteToolName> = z.infer<(typeof WRITE_TOOL_INPUTS)[T]>;

/** What the model is told each write tool does (it proposes; the person approves). */
export const WRITE_TOOL_DESCRIPTIONS: Record<WriteToolName, string> = {
  add_accounts: "Propose adding pending names (Match review) as new accounts. Only names with a public-safety type. The person approves.",
  link_name: "Propose that a pending name is an existing account. Its parked suggestions follow. The person approves.",
  dismiss_names: "Propose marking a pending name not relevant (its suggestions are rejected, it never comes back). The person approves.",
  approve_suggestions: "Propose accepting AI suggestions of an account as facts, one group per fact. The person approves.",
  reject_suggestions: "Propose rejecting AI suggestions with a reason. The person approves.",
  start_discovery: "Propose a discovery run over countries (searches, opens and reads pages in the background; costs budget). Approver or admin. The person approves.",
  run_playbook: "Propose a research run for one account with a playbook; kundli also writes the dossier. Runs in the background. Approver or admin. The person approves.",
  qualify_lead: "Propose qualifying an account as a lead (a proven DJI dock fact + an approachable champion, Tier 1 or 2). The person approves.",
  disqualify_lead: "Propose disqualifying a lead with a reason. The person approves.",
  create_brief: "Propose writing the Champion Brief for a qualified lead. The person approves.",
  set_research_status: "Propose marking an account not researched / being researched / researched. The person approves.",
  decide_bid: "Propose the Bid/No-Bid decision on an open tender notice (No bid needs a reason). The bid is tracked on the Tenders page › Bids; nothing goes to a CRM. The person approves.",
};

/** Card titles (plain words). */
export const WRITE_TOOL_TITLES: Record<WriteToolName, string> = {
  add_accounts: "Add accounts",
  link_name: "Match a name to an account",
  dismiss_names: "Mark a name not relevant",
  approve_suggestions: "Approve AI suggestions",
  reject_suggestions: "Reject AI suggestions",
  start_discovery: "Start a discovery run",
  run_playbook: "Run research on an account",
  qualify_lead: "Qualify a lead",
  disqualify_lead: "Disqualify a lead",
  create_brief: "Write the Champion Brief",
  set_research_status: "Set research status",
  decide_bid: "Bid/No-Bid decision",
};

/** The output a write tool returns to the model after the person decides. */
export type WriteToolOutput =
  | { approved: true; ok: boolean; message: string; run?: BackgroundRun }
  | { approved: false; message: string };

/** A run an approval started in the background: the chat follows it with a run card. */
export type BackgroundRun = { kind: "discovery" | "research"; accountId: string | null; since: string; label: string };
