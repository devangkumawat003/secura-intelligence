import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { validateClaimDraft, type ClaimDraft } from "@/modules/claims";
import {
  addEvidence,
  addItem,
  addMention,
  anonClient,
  backdateClaim,
  cleanupRun,
  dateFact,
  expectData,
  loose,
  newAccount,
  newClaim,
  newPerson,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  userIdOf,
  type Db,
} from "./helpers";

/**
 * P5 claims and signals: claim triage, evidence removal, claim merge (9.4),
 * the signal queue, menu counts (7.2) and saved pages, plus the worked trace
 * 10.5 end to end. Signed in as a member unless stated.
 */

const ZERO = "00000000-0000-0000-0000-000000000000";

describe.skipIf(!runDbTests)("P5 claims and signals", () => {
  let member: Db;
  let approver: Db;
  let memberId: string;

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
    memberId = await userIdOf("member");
  }, 30_000);

  afterAll(() => cleanupRun(), 120_000);

  async function queueRows(ids: string[]) {
    return expectData(await member.from("v_signal_queue").select("*").in("claim_id", ids), "read v_signal_queue");
  }

  async function queueRow(id: string) {
    const rows = await queueRows([id]);
    return rows[0] ?? null;
  }

  async function profile(accountId: string) {
    return expectData(
      await member
        .from("v_dfr_account_profile")
        .select("stage, anchor_claim_id")
        .eq("account_id", accountId)
        .single(),
      "read v_dfr_account_profile",
    );
  }

  async function claimRow(id: string) {
    return expectData(
      await member
        .from("claim")
        .select("status, owner_user_id, next_action, due_date, value, confidence, disputed, claim_key")
        .eq("id", id)
        .single(),
      "read claim",
    );
  }

  async function evidenceOf(claimId: string) {
    return expectData(
      await member.from("claim_evidence").select("id, source_item_id, quote, stance").eq("claim_id", claimId),
      "read evidence",
    );
  }

  // -------------------------------------------------------------------------
  describe("worked trace 10.5 (P5 dogfood #1, #2)", () => {
    let agency: string;
    let claim: string;
    let contradiction: string;

    beforeAll(async () => {
      agency = await newAccount(member);
      claim = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "pilot",
        p_subject_account_id: agency,
      });
    }, 30_000);

    it("Strong page + its translation → likely (one origin)", async () => {
      const a = await addItem(member, "trace/strong-a", "strong");
      const b = await addItem(member, "trace/strong-b-translation", "strong");
      const origin = await member.rpc("set_item_origin", {
        p_item_id: b.item_id,
        p_origin_item_id: a.item_id,
        p_derivation: "translation",
      });
      expect(origin.error).toBeNull();
      await addEvidence(member, claim, a.item_id, "supports", "The department started a drone pilot in May 2026.");
      await addEvidence(member, claim, b.item_id, "supports", "La policía inició un piloto de drones en mayo de 2026.");
      expect(await readClaim(member, claim)).toMatchObject({ confidence: "likely", disputed: false });
      expect((await queueRow(claim))?.supporting_origins).toBe(1);
    });

    it("+ a Primary page quote → confirmed; the account's stage is Pilot, anchored on this claim", async () => {
      const p = await addItem(member, "trace/primary", "primary");
      await addEvidence(member, claim, p.item_id, "supports", "Our DFR pilot began in May 2026.");
      expect(await readClaim(member, claim)).toMatchObject({ confidence: "confirmed", disputed: false });
      expect(await profile(agency)).toEqual({ stage: "pilot", anchor_claim_id: claim });
    });

    it("+ a Weak contradicting quote → still confirmed, disputed", async () => {
      const w = await addItem(member, "trace/weak-contra", "weak");
      contradiction = await addEvidence(member, claim, w.item_id, "contradicts", "The city never ran a drone pilot.");
      expect(await readClaim(member, claim)).toMatchObject({ confidence: "confirmed", disputed: true });
      expect(await profile(agency)).toEqual({ stage: "pilot", anchor_claim_id: claim });
    });

    it("remove_evidence without a reason is rejected", async () => {
      for (const reason of ["", "   "]) {
        const { error } = await member.rpc("remove_evidence", { p_evidence_id: contradiction, p_reason: reason });
        expect(error?.message).toMatch(/needs a reason/);
      }
      expect(await readClaim(member, claim)).toMatchObject({ disputed: true });
    });

    it("remove_evidence with a reason → not disputed; the audit row keeps the reason", async () => {
      const reason = "Quote was about a different city";
      const { error } = await member.rpc("remove_evidence", { p_evidence_id: contradiction, p_reason: reason });
      expect(error).toBeNull();
      expect(await readClaim(member, claim)).toMatchObject({ confidence: "confirmed", disputed: false });
      expect((await evidenceOf(claim)).map((e) => e.id)).not.toContain(contradiction);

      const audit = expectData(
        await serviceClient()
          .from("audit_log")
          .select("entity_table, reason, old_value, actor_user_id")
          .eq("entity_id", contradiction)
          .not("reason", "is", null),
        "read audit",
      );
      expect(audit).toHaveLength(1);
      expect(audit[0]).toMatchObject({ entity_table: "claim_evidence", reason, actor_user_id: memberId });
      expect(audit[0]?.old_value).toMatchObject({ claim: claim, stance: "contradicts" });
    });

    it("remove_evidence on unknown evidence → P0002; anon is refused", async () => {
      const missing = await member.rpc("remove_evidence", { p_evidence_id: ZERO, p_reason: "gone" });
      expect(missing.error?.code).toBe("P0002");
      const anon = await anonClient().rpc("remove_evidence", { p_evidence_id: ZERO, p_reason: "x" });
      expect(anon.error).not.toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("update_claim_triage (FR-SIG-7)", () => {
    let account: string;
    beforeAll(async () => {
      account = await newAccount(member);
    }, 30_000);

    it("sets owner, next action and due date; the claim stays queued while status is new", async () => {
      const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      expect(await queueRow(claim)).not.toBeNull();

      const { error } = await member.rpc("update_claim_triage", {
        p_claim_id: claim,
        p_owner_user_id: memberId,
        p_next_action: "  Call the drone unit  ",
        p_due_date: "2026-11-15",
      });
      expect(error).toBeNull();
      expect(await claimRow(claim)).toMatchObject({
        status: "new",
        owner_user_id: memberId,
        next_action: "Call the drone unit",
        due_date: "2026-11-15",
      });
      expect(await queueRow(claim)).toMatchObject({
        owner_user_id: memberId,
        next_action: "Call the drone unit",
        due_date: "2026-11-15",
        status: "new",
      });
    });

    it("reviewed without an owner stays queued; owner + reviewed leaves the queue", async () => {
      const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });

      expect((await member.rpc("update_claim_triage", { p_claim_id: claim, p_status: "reviewed" })).error).toBeNull();
      expect(await claimRow(claim)).toMatchObject({ status: "reviewed", owner_user_id: null });
      expect(await queueRow(claim)).toMatchObject({ status: "reviewed", owner_user_id: null });

      const done = await member.rpc("update_claim_triage", {
        p_claim_id: claim,
        p_owner_user_id: memberId,
        p_next_action: "Watch for the tender",
        p_status: "reviewed",
      });
      expect(done.error).toBeNull();
      expect(await claimRow(claim)).toMatchObject({ status: "reviewed", owner_user_id: memberId });
      expect(await queueRow(claim)).toBeNull();
    });

    it("archived claims never appear in the queue, with or without an owner", async () => {
      const noOwner = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      const owned = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      expect((await member.rpc("update_claim_triage", { p_claim_id: noOwner, p_status: "archived" })).error).toBeNull();
      expect(
        (await member.rpc("update_claim_triage", { p_claim_id: owned, p_owner_user_id: memberId, p_status: "archived" }))
          .error,
      ).toBeNull();
      expect(await queueRows([noOwner, owned])).toEqual([]);
    });

    it("an unknown status is rejected (22023); an unknown claim → P0002", async () => {
      const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      const bad = await member.rpc("update_claim_triage", { p_claim_id: claim, p_status: "done" });
      expect(bad.error?.code).toBe("22023");
      expect((await claimRow(claim)).status).toBe("new");

      const missing = await member.rpc("update_claim_triage", { p_claim_id: ZERO, p_status: "reviewed" });
      expect(missing.error?.code).toBe("P0002");
    });

    it("anon is refused", async () => {
      const { data, error } = await anonClient().rpc("update_claim_triage", { p_claim_id: ZERO, p_status: "reviewed" });
      expect(error).not.toBeNull();
      expect(data).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("v_signal_queue (FR-SIG-7, G.2)", () => {
    it("oldest first, with age_days", async () => {
      const account = await newAccount(member);
      const c1 = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      const c2 = await newClaim(member, { p_claim_type: "grant", p_subject_account_id: account });
      const c3 = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: account });
      await backdateClaim(c1, 1);
      await backdateClaim(c2, 5);
      await backdateClaim(c3, 3);

      const rows = await queueRows([c1, c2, c3]);
      expect(rows.map((r) => [r.claim_id, r.age_days])).toEqual([
        [c2, 5],
        [c3, 3],
        [c1, 1],
      ]);
    });

    it("counts evidence, distinct supporting origins (copy + root = 1) and contradictions; names the subject", async () => {
      const name = `Polizei ${token()}`;
      const account = await newAccount(member, { name });
      const root = await addItem(member, "queue/root", "strong");
      const copy = await addItem(member, "queue/copy", "weak");
      const other = await addItem(member, "queue/other", "strong");
      const contra = await addItem(member, "queue/contra", "weak");
      expect(
        (
          await member.rpc("set_item_origin", {
            p_item_id: copy.item_id,
            p_origin_item_id: root.item_id,
            p_derivation: "copy",
          })
        ).error,
      ).toBeNull();

      const onlyCopies = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      await addEvidence(member, onlyCopies, root.item_id);
      await addEvidence(member, onlyCopies, copy.item_id);

      const mixed = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: account });
      await addEvidence(member, mixed, root.item_id);
      await addEvidence(member, mixed, copy.item_id);
      await addEvidence(member, mixed, other.item_id);
      await addEvidence(member, mixed, contra.item_id, "contradicts", "No tender was published.");

      const personName = `Chief ${token()}`;
      const person = await newPerson(member, personName);
      const role = await newClaim(member, {
        p_claim_type: "person_role",
        p_subject_account_id: account,
        p_subject_person_id: person,
        p_value: { roleTitle: "Drone program lead", proofType: "quoted" },
      });
      expectData(
        await member.rpc("add_evidence", {
          p_claim_id: role,
          p_source_item_id: other.item_id,
          p_quote: "Captain X leads the drone program.",
          p_captured_via: "ai_extract",
        }),
        "add_evidence ai",
      );

      const byId = new Map((await queueRows([onlyCopies, mixed, role])).map((r) => [r.claim_id, r]));
      expect(byId.get(onlyCopies)).toMatchObject({
        evidence_count: 2,
        supporting_origins: 1,
        contradicting_count: 0,
        account_name: name,
        person_name: null,
        has_ai_evidence: false,
        age_days: 0,
      });
      expect(byId.get(mixed)).toMatchObject({
        evidence_count: 4,
        supporting_origins: 2,
        contradicting_count: 1,
        account_name: name,
      });
      expect(byId.get(role)).toMatchObject({
        evidence_count: 1,
        supporting_origins: 1,
        account_name: name,
        person_name: personName,
        has_ai_evidence: true,
      });
    });

    it("anon reads nothing", async () => {
      const { data, error } = await anonClient().from("v_signal_queue").select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("merge_claim (9.4, FR-SIG-4)", () => {
    let account: string;
    let otherAccount: string;
    let winner: string;
    let loser: string;
    let shared: string;
    let primary: string;
    const quote = "The agency published an RFP for drone docks.";

    beforeAll(async () => {
      account = await newAccount(member);
      otherAccount = await newAccount(member);
      winner = await newClaim(member, {
        p_claim_type: "tender",
        p_subject_account_id: account,
      });
      loser = await newClaim(member, {
        p_claim_type: "tender",
        p_subject_account_id: account,
      });
      shared = (await addItem(member, "merge/shared", "strong")).item_id;
      primary = (await addItem(member, "merge/primary", "primary")).item_id;
      await addEvidence(member, winner, shared, "supports", quote);
      await addEvidence(member, loser, shared, "supports", quote);
      await addEvidence(member, loser, primary, "supports", "RFP 2026-14: DFR docking stations.");
      await dateFact(member, winner, shared, "2026-07-03", "3 July 2026");
      await dateFact(member, loser, shared, "2026-07-21", "21 July 2026");
    }, 60_000);

    it("the same claim_key in the same month only suggests a merge: both claims exist", async () => {
      const key = `${account}|dfr|tender|2026-07`;
      const rows = expectData(
        await member.from("claim").select("id, status").eq("claim_key", key),
        "claims by key",
      );
      expect(rows.map((r) => r.id).sort()).toEqual([winner, loser].sort());
      expect(rows.every((r) => r.status === "new")).toBe(true);
      expect((await readClaim(member, winner)).confidence).toBe("likely");
    });

    it("a different claim type is rejected", async () => {
      const initiative = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      const { error } = await member.rpc("merge_claim", { p_loser: initiative, p_winner: winner });
      expect(error?.message).toMatch(/same type about the same subject/);
    });

    it("a different subject is rejected", async () => {
      const elsewhere = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: otherAccount });
      const { error } = await member.rpc("merge_claim", { p_loser: elsewhere, p_winner: winner });
      expect(error?.message).toMatch(/same type about the same subject/);
    });

    it("merging a claim into itself is rejected", async () => {
      const { error } = await member.rpc("merge_claim", { p_loser: winner, p_winner: winner });
      expect(error?.message).toMatch(/into itself/);
    });

    it("moves evidence to the winner (duplicate quote skipped), archives the loser, recomputes the winner", async () => {
      const { error } = await member.rpc("merge_claim", {
        p_loser: loser,
        p_winner: winner,
        p_reason: "Same RFP",
      });
      expect(error).toBeNull();

      const lost = await claimRow(loser);
      expect(lost.status).toBe("archived");
      expect(lost.value).toMatchObject({ merged_into: winner });
      expect(await evidenceOf(loser)).toEqual([]);

      const moved = await evidenceOf(winner);
      expect(moved).toHaveLength(2);
      expect(moved.map((e) => e.source_item_id).sort()).toEqual([shared, primary].sort());
      expect((await readClaim(member, winner)).confidence).toBe("confirmed");

      expect(await queueRow(loser)).toBeNull();
      expect((await queueRow(winner))?.evidence_count).toBe(2);
    });

    it("an archived claim cannot be merged", async () => {
      const again = await member.rpc("merge_claim", { p_loser: loser, p_winner: winner });
      expect(again.error?.message).toMatch(/archived/);
      const fresh = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: account });
      const intoArchived = await member.rpc("merge_claim", { p_loser: fresh, p_winner: loser });
      expect(intoArchived.error?.message).toMatch(/archived/);
    });

    it("anon is refused", async () => {
      const { error } = await anonClient().rpc("merge_claim", { p_loser: ZERO, p_winner: winner });
      expect(error).not.toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("set_confidence_override (FR-SIG-3) in the queue and the stage", () => {
    it("member → 42501; approver needs a reason; the queue and profile use the effective label", async () => {
      const agency = await newAccount(member);
      const claim = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "procurement",
        p_subject_account_id: agency,
      });
      await addEvidence(member, claim, (await addItem(member, "override/strong", "strong")).item_id);
      expect(await queueRow(claim)).toMatchObject({ confidence: "likely", is_manual: false });
      expect((await profile(agency)).stage).toBeNull();

      const byMember = await member.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "confirmed",
        p_reason: "I called them",
      });
      expect(byMember.error?.code).toBe("42501");

      const noReason = await approver.rpc("set_confidence_override", { p_claim_id: claim, p_override: "confirmed" });
      expect(noReason.error?.message).toMatch(/needs a reason/);
      const blankReason = await approver.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "confirmed",
        p_reason: "  ",
      });
      expect(blankReason.error?.message).toMatch(/needs a reason/);

      const ok = await approver.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "confirmed",
        p_reason: "Confirmed by phone with the procurement office",
      });
      expect(ok.error).toBeNull();
      expect(await queueRow(claim)).toMatchObject({ confidence: "confirmed", is_manual: true });
      expect(await profile(agency)).toEqual({ stage: "procurement", anchor_claim_id: claim });
    });

    it("an override down to likely removes a computed Confirmed stage", async () => {
      const agency = await newAccount(member);
      const claim = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "deployed",
        p_subject_account_id: agency,
      });
      await addEvidence(member, claim, (await addItem(member, "override/primary", "primary")).item_id);
      expect(await profile(agency)).toEqual({ stage: "deployed", anchor_claim_id: claim });

      const ok = await approver.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "likely",
        p_reason: "Agency site describes a plan, not an operating program",
      });
      expect(ok.error).toBeNull();
      expect(await queueRow(claim)).toMatchObject({ confidence: "likely", is_manual: true });
      expect(await profile(agency)).toEqual({ stage: null, anchor_claim_id: null });
    });
  });

  // -------------------------------------------------------------------------
  describe("nav_counts (7.2)", () => {
    it("returns numeric resolve / signals / unread / came_back counts for a signed-in user", async () => {
      const account = await newAccount(member);
      await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      const counts = expectData(await member.rpc("nav_counts"), "nav_counts") as Record<string, unknown>;
      expect(Object.keys(counts).sort()).toEqual(["came_back", "inbox", "resolve", "review", "signals", "tenders", "unread"]);
      for (const v of Object.values(counts)) {
        expect(Number.isInteger(v)).toBe(true);
        expect(v as number).toBeGreaterThanOrEqual(0);
      }
      expect(counts.signals as number).toBeGreaterThanOrEqual(1);
    });

    it("anon cannot call it", async () => {
      const { data, error } = await loose(anonClient()).rpc("nav_counts");
      expect(error).not.toBeNull();
      expect(data).toBeNull();
    });
  });

  // -------------------------------------------------------------------------
  describe("v_saved_pages", () => {
    it("shows only the latest version, with mention and evidence counts", async () => {
      const v1 = await addItem(member, "saved/page", "strong", "v1");
      const v2 = await addItem(member, "saved/page", "strong", "v2");
      const empty = await addItem(member, "saved/empty", "weak");
      await addMention(v1.item_id, `Old ${token()}`);
      await addMention(v2.item_id, `Agency ${token()}`);
      await addMention(v2.item_id, `Chief ${token()}`, "person");
      const account = await newAccount(member);
      const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
      await addEvidence(member, claim, v2.item_id);

      const rows = expectData(
        await member
          .from("v_saved_pages")
          .select("source_item_id, mention_count, evidence_count, tier")
          .in("source_item_id", [v1.item_id, v2.item_id, empty.item_id]),
        "read v_saved_pages",
      );
      const byId = new Map(rows.map((r) => [r.source_item_id, r]));
      expect(byId.has(v1.item_id)).toBe(false);
      expect(byId.get(v2.item_id)).toMatchObject({ mention_count: 2, evidence_count: 1, tier: "strong" });
      expect(byId.get(empty.item_id)).toMatchObject({ mention_count: 0, evidence_count: 0, tier: "weak" });
    });

    it("anon reads nothing", async () => {
      const { data, error } = await anonClient().from("v_saved_pages").select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });
  });

  // -------------------------------------------------------------------------
  describe("claim draft parity: validateClaimDraft ≡ create_claim", () => {
    let account: string;
    beforeAll(async () => {
      account = await newAccount(member);
    }, 30_000);

    const drafts = (subject: string): ClaimDraft[] => [
      {
        claimType: "stage",
        subjectAccountId: subject,
        subjectPersonId: null,
        stage: "pilot",
        eventDate: "2026-05-01",
        datePrecision: "month",
        value: { summary: "Pilot of docked drones" },
        quote: "The department began a pilot of docked drones in May 2026.",
      },
      {
        claimType: "tender",
        subjectAccountId: subject,
        subjectPersonId: null,
        stage: null,
        eventDate: "2026-10-01",
        datePrecision: "day",
        value: { title: "DFR docking stations RFP", reference: "RFP-2026-14", deadline: "2026-12-01" },
        quote: "RFP 2026-14 invites bids for DFR docking stations.",
      },
      {
        claimType: "dock_deployment",
        subjectAccountId: subject,
        subjectPersonId: null,
        stage: null,
        eventDate: null,
        datePrecision: null,
        value: { vendor: "DJI", model: "Dock 3", count: 2 },
        quote: "Two DJI Dock 3 units now cover the downtown area.",
      },
    ];

    it.each([0, 1, 2])("accepted draft %i is accepted by create_claim", async (index) => {
      const draft = drafts(account)[index];
      if (!draft) throw new Error("missing draft");
      const v = validateClaimDraft(draft);
      if (!v.ok) throw new Error(`draft ${index} rejected: ${JSON.stringify(v.problems)}`);

      const id = await newClaim(member, {
        p_claim_type: v.claimType,
        p_subject_account_id: v.subjectAccountId ?? undefined,
        p_subject_person_id: v.subjectPersonId ?? undefined,
        p_stage: v.stage ?? undefined,
        // A date is attached later, with its words (S-local-12); create_claim never takes one.
        p_value: v.value as never,
      });
      const row = expectData(
        await member.from("claim").select("claim_type, stage, event_date, date_precision, value").eq("id", id).single(),
        "read claim",
      );
      expect(row).toEqual({
        claim_type: v.claimType,
        stage: v.stage,
        event_date: null,
        date_precision: null,
        value: JSON.parse(JSON.stringify(v.value)) as unknown,
      });
    });

    it("a stage draft without a stage is rejected by both", async () => {
      const base = drafts(account)[0];
      if (!base) throw new Error("missing draft");
      const v = validateClaimDraft({ ...base, stage: null });
      expect(v.ok).toBe(false);
      if (!v.ok) expect(v.problems.map((p) => p.field)).toContain("stage");

      const { error } = await member.rpc("create_claim", {
        p_claim_type: "stage",
        p_subject_account_id: account,
      });
      expect(error?.code).toBe("23514");
    });
  });
});
