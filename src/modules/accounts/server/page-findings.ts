import "server-only";
import { cache } from "react";
import { z } from "zod";
import { type SignalPriorityRule } from "@/modules/recommendations";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { groupAnswerIds, groupAnswers, type AnswerGroup, type ReviewAnswer, type ReviewQuestion } from "../rules/answers";
import type { ClusterStatus } from "../rules/fact-clusters";
import { getAccountFactGroups } from "./fact-groups";
import { ANSWER_COLUMNS, answerRowSchema, personNamesOf, summaryOf, toAnswer } from "./review";

/**
 * What the AI proposed from one saved page, per account, one row per fact (plan Part G, owner 18 Nov 2026: "when I
 * open a saved page it is unclear what it found"). Reads `research_answer` by page (any status) and groups the rows
 * per account the way the review screen does (`groupAnswers`). A pending fact also says how it compares with the
 * account (new / changes / contradicts / known), from the account's fact groups (`getAccountFactGroups`). Read-only.
 */

export type PageFactStatus = "proposed" | "accepted" | "edited" | "rejected" | "undone" | "auto";

export type PageFactRow = {
  key: string;
  question: ReviewQuestion;
  line: string;
  status: PageFactStatus;
  /** Pending facts only: against the account's accepted facts. */
  relation: ClusterStatus | null;
  priority: SignalPriorityRule | null;
  /** Pending facts only: how many pages state the same fact on this account (this one included). */
  pageCount: number;
  /** The first row: `?answer=` opens the page at its words. */
  answerId: string;
  claimId: string | null;
};

export type PageFindings = {
  total: number;
  accounts: Array<{ id: string; name: string; facts: PageFactRow[] }>;
  unlinked: Array<{ name: string; count: number }>;
};

const rowSchema = answerRowSchema.extend({
  account_id: z.uuid().nullable(),
  status: z.enum(["proposed", "accepted", "edited", "rejected", "undone"]),
  claim_id: z.uuid().nullable(),
  accept_batch_id: z.uuid().nullable(),
  account: z.object({ id: z.uuid(), canonical_name: z.string() }).nullable(),
  mention: z.object({ raw_text: z.string() }).nullable(),
});
type Row = z.infer<typeof rowSchema>;

/** At most this many accounts get the comparison with their facts (each is one fact-group read). */
const MAX_COMPARED = 6;
const RELATION_ORDER: Record<ClusterStatus, number> = { new: 0, changes: 1, contradicts: 2, known: 3 };
const STATUS_ORDER: Record<PageFactStatus, number> = { proposed: 0, auto: 1, accepted: 2, edited: 3, rejected: 4, undone: 5 };

function statusOf(ids: string[], byId: Map<string, Row>): { status: PageFactStatus; claimId: string | null } {
  const rows = ids.flatMap((id) => byId.get(id) ?? []);
  if (rows.some((r) => r.status === "proposed")) return { status: "proposed", claimId: null };
  const first = rows[0];
  if (!first) return { status: "proposed", claimId: null };
  const claimId = rows.find((r) => r.claim_id)?.claim_id ?? null;
  if ((first.status === "accepted" || first.status === "edited") && first.accept_batch_id) return { status: "auto", claimId };
  return { status: first.status, claimId };
}

export const getPageFindings = cache(async (itemId: string): Promise<PageFindings> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("research_answer")
    .select(`${ANSWER_COLUMNS}, status, claim_id, accept_batch_id, account:account(id, canonical_name), mention:mention(raw_text)`)
    .eq("source_item_id", itemId)
    .neq("field", "contact_status")
    .order("created_at")
    .limit(500);
  if (error) throw new Error(`Could not load the AI suggestions of this page: ${error.message}`);
  // Rows outside the five questions (older readers) are left out rather than failing the page.
  const rows = (data ?? []).flatMap((r) => {
    const p = rowSchema.safeParse(r);
    return p.success ? [p.data] : [];
  });
  const byId = new Map(rows.map((r) => [r.id, r]));

  const unlinked = new Map<string, number>();
  const perAccount = new Map<string, { name: string; answers: ReviewAnswer[] }>();
  for (const r of rows) {
    if (!r.account_id || !r.account) {
      const name = r.mention?.raw_text ?? "";
      unlinked.set(name, (unlinked.get(name) ?? 0) + 1);
      continue;
    }
    const entry = perAccount.get(r.account_id) ?? { name: r.account.canonical_name, answers: [] };
    entry.answers.push(toAnswer(r));
    perAccount.set(r.account_id, entry);
  }

  const personIds = [...new Set(rows.flatMap((r) => (r.person_id ? [r.person_id] : [])))];
  const personNames = await personNamesOf(supabase, personIds);
  const accountIds = [...perAccount.keys()];
  const compared = await Promise.all(
    accountIds.map((id, i) => (i < MAX_COMPARED && rows.some((r) => r.account_id === id && r.status === "proposed") ? getAccountFactGroups(id) : Promise.resolve(null))),
  );

  const accounts = accountIds.map((id, i) => {
    const entry = perAccount.get(id)!; // safe: keys of the map
    const clusters = compared[i]?.groups ?? [];
    const facts = groupAnswers(entry.answers).map((g: AnswerGroup): PageFactRow => {
      const ids = groupAnswerIds(g);
      const { status, claimId } = statusOf(ids, byId);
      const cluster = status === "proposed" ? clusters.find((c) => c.answerIds.some((a) => ids.includes(a))) : undefined;
      return {
        key: g.key,
        question: g.question,
        line: summaryOf(g, g.personId ? (personNames.get(g.personId) ?? null) : null),
        status,
        relation: cluster?.status ?? null,
        priority: cluster?.priority ?? null,
        pageCount: cluster?.pageCount ?? 1,
        answerId: ids[0] ?? "",
        claimId,
      };
    });
    facts.sort(
      (a, b) =>
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
        Number(b.priority !== null) - Number(a.priority !== null) ||
        (a.relation === null ? 9 : RELATION_ORDER[a.relation]) - (b.relation === null ? 9 : RELATION_ORDER[b.relation]),
    );
    return { id, name: entry.name, facts };
  });

  return {
    total: rows.length,
    accounts,
    unlinked: [...unlinked.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count),
  };
});
