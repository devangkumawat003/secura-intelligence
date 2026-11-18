import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addEvidence,
  addItem,
  addMention,
  cleanupRun,
  dateFact,
  created,
  expectData,
  loose,
  newAccount,
  newClaim,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db,
  type Role,
} from "./helpers";

/**
 * P3 write RPCs and the G.4 rules they enforce (FR-SRC-5/6, FR-ACCT-6/7/9,
 * FR-SIG-1/2/3, 9.1–9.4, FR-UNIV-3). Signed in as a member unless stated.
 */

function jwtRole(db: Db): Promise<string | undefined> {
  return db.auth.getSession().then(({ data }) => {
    const payload = (data.session?.access_token ?? "").split(".")[1] ?? "";
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString() || "{}") as { user_role?: string };
    return claims.user_role;
  });
}

describe.skipIf(!runDbTests)("P3 RPC behaviour", () => {
  let member: Db;
  let lead: Db;

  beforeAll(async () => {
    member = await signInAs("member");
    lead = await signInAs("approver");
  }, 30_000);

  afterAll(() => cleanupRun(), 120_000);

  it.each<Role>(["member", "approver"])("the access token hook puts user_role=%s in the JWT", async (role) => {
    expect(await jwtRole(await signInAs(role))).toBe(role);
  });

  describe("add_source_item (FR-SRC-5)", () => {
    it("same URL + same hash → same item, created=false the second time", async () => {
      const first = await addItem(member, "idem/page", "strong", "v1");
      const again = await addItem(member, "idem/page", "strong", "v1");
      expect(first.created).toBe(true);
      expect(again).toEqual({ item_id: first.item_id, created: false });
    });

    it("same URL + new hash → new item that supersedes the first", async () => {
      const first = await addItem(member, "supersede/page", "strong", "v1");
      const second = await addItem(member, "supersede/page", "strong", "v2");
      expect(second.created).toBe(true);
      expect(second.item_id).not.toBe(first.item_id);
      const row = expectData(
        await member.from("source_item").select("supersedes_item_id").eq("id", second.item_id).single(),
        "read item",
      );
      expect(row.supersedes_item_id).toBe(first.item_id);
    });
  });

  describe("set_item_origin (FR-SRC-6, G.4 origin root)", () => {
    it("copy of a root is accepted", async () => {
      const root = await addItem(member, "origin1/root", "strong");
      const copy = await addItem(member, "origin1/copy", "weak");
      const { error } = await member.rpc("set_item_origin", {
        p_item_id: copy.item_id,
        p_origin_item_id: root.item_id,
        p_derivation: "copy",
      });
      expect(error).toBeNull();
      const row = expectData(
        await member.from("source_item").select("origin_item_id, derivation").eq("id", copy.item_id).single(),
        "read copy",
      );
      expect(row).toEqual({ origin_item_id: root.item_id, derivation: "copy" });
    });

    it("copy of a copy is rejected", async () => {
      const root = await addItem(member, "origin2/root", "strong");
      const copy = await addItem(member, "origin2/copy", "weak");
      const copy2 = await addItem(member, "origin2/copy2", "weak");
      await member.rpc("set_item_origin", { p_item_id: copy.item_id, p_origin_item_id: root.item_id, p_derivation: "copy" });
      const { error } = await member.rpc("set_item_origin", {
        p_item_id: copy2.item_id,
        p_origin_item_id: copy.item_id,
        p_derivation: "translation",
      });
      expect(error?.message).toMatch(/root original/);
    });

    it("marking a root that already has copies is rejected", async () => {
      const root = await addItem(member, "origin3/root", "strong");
      const copy = await addItem(member, "origin3/copy", "weak");
      const other = await addItem(member, "origin3/other", "strong");
      await member.rpc("set_item_origin", { p_item_id: copy.item_id, p_origin_item_id: root.item_id, p_derivation: "copy" });
      const { error } = await member.rpc("set_item_origin", {
        p_item_id: root.item_id,
        p_origin_item_id: other.item_id,
        p_derivation: "summary",
      });
      expect(error?.message).toMatch(/other pages copy this item/);
    });

    it("a derivation is required", async () => {
      const root = await addItem(member, "origin4/root", "strong");
      const copy = await addItem(member, "origin4/copy", "weak");
      const { error } = await member.rpc("set_item_origin", {
        p_item_id: copy.item_id,
        p_origin_item_id: root.item_id,
        p_derivation: null as unknown as string,
      });
      expect(error?.code).toBe("23514");
    });
  });

  describe("create_account (FR-ACCT-7/9)", () => {
    it("a member cannot create an account without a mention or import row", async () => {
      const { error } = await member.rpc("create_account", {
        p_kind: "agency",
        p_canonical_name: `Agency ${token()}`,
        p_country_code: "ZZ",
        p_reason: "I just know it exists",
      });
      expect(error?.code).toBe("42501");
    });

    it("from a mention: canonical + as_written aliases, mention resolved as created", async () => {
      const name = `Polizei ${token()}`;
      const rawText = `${name} (Dock unit)`;
      const item = await addItem(member, "acct/mention", "strong");
      const mention = await addMention(item.item_id, rawText);
      const id = expectData(
        await member.rpc("create_account", {
          p_kind: "agency",
          p_canonical_name: name,
          p_country_code: "ZZ",
          p_mention_id: mention,
        }),
        "create_account",
      );
      created.accounts.add(id);

      const aliases = expectData(
        await member.from("account_alias").select("alias, alias_type").eq("account_id", id),
        "aliases",
      );
      expect(aliases).toHaveLength(2);
      expect(aliases).toContainEqual({ alias: name, alias_type: "canonical" });
      expect(aliases).toContainEqual({ alias: rawText, alias_type: "as_written" });

      const m = expectData(
        await member.from("mention").select("resolution, resolved_account_id").eq("id", mention).single(),
        "mention",
      );
      expect(m).toEqual({ resolution: "created", resolved_account_id: id });

      const acct = expectData(await member.from("account").select("created_from_item_id").eq("id", id).single(), "acct");
      expect(acct.created_from_item_id).toBe(item.item_id);
    });

    it("a very similar name in the same country needs a reason (strong_match), then is audited", async () => {
      const base = `Policia Municipal ${token()}`;
      await newAccount(member, { name: base, country: "ZZ" });

      const item = await addItem(member, "acct/similar", "strong");
      const similar = `${base}.`;
      const mention1 = await addMention(item.item_id, similar);
      const refused = await member.rpc("create_account", {
        p_kind: "agency",
        p_canonical_name: similar,
        p_country_code: "ZZ",
        p_mention_id: mention1,
      });
      expect(refused.error?.hint).toBe("strong_match");

      const reason = "Different agency: municipal vs state police";
      const id = expectData(
        await member.rpc("create_account", {
          p_kind: "agency",
          p_canonical_name: similar,
          p_country_code: "ZZ",
          p_mention_id: mention1,
          p_reason: reason,
        }),
        "create_account with reason",
      );
      created.accounts.add(id);

      const audit = expectData(
        await lead.from("audit_log").select("reason, entity_table").eq("entity_table", "account").eq("entity_id", id),
        "audit",
      );
      expect(audit).toEqual([{ reason, entity_table: "account" }]);
    });
  });

  describe("claims, evidence and confidence (9.1, 9.2, FR-SIG-3)", () => {
    let account: string;
    beforeAll(async () => {
      account = await newAccount(member);
    }, 30_000);

    it("Strong → likely; + Primary → confirmed", async () => {
      const claim = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: account });
      expect((await readClaim(member, claim)).confidence).toBe("single_weak_source");
      const strong = await addItem(member, "conf/strong", "strong");
      await addEvidence(member, claim, strong.item_id);
      expect((await readClaim(member, claim)).confidence).toBe("likely");
      const primary = await addItem(member, "conf/primary", "primary");
      await addEvidence(member, claim, primary.item_id);
      expect((await readClaim(member, claim)).confidence).toBe("verified");
    });

    it("a member cannot override confidence; a lead can, with a reason", async () => {
      const claim = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: account });
      const byMember = await member.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "verified",
        p_reason: "I called them",
      });
      expect(byMember.error?.code).toBe("42501");

      const noReason = await lead.rpc("set_confidence_override", { p_claim_id: claim, p_override: "verified" });
      expect(noReason.error).not.toBeNull();

      const ok = await lead.rpc("set_confidence_override", {
        p_claim_id: claim,
        p_override: "verified",
        p_reason: "Confirmed by phone with the unit",
      });
      expect(ok.error).toBeNull();
      const row = await readClaim(member, claim);
      expect(row).toMatchObject({ confidence: "single_weak_source", confidence_override: "verified" });
    });

    it("a stage claim without a stage is rejected", async () => {
      const { error } = await member.rpc("create_claim", { p_claim_type: "stage", p_subject_account_id: account });
      expect(error?.code).toBe("23514");
    });

    it("a claim with no subject is rejected", async () => {
      const { error } = await member.rpc("create_claim", { p_claim_type: "initiative" });
      expect(error?.code).toBe("23514");
    });

    it("claim_key = account|dfr|type|YYYY-MM (9.4)", async () => {
      const claim = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "pilot",
        p_subject_account_id: account,
      });
      expect((await readClaim(member, claim)).claim_key).toBeNull(); // no stated date, no key
      const page = (await addItem(member, "key/page", "strong")).item_id;
      await addEvidence(member, claim, page);
      await dateFact(member, claim, page, "2026-03-17", "17 March 2026");
      expect((await readClaim(member, claim)).claim_key).toBe(`${account}|dfr|stage|2026-03`);
    });
  });

  describe("set_dfr_profile and v_dfr_account_profile (FR-UNIV-2/3, 9.3)", () => {
    it("is refused on a system integrator", async () => {
      const si = await newAccount(member, { kind: "si" });
      const { error } = await member.rpc("set_dfr_profile", { p_account_id: si, p_agency_type: "police_local" });
      expect(error?.message).toMatch(/only for agencies/);
    });

    it("works on an agency; the view shows the most recent Confirmed stage", async () => {
      const agency = await newAccount(member);
      const set = await member.rpc("set_dfr_profile", {
        p_account_id: agency,
        p_agency_type: "police_local",
        p_size_band: "local",
      });
      expect(set.error).toBeNull();

      const ended = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "ended",
        p_subject_account_id: agency,
      });
      const endedPage = (await addItem(member, "stage/ended", "primary")).item_id;
      await addEvidence(member, ended, endedPage);
      await dateFact(member, ended, endedPage, "2024-05-10", "10 May 2024");
      const deployed = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "deployed",
        p_subject_account_id: agency,
      });
      const deployedPage = (await addItem(member, "stage/deployed", "primary")).item_id;
      await addEvidence(member, deployed, deployedPage);
      await dateFact(member, deployed, deployedPage, "2026-06-01", "1 June 2026");
      // A newer stage claim that is only Likely does not move the stage.
      const unconfirmed = await newClaim(member, {
        p_claim_type: "stage",
        p_stage: "expanded",
        p_subject_account_id: agency,
      });
      const expandedPage = (await addItem(member, "stage/expanded", "strong")).item_id;
      await addEvidence(member, unconfirmed, expandedPage);
      await dateFact(member, unconfirmed, expandedPage, "2026-09-01", "1 September 2026");

      const row = expectData(
        await member
          .from("v_dfr_account_profile")
          .select("stage, anchor_claim_id, agency_type, size_band, claim_count")
          .eq("account_id", agency)
          .single(),
        "view",
      );
      expect(row).toMatchObject({
        stage: "deployed",
        anchor_claim_id: deployed,
        agency_type: "police_local",
        size_band: "local",
        claim_count: 3,
      });
    });
  });

  describe("merge_account (FR-ACCT-6, G.5)", () => {
    it("a member cannot merge; a lead can and every claim follows the winner", async () => {
      const winner = await newAccount(member);
      const loser = await newAccount(member);
      const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: loser });

      const byMember = await member.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "dup" });
      expect(byMember.error?.code).toBe("42501");

      const byLead = await lead.rpc("merge_account", { p_loser: loser, p_winner: winner, p_reason: "Same agency" });
      expect(byLead.error).toBeNull();

      const loserRow = expectData(await member.from("account").select("merged_into_id").eq("id", loser).single(), "loser");
      expect(loserRow.merged_into_id).toBe(winner);
      expect((await readClaim(member, claim)).subject_account_id).toBe(winner);

      const inView = expectData(
        await member.from("v_dfr_account_profile").select("account_id").in("account_id", [loser, winner]),
        "view",
      );
      expect(inView.map((r) => r.account_id)).toEqual([winner]);
    });
  });

  describe("employment (G.4 no overlap, one current job per account)", () => {
    let person: string;
    let account: string;

    beforeAll(async () => {
      account = await newAccount(member);
      person = expectData(
        await member.rpc("create_person", { p_full_name: `Chief ${token()}`, p_reason: "named on agency site" }),
        "create_person",
      );
      created.persons.add(person);
      // A finished job, written with the service key (no RPC ends a job in P3).
      expectData(
        await serviceClient()
          .from("employment")
          .insert({
            person_id: person,
            account_id: account,
            title: "Captain",
            start_date: "2015-01-01",
            end_date: "2018-12-31",
          })
          .select("id")
          .single(),
        "seed ended job",
      );
    }, 30_000);

    it("an overlapping job with the same title is rejected", async () => {
      const { error } = await member.rpc("add_employment", {
        p_person_id: person,
        p_account_id: account,
        p_title: "Captain",
        p_start_date: "2017-06-01",
      });
      expect(error?.code).toBe("23P01");
    });

    it("a non-overlapping current job is accepted; a second current job at the same account is not", async () => {
      const first = await member.rpc("add_employment", {
        p_person_id: person,
        p_account_id: account,
        p_title: "Captain",
        p_start_date: "2019-01-01",
      });
      expect(first.error).toBeNull();
      const second = await member.rpc("add_employment", {
        p_person_id: person,
        p_account_id: account,
        p_title: "Drone programme lead",
        p_start_date: "2023-01-01",
      });
      expect(second.error?.code).toBe("23505");
    });
  });

  it("recompute_confidence() is not callable by a signed-in user", async () => {
    const { error } = await loose(member).rpc("recompute_confidence", {
      p_claim_id: "00000000-0000-0000-0000-000000000000",
    });
    expect(error?.code).toBe("42501");
  });
});
