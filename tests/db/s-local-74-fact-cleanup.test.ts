import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addEvidence,
  addItem,
  anonClient,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  newClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db,
} from "./helpers";

/**
 * S-local-74: the Phase 3 clean-up RPCs. Dry run by default and writes nothing; the write needs a signed-in
 * approver/admin and a reason; a person's decision (hand-set label, locked field, proof added by hand) holds the
 * fact; a split moves whole pages to a new fact and recomputes both labels; a form-label proof goes to the archive
 * (never a hard delete) and a fact left with no proof is set aside; a merge needs the same claim key and stage; a
 * date needs words in one of the fact's proofs; the dock maker changes without locking the field; the label
 * recompute dry run agrees with recompute_confidence.
 */
describe.skipIf(!runDbTests)("S-local-74 fact clean-up", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    // The archive points at the test's facts: remove its rows first (test data only).
    const claims = [...created.claims];
    for (let i = 0; i < claims.length; i += 100) {
      await loose(svc).from("claim_evidence_archive").delete().in("claim_id", claims.slice(i, i + 100));
    }
    await cleanupRun();
  }, 180_000);

  async function stageFact(pages: Array<{ tier: "primary" | "strong" | "weak"; quote?: string; publishDate?: string }>) {
    const account = await newAccount(member);
    const fact = await newClaim(member, { p_claim_type: "stage", p_subject_account_id: account, p_stage: "deployed", p_value: {} });
    const evidence: string[] = [];
    const items: string[] = [];
    for (const p of pages) {
      const item = await addItem(member, `s74/${token()}`, p.tier, undefined, p.publishDate);
      items.push(item.item_id);
      evidence.push(await addEvidence(member, fact, item.item_id, "supports", p.quote ?? `The police deployed drones ${token()}.`));
    }
    return { account, fact, evidence, items };
  }

  const readClaim = async (_db: Db, id: string) =>
    expectData(
      await svc.from("claim").select("id, claim_type, stage, status, confidence, event_date, locked_fields, value").eq("id", id).single(),
      "read claim",
    );

  const evidenceOf = async (claimId: string) =>
    expectData(await svc.from("claim_evidence").select("id, source_item_id").eq("claim_id", claimId), "evidence").map((e) => e.id);

  it("anon cannot call any of them", async () => {
    const anon = loose(anonClient());
    for (const [fn, args] of [
      ["cleanup_split_claim", { p_claim_id: crypto.randomUUID(), p_evidence_ids: [crypto.randomUUID()] }],
      ["cleanup_merge_claims", { p_loser: crypto.randomUUID(), p_winner: crypto.randomUUID() }],
      ["cleanup_archive_evidence", { p_evidence_id: crypto.randomUUID(), p_rule: "boilerplate_quote" }],
      ["cleanup_recompute_labels", {}],
    ] as const) {
      expect((await anon.rpc(fn, args)).error, fn).not.toBeNull();
    }
  });

  it("split: the dry run writes nothing; the write needs an approver and a reason; whole pages move; labels recompute", async () => {
    const { fact, evidence } = await stageFact([{ tier: "primary" }, { tier: "strong" }]);
    const moved = [evidence[1] ?? ""];
    const dry = expectData(await loose(member).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: moved }), "dry");
    expect(dry).toMatchObject({ dry: true, proofs: 1, pages: 1 });
    expect(await evidenceOf(fact)).toHaveLength(2);

    const asMember = await loose(member).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: moved, p_reason: "test", p_dry: false });
    expect(asMember.error?.code).toBe("42501");
    const noReason = await loose(approver).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: moved, p_dry: false });
    expect(noReason.error?.code).toBe("22023");
    const all = await loose(approver).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: evidence, p_reason: "test", p_dry: false });
    expect(all.error?.message).toMatch(/leave proof/);

    const res = expectData(
      await loose(approver).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: moved, p_reason: "S-local-74 test", p_dry: false }),
      "split",
    ) as { new_claim: string };
    created.claims.add(res.new_claim);
    expect(await evidenceOf(fact)).toEqual([evidence[0]]);
    expect(await evidenceOf(res.new_claim)).toHaveLength(1);
    expect((await readClaim(member, fact)).confidence).toBe("verified");
    const fresh = await readClaim(member, res.new_claim);
    expect(fresh.confidence).toBe("likely");
    expect(fresh.claim_type).toBe("stage");
    expect(fresh.stage).toBe("deployed");
    const audit = expectData(await svc.from("audit_log").select("field, reason").eq("entity_id", fact).eq("field", "split_to"), "audit");
    expect(audit.map((a) => a.reason)).toContain("S-local-74 test");
  });

  it("a person's decision holds the fact", async () => {
    const { fact, evidence } = await stageFact([{ tier: "strong" }, { tier: "strong" }]);
    expect((await approver.rpc("set_confidence_override", { p_claim_id: fact, p_override: "verified", p_reason: "checked by phone" })).error).toBeNull();
    const r = await loose(member).rpc("cleanup_split_claim", { p_claim_id: fact, p_evidence_ids: [evidence[1]] });
    expect(r.error?.hint).toBe("held");
  });

  it("form-label proof: archived whole, label recomputed, a fact left with no proof is set aside", async () => {
    const { fact } = await stageFact([]);
    const item = await addItem(member, `s74/${token()}`, "primary");
    const ev = expectData(
      await member.rpc("add_evidence", { p_claim_id: fact, p_source_item_id: item.item_id, p_quote: "Address for submission: Politiet, Oslo", p_stance: "supports", p_captured_via: "ai_extract" }),
      "AI proof",
    );
    expect(expectData(await loose(member).rpc("cleanup_archive_evidence", { p_evidence_id: ev, p_rule: "boilerplate_quote" }), "dry")).toMatchObject({ dry: true, supports_left: 0 });
    expect((await loose(member).rpc("cleanup_archive_evidence", { p_evidence_id: ev, p_rule: "not_a_rule" })).error?.code).toBe("22023");
    expect((await loose(approver).rpc("cleanup_archive_claim", { p_claim_id: fact, p_reason: "x", p_dry: false })).error?.message).toMatch(/still has proof/);

    expectData(await loose(approver).rpc("cleanup_archive_evidence", { p_evidence_id: ev, p_rule: "boilerplate_quote", p_reason: "S-local-74 test", p_dry: false }), "archive");
    expect(await evidenceOf(fact)).toHaveLength(0);
    const kept = expectData(await loose(svc).from("claim_evidence_archive").select("id, quote, archive_rule").eq("id", ev), "archive row") as Array<{ quote: string }>;
    expect(kept[0]?.quote).toBe("Address for submission: Politiet, Oslo");
    expect((await readClaim(member, fact)).confidence).toBe("single_weak_source");

    expectData(await loose(approver).rpc("cleanup_archive_claim", { p_claim_id: fact, p_reason: "S-local-74 test", p_dry: false }), "archive claim");
    expect((await readClaim(member, fact)).status).toBe("archived");
  });

  it("a proof a person added by hand is never archived", async () => {
    const { fact } = await stageFact([]);
    const item = await addItem(member, `s74/${token()}`, "strong");
    expectData(
      await member.rpc("add_evidence", { p_claim_id: fact, p_source_item_id: item.item_id, p_quote: "Address for submission: X", p_stance: "supports", p_captured_via: "manual" }),
      "manual proof",
    );
    const [ev] = await evidenceOf(fact);
    expect((await loose(member).rpc("cleanup_archive_evidence", { p_evidence_id: ev, p_rule: "boilerplate_quote" })).error?.hint).toBe("held");
  });

  it("merge: only the same fact stated in the same month", async () => {
    const a = await stageFact([{ tier: "strong", quote: "In May 2026 the police deployed drones." }]);
    const b = await newClaim(member, { p_claim_type: "stage", p_subject_account_id: a.account, p_stage: "deployed", p_value: {} });
    const item = await addItem(member, `s74/${token()}`, "strong");
    await addEvidence(member, b, item.item_id, "supports", "The drones were deployed in May 2026.");
    for (const [id, page, words] of [[a.fact, a.items[0], "May 2026"], [b, item.item_id, "May 2026"]] as const) {
      expect((await member.rpc("set_claim_date", { p_claim_id: id, p_event_date: "2026-05-01", p_date_precision: "month", p_date_quote: words, p_source_item_id: page ?? "", p_origin: "import" })).error).toBeNull();
    }
    expect(expectData(await loose(member).rpc("cleanup_merge_claims", { p_loser: b, p_winner: a.fact }), "dry")).toMatchObject({ dry: true });
    expectData(await loose(approver).rpc("cleanup_merge_claims", { p_loser: b, p_winner: a.fact, p_reason: "S-local-74 test", p_dry: false }), "merge");
    expect((await readClaim(member, b)).status).toBe("archived");
    expect((await readClaim(member, a.fact)).confidence).toBe("verified");

    const other = await newClaim(member, { p_claim_type: "stage", p_subject_account_id: a.account, p_stage: "pilot", p_value: {} });
    const r = await loose(member).rpc("cleanup_merge_claims", { p_loser: other, p_winner: a.fact });
    expect(r.error?.message).toMatch(/same fact stated in the same month/);
  });

  it("date: only from words in one of the fact's proofs; never locks", async () => {
    const { fact, items } = await stageFact([{ tier: "strong", quote: "Since 12 March 2025 the police have deployed drones." }]);
    const page = items[0] ?? "";
    const bad = await loose(member).rpc("cleanup_set_claim_date", { p_claim_id: fact, p_event_date: "2025-03-12", p_date_precision: "day", p_date_quote: "1 April 2025", p_source_item_id: page });
    expect(bad.error?.hint).toBe("date_page_not_proof");
    expectData(
      await loose(approver).rpc("cleanup_set_claim_date", { p_claim_id: fact, p_event_date: "2025-03-12", p_date_precision: "day", p_date_quote: "12 March 2025", p_source_item_id: page, p_reason: "S-local-74 test", p_dry: false }),
      "date",
    );
    const c = await readClaim(member, fact);
    expect(c.event_date).toBe("2025-03-12");
    expect(c.locked_fields).not.toContain("event_date");
  });

  it("dock maker: set to Unknown without locking the value; a locked value holds", async () => {
    const account = await newAccount(member);
    const dock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: account, p_value: { vendor: "Citymesh" } });
    const item = await addItem(member, `s74/${token()}`, "strong");
    await addEvidence(member, dock, item.item_id, "supports", "The fire service has a drone in a box on its roof.");
    expectData(await loose(approver).rpc("cleanup_set_dock_vendor", { p_claim_id: dock, p_vendor: "Unknown", p_reason: "S-local-74 test", p_dry: false }), "vendor");
    const c = await readClaim(member, dock);
    expect((c.value as { vendor?: string }).vendor).toBe("Unknown");
    expect(c.locked_fields).not.toContain("value");

    expect((await member.rpc("update_claim_fields", { p_claim_id: dock, p_value: { vendor: "DJI" }, p_reason: "seen on site" })).error).toBeNull();
    expect((await loose(member).rpc("cleanup_set_dock_vendor", { p_claim_id: dock, p_vendor: "Unknown" })).error?.hint).toBe("held");
  });

  it("recompute dry run agrees with the stored labels (parity with recompute_confidence)", async () => {
    const { fact } = await stageFact([{ tier: "strong" }, { tier: "strong" }]);
    const res = expectData(await loose(svc).rpc("cleanup_recompute_labels", { p_dry: true }), "recompute") as { dry: boolean; claims: string[] };
    expect(res.dry).toBe(true);
    // add_evidence just ran recompute_confidence on this fact: the set-based twin finds nothing to change.
    expect(res.claims).not.toContain(fact);
    expect((await loose(approver).rpc("cleanup_recompute_labels", { p_dry: false })).error?.code).toBe("22023");
  });
});
