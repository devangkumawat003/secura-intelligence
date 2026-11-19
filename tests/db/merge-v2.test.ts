import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addEvidence,
  addItem,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  newClaim,
  newPerson,
  runDbTests,
  serviceClient,
  signInAs,
  type Db,
} from "./helpers";

/**
 * Merges v2 (code review 30 Oct 2026, H3): merge_account / merge_person follow
 * every table added after P3 (champion, research_answer, block_list,
 * import rows, SCUBA profile, appearances, memberships), keep the winner's row
 * where a unique constraint would clash (audited as merge_kept_on_loser), and
 * refuse a cycle. Signed in as an approver (record.merge).
 */

const mine = { champions: new Set<string>(), answers: new Set<string>(), blocks: new Set<string>() };

async function cleanupMine() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const del = async (table: string, col: string, ids: Iterable<string>) => {
    const list = [...ids];
    if (list.length === 0) return;
    const { error } = await svc.from(table).delete().in(col, list);
    if (error) throw new Error(`cleanup ${table}: ${error.message}`);
  };
  await del("audit_log", "entity_id", [...mine.champions, ...mine.answers, ...mine.blocks]);
  await del("block_hit", "block_id", mine.blocks);
  await del("champion", "person_id", created.persons);
  await del("research_answer", "account_id", created.accounts);
  await del("block_list", "id", mine.blocks);
}

/** A proven role fact about `person` at `agency` (Primary page → Confirmed). */
async function roleFact(db: Db, person: string, agency: string): Promise<string> {
  const item = await addItem(db, `merge/${person.slice(0, 8)}-${agency.slice(0, 8)}`, "primary");
  const claim = await newClaim(db, {
    p_claim_type: "person_role",
    p_subject_person_id: person,
    p_subject_account_id: agency,
    p_value: { role: "Drone unit lead", proofType: "named_in_case_study" },
  });
  await addEvidence(db, claim, item.item_id, "supports", "The drone unit lead runs the programme.");
  return claim;
}

async function champion(db: Db, person: string, agency: string): Promise<string> {
  const proof = await roleFact(db, person, agency);
  const id = expectData(
    await db.rpc("create_champion", { p_person_id: person, p_agency_account_id: agency, p_evidence_claim_id: proof }),
    "create_champion",
  );
  mine.champions.add(id);
  return id;
}

describe.skipIf(!runDbTests)("merge_account v2", () => {
  let approver: Db;
  let member: Db;
  const svc = loose(serviceClient());

  beforeAll(async () => {
    approver = await signInAs("approver");
    member = await signInAs("member");
  }, 60_000);

  afterAll(async () => {
    await cleanupMine();
    await cleanupRun();
  }, 60_000);

  it("re-points champions, research answers, blocks and the profile; the winner keeps its own profile", async () => {
    const winner = await newAccount(member);
    const loser = await newAccount(member);
    const person = await newPerson(member);
    const other = await newPerson(member);

    // Champion only at the loser → moves. Champion at both → winner's stands, loser's audited.
    const moving = await champion(member, person, loser);
    const clashLoser = await champion(member, other, loser);
    const clashWinner = await champion(member, other, winner);

    // A research answer and a block on the loser.
    const item = await addItem(member, `merge/answer-${loser.slice(0, 8)}`, "strong");
    const answer = expectData(
      await member.rpc("propose_answer", {
        p_account_id: loser,
        p_question: "dock",
        p_field: "vendor",
        p_value: "DJI",
        p_words: "DJI docks are in use.",
        p_source_item_id: item.item_id,
        p_quote_start: 0,
        p_quote_end: 21,
        p_origin: "manual",
      }),
      "propose_answer",
    );
    mine.answers.add(answer);
    const block = expectData(
      await member.rpc("block_thing", { p_target_kind: "account", p_strength: "block", p_reason: "duplicate", p_account_id: loser }),
      "block_thing",
    );
    mine.blocks.add(block);

    // Both have a profile: the winner's stays.
    expect((await member.rpc("set_dfr_profile", { p_account_id: winner, p_agency_type: "police_local" })).error).toBeNull();
    expect((await member.rpc("set_dfr_profile", { p_account_id: loser, p_agency_type: "fire" })).error).toBeNull();

    const merged = await approver.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "Same agency, two spellings" });
    expect(merged.error).toBeNull();

    const champs = expectData(
      await member.from("champion").select("id, agency_account_id").in("id", [moving, clashLoser, clashWinner]),
      "champions",
    );
    const by = new Map(champs.map((c) => [c.id, c.agency_account_id]));
    expect(by.get(moving)).toBe(winner);
    expect(by.get(clashWinner)).toBe(winner);
    expect(by.get(clashLoser)).toBe(loser);

    const ans = expectData(await member.from("research_answer").select("account_id").eq("id", answer).single(), "answer");
    expect(ans.account_id).toBe(winner);
    const blk = expectData(await member.from("block_list").select("account_id").eq("id", block).single(), "block");
    expect(blk.account_id).toBe(winner);
    const profile = expectData(
      await member.from("account_dfr_profile").select("account_id, agency_type").in("account_id", [winner, loser]),
      "profiles",
    );
    expect(profile.find((p) => p.account_id === winner)?.agency_type).toBe("police_local");
    expect(profile.find((p) => p.account_id === loser)?.agency_type).toBe("fire");

    const kept = expectData(
      await svc.from("audit_log").select("entity_table, entity_id").eq("field", "merge_kept_on_loser").in("entity_id", [clashLoser, loser]),
      "audit",
    );
    expect(kept.map((k) => `${k.entity_table}:${k.entity_id}`).sort()).toEqual(
      [`account_dfr_profile:${loser}`, `champion:${clashLoser}`].sort(),
    );
  }, 60_000);

  it("S-local-84: moves the loser's lead and Kundli documents; a clashing Kundli version stays on the loser", async () => {
    const winner = await newAccount(member);
    const loser = await newAccount(member);
    // A disqualified lead on the loser (any account can be disqualified, S-local-69).
    const dq = await approver.rpc("disqualify_account", { p_account_id: loser, p_reason: "other", p_note: "merge test" });
    expect(dq.error).toBeNull();
    // Kundli v1 on both (clash), v2 only on the loser (moves).
    const docs = expectData(
      await svc.from("kundli_doc").insert([
        { account_id: winner, version: 1, body_md: "w1" },
        { account_id: loser, version: 1, body_md: "l1" },
        { account_id: loser, version: 2, body_md: "l2" },
      ]).select("id, account_id, version"),
      "kundli docs",
    ) as { id: string; account_id: string; version: number }[];
    try {
      expect((await approver.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "dup (S-local-84)" })).error).toBeNull();
      const leads = expectData(await svc.from("lead").select("account_id").in("account_id", [winner, loser]), "leads") as { account_id: string }[];
      expect(leads.map((l) => l.account_id)).toEqual([winner]);
      const after = expectData(await svc.from("kundli_doc").select("id, account_id, version").in("id", docs.map((d) => d.id)), "docs after") as { id: string; account_id: string; version: number }[];
      const where = new Map(after.map((d) => [`${d.version}:${d.id === docs[1]?.id ? "l" : d.id === docs[0]?.id ? "w" : "l2"}`, d.account_id]));
      expect(where.get("1:w")).toBe(winner);
      expect(where.get("1:l")).toBe(loser);
      expect(where.get("2:l2")).toBe(winner);
    } finally {
      // Test rows the cleanup does not know (they point at the test accounts).
      await svc.from("kundli_doc").delete().in("id", docs.map((d) => d.id));
      await svc.from("lead").delete().in("account_id", [winner, loser]);
    }
  }, 60_000);

  it("moves the loser's profile when the winner has none", async () => {
    const winner = await newAccount(member);
    const loser = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: loser, p_agency_type: "fire" })).error).toBeNull();
    expect((await approver.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "dup" })).error).toBeNull();
    const rows = expectData(await member.from("account_dfr_profile").select("account_id").in("account_id", [winner, loser]), "profiles");
    expect(rows.map((r) => r.account_id)).toEqual([winner]);
  }, 60_000);

  it("a shared current job does not break the merge; the loser's copy is kept and audited", async () => {
    const winner = await newAccount(member);
    const loser = await newAccount(member);
    const person = await newPerson(member);
    expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: winner, p_title: "Chief" }), "job winner");
    const jobLoser = expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: loser, p_title: "Chief" }), "job loser");
    expect((await approver.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "dup" })).error).toBeNull();
    const job = expectData(await member.from("employment").select("account_id").eq("id", jobLoser).single(), "job");
    expect(job.account_id).toBe(loser);
    const note = expectData(
      await svc.from("audit_log").select("id").eq("field", "merge_kept_on_loser").eq("entity_id", jobLoser),
      "audit",
    );
    expect(note).toHaveLength(1);
  }, 60_000);

  it("refuses a missing account and a merge into a record that is already merged", async () => {
    const a = await newAccount(member);
    const b = await newAccount(member);
    const c = await newAccount(member);
    expect((await approver.rpc("merge_account", { p_loser: a, p_winner: b, p_reason: "dup" })).error).toBeNull();
    // b ← a is done; a → b → a would be a cycle: a is merged, so refused.
    const cycle = await approver.rpc("merge_account", { p_loser: b, p_winner: a, p_reason: "dup" });
    expect(cycle.error?.code).toBe("P0001");
    const missing = await approver.rpc("merge_account", { p_loser: c, p_winner: "00000000-0000-0000-0000-000000000000", p_reason: "dup" });
    expect(missing.error?.code).toBe("P0002");
  }, 60_000);
});

describe.skipIf(!runDbTests)("merge_person v2", () => {
  let approver: Db;
  let member: Db;

  beforeAll(async () => {
    approver = await signInAs("approver");
    member = await signInAs("member");
  }, 60_000);

  afterAll(async () => {
    await cleanupMine();
    await cleanupRun();
  }, 60_000);

  it("re-points champions, research answers and blocks; a clashing champion stays on the loser", async () => {
    const agencyA = await newAccount(member);
    const agencyB = await newAccount(member);
    const winner = await newPerson(member);
    const loser = await newPerson(member);

    const moving = await champion(member, loser, agencyA); // only the loser is a champion at A → moves
    const clashLoser = await champion(member, loser, agencyB); // both at B → winner's stands
    const clashWinner = await champion(member, winner, agencyB);

    const item = await addItem(member, `merge/person-${loser.slice(0, 8)}`, "strong");
    const answer = expectData(
      await member.rpc("propose_answer", {
        p_account_id: agencyA,
        p_question: "people",
        p_field: "role",
        p_value: "Drone unit lead",
        p_words: "The drone unit lead runs the programme.",
        p_source_item_id: item.item_id,
        p_quote_start: 0,
        p_quote_end: 10,
        p_origin: "manual",
        p_person_id: loser,
      }),
      "propose_answer",
    );
    mine.answers.add(answer);
    const block = expectData(
      await member.rpc("block_thing", { p_target_kind: "person", p_strength: "block", p_reason: "duplicate", p_person_id: loser }),
      "block_thing",
    );
    mine.blocks.add(block);

    const merged = await approver.rpc("merge_person", { p_loser: loser, p_winner: winner, p_reason: "Same person, two spellings" });
    expect(merged.error).toBeNull();

    const champs = expectData(await member.from("champion").select("id, person_id").in("id", [moving, clashLoser, clashWinner]), "champions");
    const by = new Map(champs.map((c) => [c.id, c.person_id]));
    expect(by.get(moving)).toBe(winner);
    expect(by.get(clashWinner)).toBe(winner);
    expect(by.get(clashLoser)).toBe(loser);

    expect(expectData(await member.from("research_answer").select("person_id").eq("id", answer).single(), "answer").person_id).toBe(winner);
    expect(expectData(await member.from("block_list").select("person_id").eq("id", block).single(), "block").person_id).toBe(winner);
    expect(expectData(await member.from("person").select("merged_into_id").eq("id", loser).single(), "loser").merged_into_id).toBe(winner);
  }, 60_000);

  it("refuses a cycle after a first merge", async () => {
    const a = await newPerson(member);
    const b = await newPerson(member);
    expect((await approver.rpc("merge_person", { p_loser: a, p_winner: b, p_reason: "dup" })).error).toBeNull();
    const cycle = await approver.rpc("merge_person", { p_loser: b, p_winner: a, p_reason: "dup" });
    expect(cycle.error?.code).toBe("P0001");
  }, 60_000);
});
