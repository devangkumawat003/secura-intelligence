import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  championListColumns,
  CLAIM_COLUMNS,
  PERSON_CHAMPION_COLUMNS,
  PROFILE_COLUMNS,
  PROOF_CLAIM_COLUMNS,
} from "@/modules/champions/server/selects";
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
  newPerson,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db,
} from "./helpers";

/**
 * P6a people and champions: RLS on the new tables, create_champion (Candidate
 * only from a proven fact), promote / lost (approver only, nothing leaves Lost),
 * end_employment / move_person, set_employment_level (manual wins), rank
 * ladders, appearances and the Champion profile view. Every RPC writes
 * audit_log. Signed in as a member unless stated.
 */

const P6A_TABLES = [
  "rank_ladder",
  "rank_ladder_step",
  "champion",
  "event_appearance",
  "community",
  "community_membership",
  "v_champion_profile",
] as const;

/** Rows the shared cleanup does not know about (P6a tables). */
const mine = {
  champions: new Set<string>(),
  appearances: new Set<string>(),
  communities: new Set<string>(),
  memberships: new Set<string>(),
  ladders: new Set<string>(),
  employments: new Set<string>(),
};

async function cleanupP6a() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const del = async (table: string, ids: Set<string>) => {
    if (ids.size === 0) return;
    const { error } = await svc.from(table).delete().in("id", [...ids]);
    if (error) throw new Error(`cleanup ${table}: ${error.message}`);
  };
  const auditIds = [
    ...mine.champions,
    ...mine.appearances,
    ...mine.communities,
    ...mine.memberships,
    ...mine.ladders,
    ...mine.employments,
  ];
  if (auditIds.length > 0) {
    const { error } = await svc.from("audit_log").delete().in("entity_id", auditIds);
    if (error) throw new Error(`cleanup audit_log: ${error.message}`);
  }
  // Any champion on this run's people (e.g. made by a failed assertion path).
  if (created.persons.size > 0) {
    const { error } = await svc.from("champion").delete().in("person_id", [...created.persons]);
    if (error) throw new Error(`cleanup champion by person: ${error.message}`);
  }
  await del("champion", mine.champions);
  await del("community_membership", mine.memberships);
  await del("event_appearance", mine.appearances);
  await del("community", mine.communities);
  await del("rank_ladder", mine.ladders); // steps cascade
}

describe.skipIf(!runDbTests)("P6a people and champions", () => {
  let member: Db;
  let approver: Db;

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    await cleanupP6a();
    await cleanupRun();
  }, 120_000);

  // --- builders ---------------------------------------------------------------

  async function newJob(personId: string, accountId: string, title = "Captain"): Promise<string> {
    const id = expectData(
      await member.rpc("add_employment", { p_person_id: personId, p_account_id: accountId, p_title: title }),
      "add_employment",
    );
    mine.employments.add(id);
    return id;
  }

  /** A person_role fact about person at account; proven with a quote from an agency page when `proven`. */
  async function roleFact(personId: string, accountId: string, proven: boolean): Promise<string> {
    const claim = await newClaim(member, {
      p_claim_type: "person_role",
      p_subject_account_id: accountId,
      p_subject_person_id: personId,
      p_value: { roleTitle: "Drone program lead", proofType: "quoted" },
    });
    if (proven) {
      const page = await addItem(member, `p6a/role/${token()}`, "primary");
      await addEvidence(member, claim, page.item_id, "supports", "Captain X leads our drone program.");
      expect((await readClaim(member, claim)).confidence).toBe("confirmed");
    }
    return claim;
  }

  async function newChampion(db: Db, personId: string, accountId: string, claimId: string) {
    const res = await db.rpc("create_champion", {
      p_person_id: personId,
      p_agency_account_id: accountId,
      p_evidence_claim_id: claimId,
    });
    if (res.data) mine.champions.add(res.data);
    return res;
  }

  async function champion(id: string) {
    return expectData(
      await member.from("champion").select("status, lost_reason, champion_role, buying_role, employment_id").eq("id", id).single(),
      "read champion",
    );
  }

  async function audited(table: string, entityId: string, field?: string): Promise<number> {
    let q = serviceClient().from("audit_log").select("id").eq("entity_table", table).eq("entity_id", entityId);
    if (field) q = q.eq("field", field);
    return expectData(await q, "read audit_log").length;
  }

  // ---------------------------------------------------------------------------
  describe("RLS on the P6a tables", () => {
    it.each(P6A_TABLES)("anon cannot read %s", async (table) => {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });

    it.each(P6A_TABLES)("a signed-in member can read %s", async (table) => {
      const { error } = await loose(member).from(table).select("*").limit(1);
      expect(error).toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  describe("create_champion (Candidate only from a proven fact)", () => {
    let person: string;
    let other: string;
    let agency: string;
    let proven: string;
    let championId: string;

    beforeAll(async () => {
      agency = await newAccount(member);
      person = await newPerson(member);
      other = await newPerson(member);
      await newJob(person, agency);
      proven = await roleFact(person, agency, true);
    }, 60_000);

    it("refuses a fact that is not proven yet", async () => {
      const unproven = await roleFact(person, agency, false);
      const { error } = await newChampion(member, person, agency, unproven);
      expect(error?.hint).toBe("not_confirmed");
    });

    it("refuses a fact about another person", async () => {
      const { error } = await newChampion(member, other, agency, proven);
      expect(error?.code).toBe("P0001");
      expect(error?.message).toMatch(/fact about this person/);
    });

    it("makes a possible champion from a proven fact, linked to the current job, audited", async () => {
      const { data, error } = await newChampion(member, person, agency, proven);
      expect(error).toBeNull();
      championId = data ?? "";
      const row = await champion(championId);
      expect(row.status).toBe("candidate");
      expect(row.employment_id).not.toBeNull();
      expect(await audited("champion", championId, "status")).toBe(1);
    });

    it("a second record for the same person and agency is a duplicate (23505)", async () => {
      const { error } = await newChampion(member, person, agency, proven);
      expect(error?.code).toBe("23505");
    });

    it("set_champion_roles saves both roles and is audited", async () => {
      const { error } = await member.rpc("set_champion_roles", {
        p_champion_id: championId,
        p_champion_role: "running",
        p_buying_role: "economic_buyer",
      });
      expect(error).toBeNull();
      expect(await champion(championId)).toMatchObject({ champion_role: "running", buying_role: "economic_buyer" });
      expect(await audited("champion", championId, "roles")).toBe(1);
    });

    it("the screens' select strings run against the database", async () => {
      expect((await member.from("champion").select(PERSON_CHAMPION_COLUMNS).eq("person_id", person)).error).toBeNull();
      expect((await member.from("claim").select(CLAIM_COLUMNS).eq("subject_person_id", person)).error).toBeNull();
      expect((await member.from("claim").select(PROOF_CLAIM_COLUMNS).eq("id", proven)).error).toBeNull();
      expect((await member.from("v_champion_profile").select(PROFILE_COLUMNS).eq("person_id", person)).error).toBeNull();
      const list = await member
        .from("champion")
        .select(championListColumns(true))
        .eq("account.country_code", "ZZ")
        .eq("id", championId);
      expect(list.error).toBeNull();
      expect(list.data?.length).toBe(1);
    });
  });

  // ---------------------------------------------------------------------------
  describe("promote_champion / mark_champion_lost (approver or admin)", () => {
    let championId: string;

    beforeAll(async () => {
      const agency = await newAccount(member);
      const person = await newPerson(member);
      const claim = await roleFact(person, agency, true);
      championId = expectData(await newChampion(member, person, agency, claim), "create_champion");
    }, 60_000);

    it("a member cannot promote (42501)", async () => {
      const { error } = await member.rpc("promote_champion", { p_champion_id: championId, p_reason: "pushed for us" });
      expect(error?.code).toBe("42501");
    });

    it("a reason is required", async () => {
      const { error } = await approver.rpc("promote_champion", { p_champion_id: championId, p_reason: "  " });
      expect(error?.code).toBe("P0001");
      expect((await champion(championId)).status).toBe("candidate");
    });

    it("an approver promotes; audited with the reason", async () => {
      const { error } = await approver.rpc("promote_champion", { p_champion_id: championId, p_reason: "pushed for us in the budget meeting" });
      expect(error).toBeNull();
      expect((await champion(championId)).status).toBe("champion");
      expect(await audited("champion", championId, "status")).toBe(2);
    });

    it("a member cannot mark lost (42501); a reason is required", async () => {
      expect((await member.rpc("mark_champion_lost", { p_champion_id: championId, p_reason: "said no" })).error?.code).toBe("42501");
      expect((await approver.rpc("mark_champion_lost", { p_champion_id: championId, p_reason: "" })).error?.code).toBe("P0001");
    });

    it("an approver marks lost; nothing leaves Lost", async () => {
      expect((await approver.rpc("mark_champion_lost", { p_champion_id: championId, p_reason: "said no to a pilot" })).error).toBeNull();
      expect(await champion(championId)).toMatchObject({ status: "lost", lost_reason: "said no to a pilot" });
      expect(await audited("champion", championId, "status")).toBe(3);
      const again = await approver.rpc("promote_champion", { p_champion_id: championId, p_reason: "changed their mind" });
      expect(again.error?.code).toBe("P0001");
      expect((await champion(championId)).status).toBe("lost");
    });
  });

  // ---------------------------------------------------------------------------
  describe("end_employment / move_person (left the role, journey 6.4)", () => {
    it("ending the job closes the champion record", async () => {
      const agency = await newAccount(member);
      const person = await newPerson(member);
      const job = await newJob(person, agency);
      const claim = await roleFact(person, agency, true);
      const ch = expectData(await newChampion(member, person, agency, claim), "create_champion");

      expect((await member.rpc("end_employment", { p_employment_id: job, p_end_date: "2026-10-01" })).error).toBeNull();
      const row = await champion(ch);
      expect(row.status).toBe("lost");
      expect(row.lost_reason).toBe("Left the role");
      expect(await audited("employment", job, "end_date")).toBe(1);
      expect(await audited("champion", ch, "status")).toBe(2);
    }, 60_000);

    it("moving ends the old job, opens the new one elsewhere, and closes the old champion", async () => {
      const from = await newAccount(member);
      const to = await newAccount(member);
      const person = await newPerson(member);
      const job = await newJob(person, from);
      const claim = await roleFact(person, from, true);
      const ch = expectData(await newChampion(member, person, from, claim), "create_champion");

      const newJobId = expectData(
        await member.rpc("move_person", {
          p_from_employment_id: job,
          p_end_date: "2026-10-15",
          p_new_account_id: to,
          p_title: "Deputy chief",
        }),
        "move_person",
      );
      mine.employments.add(newJobId);

      const jobs = expectData(
        await member.from("employment").select("id, account_id, end_date, title").eq("person_id", person),
        "read jobs",
      );
      expect(jobs.find((j) => j.id === job)).toMatchObject({ end_date: "2026-10-15" });
      expect(jobs.find((j) => j.id === newJobId)).toMatchObject({ account_id: to, end_date: null, title: "Deputy chief" });
      expect(await champion(ch)).toMatchObject({ status: "lost", lost_reason: "Moved to another organisation" });
      expect(await audited("employment", newJobId)).toBe(1);
    }, 60_000);
  });

  // ---------------------------------------------------------------------------
  describe("set_employment_level (a level set by hand wins)", () => {
    it("a later ladder match returns false and leaves the hand-set level", async () => {
      const agency = await newAccount(member);
      const person = await newPerson(member);
      const job = await newJob(person, agency);

      const manual = await member.rpc("set_employment_level", { p_employment_id: job, p_level: "unit_lead", p_source: "manual" });
      expect(manual.error).toBeNull();
      expect(manual.data).toBe(true);
      expect(await audited("employment", job, "seniority_level")).toBe(1);

      const ladder = await member.rpc("set_employment_level", { p_employment_id: job, p_level: "operator", p_source: "ladder" });
      expect(ladder.error).toBeNull();
      expect(ladder.data).toBe(false);
      const row = expectData(
        await member.from("employment").select("seniority_level, seniority_source").eq("id", job).single(),
        "read job",
      );
      expect(row).toEqual({ seniority_level: "unit_lead", seniority_source: "manual" });
    }, 60_000);
  });

  // ---------------------------------------------------------------------------
  describe("rank ladders (draft → approved, one approved per country and type)", () => {
    const steps = [
      { rank_title: "Comandante-Geral", rank_title_en: "Commander-general", level: "agency_head" },
      { rank_title: "Capitão", aliases: ["Cap."], level: "unit_lead" },
      { rank_title: "Guarda", level: "operator" },
    ];
    const save = async (db: Db, ladderId: string | null, name: string) => {
      const res = await db.rpc("save_rank_ladder", {
        p_ladder_id: ladderId as string, // null creates a new draft; the generated type marks it as text
        p_country_code: "ZZ",
        p_agency_type: "corrections",
        p_name: name,
        p_steps: steps,
      });
      if (res.data) mine.ladders.add(res.data);
      return res;
    };
    const status = async (id: string) =>
      expectData(await member.from("rank_ladder").select("status").eq("id", id).single(), "read ladder").status;

    let first: string;
    let second: string;

    it("a member saves a draft with its ranks in order; audited", async () => {
      first = expectData(await save(member, null, `Ladder ${token()}`), "save_rank_ladder");
      expect(await status(first)).toBe("draft");
      const saved = expectData(
        await member.from("rank_ladder_step").select("sort_order, rank_title, aliases, level").eq("ladder_id", first).order("sort_order"),
        "read steps",
      );
      expect(saved.map((s) => s.rank_title)).toEqual(["Comandante-Geral", "Capitão", "Guarda"]);
      expect(saved[1]?.aliases).toEqual(["Cap."]);
      expect(await audited("rank_ladder", first)).toBe(1);
    });

    it("a member cannot approve (42501); an approver can; audited", async () => {
      expect((await member.rpc("approve_rank_ladder", { p_ladder_id: first })).error?.code).toBe("42501");
      expect((await approver.rpc("approve_rank_ladder", { p_ladder_id: first })).error).toBeNull();
      expect(await status(first)).toBe("approved");
      expect(await audited("rank_ladder", first, "status")).toBe(1);
    });

    it("approving a second ladder for the same country and type retires the first", async () => {
      second = expectData(await save(member, null, `Ladder ${token()}`), "save_rank_ladder");
      expect((await approver.rpc("approve_rank_ladder", { p_ladder_id: second })).error).toBeNull();
      expect(await status(second)).toBe("approved");
      expect(await status(first)).toBe("retired");
    });

    it("saving an approved ladder creates a new draft and leaves the approved one alone", async () => {
      const third = expectData(await save(member, second, `Ladder ${token()}`), "save_rank_ladder");
      expect(third).not.toBe(second);
      expect(await status(third)).toBe("draft");
      expect(await status(second)).toBe("approved");
    });
  });

  // ---------------------------------------------------------------------------
  describe("appearances, communities and the Champion profile", () => {
    let person: string;
    let other: string;
    let edition: string;
    let roleClaim: string;

    beforeAll(async () => {
      const agency = await newAccount(member);
      person = await newPerson(member);
      other = await newPerson(member);
      roleClaim = await roleFact(person, agency, true);
      const series = expectData(await member.rpc("create_event_series", { p_name: `Drone Expo ${token()}` }), "create_event_series");
      created.eventSeries.add(series);
      edition = expectData(
        await member.rpc("create_edition", { p_series_id: series, p_edition_label: "2026", p_start_date: "2026-06-10" }),
        "create_edition",
      );
      created.editions.add(edition);
    }, 60_000);

    it("refuses a proof fact about another person", async () => {
      const otherClaim = await roleFact(other, (await readClaim(member, roleClaim)).subject_account_id ?? "", false);
      const { error } = await member.rpc("add_appearance", {
        p_person_id: person,
        p_edition_id: edition,
        p_role: "speaker",
        p_evidence_claim_id: otherClaim,
      });
      expect(error?.code).toBe("P0001");
    });

    it("adds an appearance and a community membership; both audited", async () => {
      const appearance = expectData(
        await member.rpc("add_appearance", {
          p_person_id: person,
          p_edition_id: edition,
          p_role: "speaker",
          p_topic: "Drones as first responders",
          p_evidence_claim_id: roleClaim,
        }),
        "add_appearance",
      );
      mine.appearances.add(appearance);
      expect(await audited("event_appearance", appearance)).toBe(1);

      const community = expectData(
        await member.rpc("create_community", { p_name: `DFR Working Group ${token()}`, p_type: "working_group" }),
        "create_community",
      );
      mine.communities.add(community);
      expect(await audited("community", community)).toBe(1);
      const membership = expectData(
        await member.rpc("add_membership", { p_person_id: person, p_community_id: community, p_role: "chair", p_since: "2025-01-01" }),
        "add_membership",
      );
      mine.memberships.add(membership);
      expect(await audited("community_membership", membership)).toBe(1);
    });

    it("v_champion_profile returns the fact, the appearance and the membership", async () => {
      const rows = expectData(
        await member.from("v_champion_profile").select("item_kind, item_type, claim_id, value").eq("person_id", person),
        "read v_champion_profile",
      );
      expect(rows).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ item_kind: "fact", item_type: "person_role", claim_id: roleClaim }),
          expect.objectContaining({ item_kind: "appearance", item_type: "speaker", claim_id: roleClaim }),
          expect.objectContaining({ item_kind: "membership", item_type: "chair" }),
        ]),
      );
      expect(rows).toHaveLength(3);
    });
  });
});
