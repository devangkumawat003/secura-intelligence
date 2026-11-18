"use server";

import { after } from "next/server";
import { z } from "zod";
import { acceptAnswerGroupAction, rejectAnswerGroupAction, setResearchStatusAction } from "@/modules/accounts/server";
import { advanceBidAction, createBidAction } from "@/modules/bids";
import { createBriefAction } from "@/modules/briefs/server";
import { planCountries } from "@/modules/collectors";
import { discoverCountries, researchAccount } from "@/modules/collectors/server";
import { createAccountsFromPendingNamesAction, dismissPendingNameAction, linkMentionAction } from "@/modules/evidence/server";
import { disqualifyLeadAction, qualifyLeadAction } from "@/modules/leads/server";
import { requireUser } from "@/shared/auth/session";
import { WRITE_TOOL_INPUTS, isWriteTool, type WriteToolOutput } from "../rules/write-tools";

/**
 * The person clicked Approve on a Researcher card: run the change with the same
 * server action a screen button runs (one write path), as this person, and
 * return what happened for the model. The model never reaches this on its own.
 */
const inputSchema = z.object({ tool: z.string().min(1).max(60), input: z.unknown() });

const manager = (role: string | null) => role === "approver" || role === "admin";

export async function approveToolCallAction(raw: z.input<typeof inputSchema>): Promise<WriteToolOutput> {
  const user = await requireUser();
  const parsed = inputSchema.safeParse(raw);
  if (!parsed.success || !isWriteTool(parsed.data.tool)) return { approved: true, ok: false, message: "Unknown change." };
  const name = parsed.data.tool;
  const checked = WRITE_TOOL_INPUTS[name].safeParse(parsed.data.input);
  if (!checked.success) return { approved: true, ok: false, message: `The proposal was incomplete: ${checked.error.issues[0]?.message ?? "invalid"}.` };
  const done = (r: { ok: boolean; message?: string }, fallback: string): WriteToolOutput => ({ approved: true, ok: r.ok, message: r.message ?? fallback });

  try {
    switch (name) {
      case "add_accounts": {
        const i = WRITE_TOOL_INPUTS.add_accounts.parse(checked.data);
        return done(await createAccountsFromPendingNamesAction({ rows: i.names.map((n) => ({ mentionIds: n.mentionIds, agencyType: n.agencyType })) }), "Added.");
      }
      case "link_name": {
        const i = WRITE_TOOL_INPUTS.link_name.parse(checked.data);
        return done(await linkMentionAction({ mentionId: i.mentionId, targetId: i.accountId, addAlias: true }), `Matched ${i.name} to ${i.accountName}.`);
      }
      case "dismiss_names": {
        const i = WRITE_TOOL_INPUTS.dismiss_names.parse(checked.data);
        return done(await dismissPendingNameAction({ mentionIds: i.mentionIds, reason: i.reason }), "Dismissed.");
      }
      case "approve_suggestions": {
        const i = WRITE_TOOL_INPUTS.approve_suggestions.parse(checked.data);
        const lines: string[] = [];
        let good = 0;
        for (const g of i.groups) {
          const r = await acceptAnswerGroupAction({ accountId: i.accountId, answerIds: g.answerIds, edits: {} });
          if (r.ok) good++;
          lines.push(`${r.ok ? "Accepted" : "Not accepted"}: ${g.summary}${r.ok ? "" : ` (${r.message})`}`);
        }
        // ok only when every group became a fact: a partial result says so, never "done".
        const total = i.groups.length;
        const head = good === total ? `${good} of ${total} became facts.` : `${good} of ${total} became facts. ${total - good} not done.`;
        return { approved: true, ok: good === total, message: `${head}\n${lines.join("\n")}` };
      }
      case "reject_suggestions": {
        const i = WRITE_TOOL_INPUTS.reject_suggestions.parse(checked.data);
        return done(await rejectAnswerGroupAction({ accountId: i.accountId, answerIds: i.answerIds, reason: i.reason, note: i.note }), "Rejected.");
      }
      case "set_research_status": {
        const i = WRITE_TOOL_INPUTS.set_research_status.parse(checked.data);
        return done(await setResearchStatusAction({ accountId: i.accountId, status: i.status }), "Status set.");
      }
      case "qualify_lead": {
        const i = WRITE_TOOL_INPUTS.qualify_lead.parse(checked.data);
        return done(await qualifyLeadAction({ accountId: i.accountId, championId: i.championId, dockClaimId: i.dockClaimId, note: i.note }), "Qualified.");
      }
      case "disqualify_lead": {
        const i = WRITE_TOOL_INPUTS.disqualify_lead.parse(checked.data);
        return done(await disqualifyLeadAction({ leadId: i.leadId, reason: i.reason, note: i.note }), "Disqualified.");
      }
      case "decide_bid": {
        const i = WRITE_TOOL_INPUTS.decide_bid.parse(checked.data);
        const created = await createBidAction({ tenderId: i.tenderId });
        if (!created.ok || !created.id) return done(created, "Could not start the Bid/No-Bid decision.");
        return done(await advanceBidAction({ bidId: created.id, stage: i.decision, reason: i.reason, note: i.note }), i.decision === "bid" ? "Stage: Bid." : "Stage: No bid.");
      }
      case "create_brief": {
        const i = WRITE_TOOL_INPUTS.create_brief.parse(checked.data);
        return done(await createBriefAction({ leadId: i.leadId }), "Brief created.");
      }
      case "start_discovery": {
        if (!manager(user.tokenRole)) return { approved: true, ok: false, message: "Only an approver or admin can start a discovery run." };
        const i = WRITE_TOOL_INPUTS.start_discovery.parse(checked.data);
        const countries = planCountries(i.countries);
        if (countries.length === 0) return { approved: true, ok: false, message: "None of those countries is known." };
        after(async () => {
          try {
            await discoverCountries({ goal: i.goal, countries, trigger: "ui" });
          } catch (err) {
            console.error("discovery from the Researcher failed", err);
          }
        });
        return {
          approved: true,
          ok: true,
          message: `Started in the background for ${countries.map((c) => c.name).join(", ")}. Use get_run (no id) to follow it; names land in Match review as pages are read.`,
          run: { kind: "discovery", accountId: null, since: new Date(Date.now() - 5000).toISOString(), label: `Discovery: ${countries.map((c) => c.name).join(", ")}` },
        };
      }
      case "run_playbook": {
        if (!manager(user.tokenRole)) return { approved: true, ok: false, message: "Only an approver or admin can start a research run." };
        const i = WRITE_TOOL_INPUTS.run_playbook.parse(checked.data);
        after(async () => {
          try {
            await researchAccount({ accountId: i.accountId, playbook: i.playbook, trigger: "ui" });
          } catch (err) {
            console.error("research from the Researcher failed", err);
          }
        });
        return {
          approved: true,
          ok: true,
          message: `Started "${i.playbook}" for ${i.accountName} in the background. Use get_run (no id) to follow it; suggestions land in the account's review.`,
          run: { kind: "research", accountId: i.accountId, since: new Date(Date.now() - 5000).toISOString(), label: `Research: ${i.accountName}` },
        };
      }
    }
  } catch (err) {
    console.error("approveToolCallAction failed", err);
    return { approved: true, ok: false, message: "The change failed. Try again from the screen." };
  }
}
