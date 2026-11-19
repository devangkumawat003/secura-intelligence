import { describe, expect, it } from "vitest";
import { loose, runDbTests, serviceClient } from "./helpers";

/**
 * Remediation plan Phase 6 (P5, S-local-84): every table that points at an account, a person or a fact is handled by
 * the merge function of that record, and every table that carries an Auto-accept batch is handled by Undo.
 *
 * `merge_coverage()` lists every foreign key to account / person / claim (pg_constraint) and every table with an
 * `accept_batch_id` column, with whether the function that must handle it names the table (and column). A new table
 * fails this test until its merge (or Undo) handles it, or it is added below WITH A REASON.
 *
 * Before S-local-84 the misses were: lead, kundli_doc, feed, feed_hit, auto_accept_batch, campaign, campaign_contact,
 * event_meeting, framework, search_chunk, account_change, account_watch, ai_run, partner, account_brief (accounts);
 * campaign_contact, event_meeting, contact_summary (people); research_answer, account_relationship, brief, champion,
 * community_membership, employment, event_appearance, lead (facts).
 */
type Row = { kind: "merge" | "undo"; tbl: string; col: string; ref: string; handler: string; handled: boolean };

/** Rows that are deliberately not re-pointed. Key: kind:table.column→ref. Each needs its reason. */
const EXEMPT: Record<string, string> = {
  "merge:account_derived_snapshot.account_id→account": "the last state change detection saw for THAT record; the winner keeps its own, the loser's stays with it",
  "merge:claim_evidence_archive.claim_id→claim": "history (S-local-74): an archived proof row stays on the fact it was archived from",
  "undo:claim_evidence_archive.accept_batch_id→auto_accept_batch": "history copy of a proof row; Undo acts on the live claim_evidence row",
};

const key = (r: Row) => `${r.kind}:${r.tbl}.${r.col}→${r.ref}`;

describe.skipIf(!runDbTests)("merge and Undo cover every table (S-local-84)", () => {
  it("lists the foreign keys and the batch tables", async () => {
    const { data, error } = await loose(serviceClient()).rpc("merge_coverage");
    expect(error).toBeNull();
    const rows = (data ?? []) as Row[];
    // Sanity: the list is read from the catalogue, not empty.
    expect(rows.filter((r) => r.kind === "merge" && r.ref === "account").length).toBeGreaterThan(30);
    expect(rows.filter((r) => r.kind === "undo").map((r) => r.tbl)).toEqual(expect.arrayContaining(["research_answer", "lead", "employment", "person_email"]));
  });

  it("every row is handled or exempt with a reason", async () => {
    const { data, error } = await loose(serviceClient()).rpc("merge_coverage");
    expect(error).toBeNull();
    const rows = (data ?? []) as Row[];
    const missing = rows.filter((r) => !r.handled && !EXEMPT[key(r)]).map((r) => `${key(r)} (add it to ${r.handler})`);
    expect(missing).toEqual([]);
  });

  it("no exemption is stale (it still exists and is still unhandled)", async () => {
    const { data } = await loose(serviceClient()).rpc("merge_coverage");
    const rows = (data ?? []) as Row[];
    const live = new Map(rows.map((r) => [key(r), r.handled]));
    const stale = Object.keys(EXEMPT).filter((k) => live.get(k) !== false);
    expect(stale).toEqual([]);
  });

  it("is refused to signed-in users and anon", async () => {
    const { anonClient } = await import("./helpers");
    const { error } = await loose(anonClient()).rpc("merge_coverage");
    expect(error).not.toBeNull();
  });
});
