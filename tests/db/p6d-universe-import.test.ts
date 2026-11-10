import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  anonClient,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db,
  type LooseDb,
} from "./helpers";

/**
 * P6d universe import (owner decision 10, FR-SRC-8, migration
 * 20261030170000_p6d_universe_import.sql): RLS on import_batch / import_row
 * and the two views; rows are stored and matched against our agencies
 * (exact name → Matches, unknown → New, Never-blocked → Skipped, problem →
 * Invalid); approving creates the agency from the import row
 * (account.created_from_import_row_id, research_status not_researched, agency
 * type set) or links it (native name kept as a spelling); a row that looks
 * like one we have needs a reason; a second approve is refused (RPC and
 * unique index); everything is audited. Signed in as a member.
 *
 * The new RPCs and views are not in the generated types until the orchestrator
 * regenerates them, so this file calls them through the untyped client.
 */

const TABLES = ["import_batch", "import_row", "v_import_row", "v_import_batch"] as const;

const mine = { batches: new Set<string>(), blocks: new Set<string>() };

async function cleanupImports() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const batches = [...mine.batches];
  if (batches.length > 0) {
    const { data: rows, error } = await svc.from("import_row").select("id").in("batch_id", batches);
    if (error) throw new Error(`cleanup select import_row: ${error.message}`);
    const rowIds = ((rows ?? []) as { id: string }[]).map((r) => r.id);
    if (rowIds.length > 0) {
      // account → import_row and import_row → account point at each other: cut the first link.
      const { data: accts, error: aErr } = await svc.from("account").select("id").in("created_from_import_row_id", rowIds);
      if (aErr) throw new Error(`cleanup select account: ${aErr.message}`);
      for (const a of (accts ?? []) as { id: string }[]) created.accounts.add(a.id);
      const { error: uErr } = await svc.from("account").update({ created_from_import_row_id: null }).in("created_from_import_row_id", rowIds);
      if (uErr) throw new Error(`cleanup account link: ${uErr.message}`);
      await svc.from("audit_log").delete().in("entity_id", rowIds);
    }
    await svc.from("audit_log").delete().in("entity_id", batches);
    const { error: rErr } = await svc.from("import_row").delete().in("batch_id", batches);
    if (rErr) throw new Error(`cleanup import_row: ${rErr.message}`);
    const { error: bErr } = await svc.from("import_batch").delete().in("id", batches);
    if (bErr) throw new Error(`cleanup import_batch: ${bErr.message}`);
  }
  const blocks = [...mine.blocks];
  if (blocks.length > 0) {
    await svc.from("audit_log").delete().in("entity_id", blocks);
    const { error } = await svc.from("block_list").delete().in("id", blocks);
    if (error) throw new Error(`cleanup block_list: ${error.message}`);
  }
}

type Parsed = {
  name: string;
  country: string;
  agency_type: string | null;
  native_name: string | null;
  domain: string | null;
  region: string | null;
  source_list: string | null;
};
const parsed = (name: string, extra: Partial<Parsed> = {}): Parsed => ({
  name,
  country: "ZZ",
  agency_type: null,
  native_name: null,
  domain: null,
  region: null,
  source_list: "test list",
  ...extra,
});

type RowView = {
  id: string;
  row_number: number;
  status: string;
  preview_state: string;
  match_account_id: string | null;
  match_kind: string | null;
  account_id: string | null;
  block_strength: string | null;
};

describe.skipIf(!runDbTests)("P6d universe import", () => {
  let member: Db;
  let db: LooseDb;

  beforeAll(async () => {
    member = await signInAs("member");
    db = loose(member);
  }, 30_000);

  afterAll(async () => {
    await cleanupImports();
    await cleanupRun();
  }, 120_000);

  async function newBatch(): Promise<string> {
    const { data, error } = await db.rpc("create_import_batch", { p_file_name: `test-${token()}.csv`, p_import_kind: "agency_list" });
    if (error) throw new Error(`create_import_batch: ${error.message}`);
    const id = data as string;
    mine.batches.add(id);
    return id;
  }

  async function rowsOf(batchId: string): Promise<Map<number, RowView>> {
    const { data, error } = await db
      .from("v_import_row")
      .select("id, row_number, status, preview_state, match_account_id, match_kind, account_id, block_strength")
      .eq("batch_id", batchId);
    if (error) throw new Error(`read v_import_row: ${error.message}`);
    return new Map(((data ?? []) as RowView[]).map((r) => [r.row_number, r]));
  }

  const row = (rows: Map<number, RowView>, n: number): RowView => {
    const r = rows.get(n);
    if (!r) throw new Error(`row ${n} missing`);
    return r;
  };

  async function audited(table: string, entityId: string, field?: string): Promise<number> {
    let q = serviceClient().from("audit_log").select("id").eq("entity_table", table).eq("entity_id", entityId);
    if (field) q = q.eq("field", field);
    return expectData(await q, "read audit_log").length;
  }

  // ---------------------------------------------------------------------------
  describe("RLS", () => {
    it.each(TABLES)("anon cannot read %s", async (table) => {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });

    it.each(TABLES)("a signed-in member can read %s", async (table) => {
      const { error } = await db.from(table).select("*").limit(1);
      expect(error).toBeNull();
    });

    it("anon cannot call the import RPCs", async () => {
      const { error } = await loose(anonClient()).rpc("create_import_batch", { p_file_name: "x.csv" });
      expect(error).not.toBeNull();
    });

    it("a member cannot write import_row directly", async () => {
      const batchId = await newBatch();
      const { error } = await db.from("import_row").insert({ batch_id: batchId, row_number: 2, raw: {} });
      expect(error).not.toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  describe("upload, check, approve", () => {
    let batchId: string;
    let existingId: string;
    let otherId: string;
    let existingName: string;
    let otherName: string;
    let newName: string;
    let neverName: string;

    beforeAll(async () => {
      existingName = `Agency ${token()}`;
      otherName = `Agency ${token()}`;
      newName = `Brigade ${token()}`;
      neverName = `Agency ${token()}`;
      existingId = await newAccount(member, { name: existingName, country: "ZZ" });
      otherId = await newAccount(member, { name: otherName, country: "ZZ" });

      const { data: blockId, error: bErr } = await db.rpc("block_thing", {
        p_target_kind: "name_spelling",
        p_strength: "never",
        p_reason: "not_relevant",
        p_entity_kind: "account",
        p_text: neverName,
      });
      if (bErr) throw new Error(`block_thing: ${bErr.message}`);
      mine.blocks.add(blockId as string);

      batchId = await newBatch();
      const rows = [
        { row_number: 2, raw: { name: existingName, country: "ZZ" }, parsed: parsed(existingName, { native_name: `Nativo ${token()}` }), error: null },
        { row_number: 3, raw: { name: newName, country: "ZZ" }, parsed: parsed(newName, { agency_type: "fire", region: "Testland" }), error: null },
        { row_number: 4, raw: { name: "", country: "Belgium" }, parsed: null, error: "The name is empty." },
        { row_number: 5, raw: { name: neverName, country: "ZZ" }, parsed: parsed(neverName), error: null },
        { row_number: 6, raw: { name: otherName, country: "ZZ" }, parsed: parsed(otherName), error: null },
      ];
      const { data: added, error } = await db.rpc("add_import_rows", { p_batch_id: batchId, p_rows: rows });
      if (error) throw new Error(`add_import_rows: ${error.message}`);
      expect(added).toBe(5);
    }, 60_000);

    it("checks every row: Matches, New, Invalid, Never-blocked skipped", async () => {
      const { data: left, error } = await db.rpc("check_import_rows", { p_batch_id: batchId });
      expect(error).toBeNull();
      expect(left).toBe(0);

      const rows = await rowsOf(batchId);
      expect(row(rows, 2)).toMatchObject({ preview_state: "matched", match_account_id: existingId, match_kind: "name" });
      expect(row(rows, 3)).toMatchObject({ preview_state: "new", match_account_id: null });
      expect(row(rows, 4)).toMatchObject({ preview_state: "invalid" });
      expect(row(rows, 5)).toMatchObject({ preview_state: "skipped", block_strength: "never" });
      expect(row(rows, 6)).toMatchObject({ preview_state: "matched", match_account_id: otherId });

      const batch = expectData(await db.from("import_batch").select("status, row_count").eq("id", batchId).single(), "read batch");
      expect(batch).toMatchObject({ status: "previewed", row_count: 5 });
    });

    it("adding rows after the check is refused", async () => {
      const { error } = await db.rpc("add_import_rows", {
        p_batch_id: batchId,
        p_rows: [{ row_number: 9, raw: {}, parsed: parsed("Late"), error: null }],
      });
      expect(error).not.toBeNull();
    });

    it("New on a matching row needs a reason", async () => {
      const rows = await rowsOf(batchId);
      const { error } = await db.rpc("decide_import_row", { p_row_id: row(rows, 6).id, p_decision: "new" });
      expect(error?.hint).toBe("reason_needed");
    });

    it("an invalid row cannot be decided", async () => {
      const rows = await rowsOf(batchId);
      const { error } = await db.rpc("decide_import_row", { p_row_id: row(rows, 4).id, p_decision: "new" });
      expect(error?.hint).toBe("invalid_row");
    });

    it("approving a selection creates New rows from the import row and links Matches", async () => {
      const rows = await rowsOf(batchId);
      const selection = [row(rows, 2).id, row(rows, 3).id];
      const { data, error } = await db.rpc("approve_import_rows", { p_batch_id: batchId, p_row_ids: selection });
      expect(error).toBeNull();
      expect((data as unknown[])[0]).toMatchObject({ added: 1, matched: 1, to_review: 0, remaining: 0 });

      const after = await rowsOf(batchId);
      const added = row(after, 3);
      expect(added.preview_state).toBe("added");
      expect(added.account_id).not.toBeNull();
      const accountId = added.account_id as string; // checked just above
      created.accounts.add(accountId);

      const account = expectData(
        await db.from("account").select("canonical_name, kind, country_code, region, created_from_import_row_id, research_status").eq("id", accountId).single(),
        "read account",
      );
      expect(account).toMatchObject({
        canonical_name: newName,
        kind: "agency",
        country_code: "ZZ",
        region: "Testland",
        created_from_import_row_id: added.id,
        research_status: "not_researched",
      });
      const profile = expectData(await db.from("account_dfr_profile").select("agency_type").eq("account_id", accountId).single(), "read profile");
      expect(profile.agency_type).toBe("fire");

      const linked = row(after, 2);
      expect(linked).toMatchObject({ preview_state: "linked", account_id: existingId });
      const aliases = expectData(await db.from("account_alias").select("alias_type").eq("account_id", existingId), "read aliases");
      expect(aliases.map((a) => a.alias_type)).toContain("native");
    });

    it("a second approve of the same row is refused", async () => {
      const rows = await rowsOf(batchId);
      const added = row(rows, 3);
      const { error } = await db.rpc("decide_import_row", { p_row_id: added.id, p_decision: "new" });
      expect(error?.hint).toBe("already_decided");

      // Even straight through create_account, one import row makes one account.
      const { error: direct } = await member.rpc("create_account", {
        p_kind: "agency",
        p_canonical_name: `Copy ${token()}`,
        p_country_code: "ZZ",
        p_import_row_id: added.id,
      });
      expect(direct).not.toBeNull();

      // Bulk approve skips decided rows.
      const { data } = await db.rpc("approve_import_rows", { p_batch_id: batchId, p_row_ids: [added.id] });
      expect((data as unknown[])[0]).toMatchObject({ added: 0, matched: 0, remaining: 0 });
    });

    it("New with a reason creates the agency; then the import is finished", async () => {
      const rows = await rowsOf(batchId);
      const r6 = row(rows, 6);
      const { data, error } = await db.rpc("decide_import_row", {
        p_row_id: r6.id,
        p_decision: "new",
        p_reason: "a different agency with the same name",
      });
      expect(error).toBeNull();
      created.accounts.add(data as string);
      expect(data).not.toBe(otherId);

      const batch = expectData(
        await db.from("v_import_batch").select("status, added, linked, skipped, invalid, open_new, open_matched, open_review").eq("id", batchId).single(),
        "read v_import_batch",
      );
      expect(batch).toMatchObject({ status: "approved", added: 2, linked: 1, skipped: 1, invalid: 1, open_new: 0, open_matched: 0, open_review: 0 });
    });

    it("every step is audited", async () => {
      const rows = await rowsOf(batchId);
      expect(await audited("import_batch", batchId)).toBeGreaterThanOrEqual(3); // created, rows added, checked
      expect(await audited("import_row", row(rows, 3).id, "decision")).toBe(1);
      expect(await audited("import_row", row(rows, 2).id, "decision")).toBe(1);
      const accountId = row(rows, 3).account_id as string; // set by the approve above
      expect(await audited("account", accountId)).toBeGreaterThanOrEqual(1);
      const reasoned = expectData(
        await serviceClient().from("audit_log").select("reason").eq("entity_table", "import_row").eq("entity_id", row(rows, 6).id),
        "read audit reason",
      );
      expect(reasoned.map((a) => a.reason)).toContain("a different agency with the same name");
    });
  });

  // ---------------------------------------------------------------------------
  describe("skip and discard", () => {
    it("Skip decides a row without a record; a thrown-away import takes no more decisions", async () => {
      const batchId = await newBatch();
      const a = `Brigade ${token()}`;
      const b = `Brigade ${token()}`;
      const { error: addErr } = await db.rpc("add_import_rows", {
        p_batch_id: batchId,
        p_rows: [
          { row_number: 2, raw: { name: a }, parsed: parsed(a), error: null },
          { row_number: 3, raw: { name: b }, parsed: parsed(b), error: null },
        ],
      });
      expect(addErr).toBeNull();
      await db.rpc("check_import_rows", { p_batch_id: batchId });
      const rows = await rowsOf(batchId);

      const { error: skipErr } = await db.rpc("decide_import_row", { p_row_id: row(rows, 2).id, p_decision: "skip" });
      expect(skipErr).toBeNull();
      expect((await rowsOf(batchId)).get(2)).toMatchObject({ preview_state: "skipped", account_id: null });

      const { error: discardErr } = await db.rpc("discard_import_batch", { p_batch_id: batchId, p_reason: "wrong file" });
      expect(discardErr).toBeNull();
      const { error: lateErr } = await db.rpc("decide_import_row", { p_row_id: row(rows, 3).id, p_decision: "new" });
      expect(lateErr).not.toBeNull();
      expect(await audited("import_batch", batchId, "status")).toBe(1);
    });
  });
});
