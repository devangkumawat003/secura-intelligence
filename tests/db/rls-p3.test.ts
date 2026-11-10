import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, loose, runDbTests, signInAs, type LooseDb } from "./helpers";

/**
 * G.6 / NFR-9 for the P3 data spine: anon reads nothing and calls no RPC;
 * a signed-in member reads every table and view but writes only through RPCs.
 */

const TABLES = [
  "source",
  "source_item",
  "account",
  "account_alias",
  "account_relationship",
  "account_dfr_profile",
  "suppression",
  "person",
  "person_email",
  "employment",
  "import_batch",
  "import_row",
  "event_series",
  "event_edition",
  "mention",
  "claim",
  "claim_evidence",
] as const;
const VIEWS = ["v_suppression_effective", "v_dfr_account_profile"] as const;

const ZERO = "00000000-0000-0000-0000-000000000000";
const RPCS: Record<string, Record<string, unknown>> = {
  add_source_item: {
    p_url: "https://rls.secura.invalid/x",
    p_normalized_url: "https://rls.secura.invalid/x",
    p_content_hash: "0".repeat(64),
    p_tier: "weak",
  },
  set_item_origin: { p_item_id: ZERO, p_origin_item_id: ZERO, p_derivation: "copy" },
  create_account: { p_kind: "agency", p_canonical_name: "RLS probe" },
  create_person: { p_full_name: "RLS probe", p_reason: "probe" },
  add_employment: { p_person_id: ZERO, p_account_id: ZERO },
  create_claim: { p_claim_type: "initiative", p_subject_account_id: ZERO },
  add_evidence: { p_claim_id: ZERO, p_source_item_id: ZERO, p_quote: "probe" },
  set_confidence_override: { p_claim_id: ZERO, p_override: "confirmed", p_reason: "probe" },
  set_dfr_profile: { p_account_id: ZERO, p_agency_type: "fire" },
  merge_account: { p_loser: ZERO, p_winner: ZERO, p_reason: "probe" },
  merge_person: { p_loser: ZERO, p_winner: ZERO, p_reason: "probe" },
};

describe.skipIf(!runDbTests)("P3 RLS and privileges (G.6)", () => {
  const anon = loose(anonClient());
  let member: LooseDb;

  beforeAll(async () => {
    member = loose(await signInAs("member"));
  }, 30_000);

  afterAll(() => cleanupRun(), 60_000);

  describe("anon", () => {
    it.each([...TABLES, ...VIEWS])("%s returns no rows", async (table) => {
      const { data, error } = await anon.from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });

    it.each(Object.keys(RPCS))("cannot call %s", async (fn) => {
      const { error } = await anon.rpc(fn, RPCS[fn]);
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });
  });

  describe("authenticated member", () => {
    it.each([...TABLES, ...VIEWS])("can select %s", async (table) => {
      const { data, error } = await member.from(table).select("*").limit(1);
      expect(error).toBeNull();
      expect(Array.isArray(data)).toBe(true);
    });

    it.each(TABLES)("cannot insert into %s directly", async (table) => {
      const { error } = await member.from(table).insert({});
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });

    it.each(TABLES)("cannot update %s directly", async (table) => {
      const { error } = await member.from(table).update({ created_at: new Date().toISOString() }).eq("created_at", "1900-01-01");
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });

    it.each(TABLES)("cannot delete from %s directly", async (table) => {
      const { error } = await member.from(table).delete().eq("created_at", "1900-01-01");
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });

    it("cannot call recompute_confidence()", async () => {
      const { error } = await member.rpc("recompute_confidence", { p_claim_id: ZERO });
      expect(error).not.toBeNull();
      expect(error?.code).toBe("42501");
    });
  });
});
