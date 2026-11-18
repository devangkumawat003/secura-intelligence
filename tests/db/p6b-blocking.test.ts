import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { blockDomain, blockNorm } from "@/modules/blocking";
import {
  addEvidence,
  addItem,
  anonClient,
  cleanupRun,
  created,
  expectData,
  fakeHash,
  loose,
  newAccount,
  newClaim,
  newPerson,
  readClaim,
  RUN_ID,
  runDbTests,
  serviceClient,
  signInAs,
  testUrl,
  token,
  userIdOf,
  type Db,
} from "./helpers";

/**
 * P6b blocking (owner decision 6, S-local-8): RLS on block_list / block_hit /
 * v_came_back; Never drops a name silently (counted), Block drops it and
 * waits in To do › Came back; let through / keep blocked / unblock; one
 * active block per thing (re-blocking changes the strength); website blocks
 * (Never refuses the page, Block saves it plus a card, subdomains match); a
 * blocked person cannot become a champion; an account block catches an
 * auto-link through an alias. Every change is audited. Signed in as a member.
 */

const TABLES = ["block_list", "block_hit", "v_came_back"] as const;

/** Rows the shared cleanup does not know about. */
const mine = { blocks: new Set<string>(), employments: new Set<string>() };

async function cleanupBlocking() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const blocks = [...mine.blocks];
  if (blocks.length > 0) {
    const { data: hits, error: hitErr } = await svc.from("block_hit").select("id").in("block_id", blocks);
    if (hitErr) throw new Error(`cleanup select block_hit: ${hitErr.message}`);
    const hitIds = ((hits ?? []) as { id: string }[]).map((h) => h.id);
    const auditIds = [...blocks, ...hitIds];
    const { error: auditErr } = await svc.from("audit_log").delete().in("entity_id", auditIds);
    if (auditErr) throw new Error(`cleanup audit_log: ${auditErr.message}`);
    const { error: mErr } = await svc.from("mention").update({ blocked_by_id: null }).in("blocked_by_id", blocks);
    if (mErr) throw new Error(`cleanup mention.blocked_by_id: ${mErr.message}`);
    const { error: hErr } = await svc.from("block_hit").delete().in("block_id", blocks);
    if (hErr) throw new Error(`cleanup block_hit: ${hErr.message}`);
    const { error: bErr } = await svc.from("block_list").delete().in("id", blocks);
    if (bErr) throw new Error(`cleanup block_list: ${bErr.message}`);
  }
  if (mine.employments.size > 0) {
    await svc.from("audit_log").delete().in("entity_id", [...mine.employments]);
  }
}

describe.skipIf(!runDbTests)("P6b blocking", () => {
  let member: Db;
  let memberId: string;

  beforeAll(async () => {
    member = await signInAs("member");
    memberId = await userIdOf("member");
  }, 30_000);

  afterAll(async () => {
    await cleanupBlocking();
    await cleanupRun();
  }, 120_000);

  // --- builders ---------------------------------------------------------------

  type BlockArgs = {
    kind: "person" | "account" | "name_spelling" | "website";
    strength: "block" | "never";
    reason?: string;
    personId?: string;
    accountId?: string;
    entityKind?: "account" | "person" | "event";
    text?: string;
  };

  async function block(a: BlockArgs): Promise<string> {
    const id = expectData(
      await member.rpc("block_thing", {
        p_target_kind: a.kind,
        p_strength: a.strength,
        p_reason: a.reason ?? "not_relevant",
        p_note: "test",
        p_person_id: a.personId,
        p_account_id: a.accountId,
        p_entity_kind: a.entityKind,
        p_text: a.text,
      }),
      "block_thing",
    );
    mine.blocks.add(id);
    return id;
  }

  async function mention(kind: "account" | "person", text: string, itemId?: string) {
    const item = itemId ?? (await addItem(member, `p6b/m/${token()}`, "strong")).item_id;
    const rows = expectData(
      await member.rpc("add_mention", { p_entity_kind: kind, p_raw_text: text, p_source_item_id: item }),
      "add_mention",
    );
    const row = rows[0];
    if (!row) throw new Error("add_mention: no row");
    created.mentions.add(row.mention_id);
    return { ...row, itemId: item };
  }

  async function mentionRow(id: string) {
    return expectData(
      await member.from("mention").select("resolution, blocked_by_id").eq("id", id).single(),
      "read mention",
    );
  }

  async function blockRow(id: string) {
    return expectData(
      await member.from("block_list").select("strength, hit_count, undone_at, undone_by, key_norm").eq("id", id).single(),
      "read block_list",
    );
  }

  async function hitsOf(blockId: string) {
    return expectData(await member.from("block_hit").select("id, status, mention_id, source_item_id").eq("block_id", blockId), "read block_hit");
  }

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
      const { error } = await loose(member).from(table).select("*").limit(1);
      expect(error).toBeNull();
    });

    it("a member cannot write block_list directly", async () => {
      const { error } = await loose(member)
        .from("block_list")
        .insert({ target_kind: "website", strength: "never", key_norm: "x.invalid", label: "x", reason: "other", blocked_by: memberId });
      expect(error).not.toBeNull();
    });
  });

  // ---------------------------------------------------------------------------
  describe("key parity (TS twins of f_block_norm / f_block_domain)", () => {
    const names = ["GRT Drones Ltd", "  GRT   Drones\tLtd  ", "Polícia Judiciária", "ÉCOLE  Nationale", "São Paulo\n Police", "\tTabbed"];
    const urls = ["https://www.Example.com/path?q=1", "http://news.grt.pt:8080/a", "grt.pt", "www.grt.pt/about", "  HTTPS://WWW.GRT.PT  "];

    it.each(names)("f_block_norm(%j)", async (text) => {
      const { data, error } = await member.rpc("f_block_norm", { p_text: text });
      expect(error).toBeNull();
      expect(data).toBe(blockNorm(text));
    });

    it.each(urls)("f_block_domain(%j)", async (text) => {
      const { data, error } = await member.rpc("f_block_domain", { p_text: text });
      expect(error).toBeNull();
      expect(data).toBe(blockDomain(text));
    });
  });

  // ---------------------------------------------------------------------------
  describe("name spellings", () => {
    it("Never: stored as dismissed with blocked_by_id, no Came back card, counted, audited", async () => {
      const name = `Rival Drones ${token()}`;
      const id = await block({ kind: "name_spelling", strength: "never", entityKind: "account", text: name, reason: "competitor" });
      expect(await audited("block_list", id, "strength")).toBe(1);

      const m = await mention("account", `  ${name.toUpperCase()} `);
      expect(m.resolution).toBe("dismissed");
      expect((await mentionRow(m.mention_id)).blocked_by_id).toBe(id);
      expect(await hitsOf(id)).toHaveLength(0);
      expect((await blockRow(id)).hit_count).toBe(1);
      expect(await audited("mention", m.mention_id)).toBeGreaterThan(0);
    });

    it("Block: dismissed plus a waiting card in v_came_back and in nav_counts", async () => {
      const name = `Soft Block ${token()}`;
      const id = await block({ kind: "name_spelling", strength: "block", entityKind: "person", text: name });
      const m = await mention("person", name);
      expect(m.resolution).toBe("dismissed");
      const hits = await hitsOf(id);
      expect(hits).toHaveLength(1);
      expect(hits[0]?.status).toBe("waiting");
      expect(hits[0]?.mention_id).toBe(m.mention_id);

      const view = expectData(await member.from("v_came_back").select("hit_id, raw_text, label").eq("block_id", id), "v_came_back");
      expect(view).toHaveLength(1);
      expect(view[0]?.raw_text).toBe(name);
      const counts = expectData(await member.rpc("nav_counts_live"), "nav_counts") as { came_back: number };
      expect(counts.came_back).toBeGreaterThanOrEqual(1);
    });

    it("let_through sends the name to Match names; kept_blocked keeps it dismissed; both audited", async () => {
      const name = `Decide ${token()}`;
      const id = await block({ kind: "name_spelling", strength: "block", entityKind: "account", text: name });
      const a = await mention("account", name);
      const b = await mention("account", name);
      const hits = await hitsOf(id);
      const hitA = hits.find((h) => h.mention_id === a.mention_id);
      const hitB = hits.find((h) => h.mention_id === b.mention_id);
      if (!hitA || !hitB) throw new Error("hits missing");

      expect((await member.rpc("decide_block_hit", { p_hit_id: hitA.id, p_decision: "let_through" })).error).toBeNull();
      const ma = await mentionRow(a.mention_id);
      expect(ma.resolution).toBe("review");
      expect(ma.blocked_by_id).toBeNull();
      expect(await audited("block_hit", hitA.id, "status")).toBe(1);

      expect((await member.rpc("decide_block_hit", { p_hit_id: hitB.id, p_decision: "kept_blocked" })).error).toBeNull();
      expect((await mentionRow(b.mention_id)).resolution).toBe("dismissed");
      expect(await audited("block_hit", hitB.id, "status")).toBe(1);

      const again = await member.rpc("decide_block_hit", { p_hit_id: hitB.id, p_decision: "let_through" });
      expect(again.error?.code).toBe("P0002");
      const gone = expectData(await member.from("v_came_back").select("hit_id").eq("block_id", id), "v_came_back");
      expect(gone).toHaveLength(0);
    });

    it("unblock lets the waiting cards through and stamps undone, audited; twice is refused", async () => {
      const name = `Unblock ${token()}`;
      const id = await block({ kind: "name_spelling", strength: "block", entityKind: "account", text: name });
      const a = await mention("account", name);
      const b = await mention("account", name);

      expect((await member.rpc("unblock", { p_block_id: id, p_note: "changed my mind" })).error).toBeNull();
      const row = await blockRow(id);
      expect(row.undone_at).not.toBeNull();
      expect(row.undone_by).toBe(memberId);
      for (const h of await hitsOf(id)) expect(h.status).toBe("let_through");
      expect((await mentionRow(a.mention_id)).resolution).toBe("review");
      expect((await mentionRow(b.mention_id)).resolution).toBe("review");
      expect(await audited("block_list", id, "undone")).toBe(1);

      expect((await member.rpc("unblock", { p_block_id: id })).error?.code).toBe("P0002");
      // No longer blocked: a new mention is not dismissed.
      expect((await mention("account", name)).resolution).not.toBe("dismissed");
    });

    it("re-blocking the same thing changes the strength (one active row), audited", async () => {
      const name = `Twice ${token()}`;
      const first = await block({ kind: "name_spelling", strength: "block", entityKind: "account", text: name });
      const second = await block({ kind: "name_spelling", strength: "never", entityKind: "account", text: `  ${name}` });
      expect(second).toBe(first);
      expect((await blockRow(first)).strength).toBe("never");
      const active = expectData(
        await member.from("block_list").select("id").is("undone_at", null).eq("target_kind", "name_spelling").eq("key_norm", blockNorm(name) ?? ""),
        "active blocks",
      );
      expect(active).toHaveLength(1);
      expect(await audited("block_list", first, "strength")).toBe(2);
    });
  });

  // ---------------------------------------------------------------------------
  describe("websites", () => {
    const domain = `blk-${RUN_ID}.secura.invalid`;
    const save = (path: string) =>
      member.rpc("add_source_item", {
        p_url: `https://news.${domain}/${path}`, // a subdomain of the blocked site
        p_normalized_url: testUrl(`p6b/web/${path}`), // under this run's prefix, so cleanup finds it
        p_content_hash: fakeHash(`web-${path}`),
        p_tier: "weak",
      });

    it("Never refuses the page with hint website_never; Block saves it plus a Came back card", async () => {
      const id = await block({ kind: "website", strength: "never", text: `https://www.${domain}/about`, reason: "competitor" });
      expect((await blockRow(id)).key_norm).toBe(domain);

      const refused = await save("a");
      expect(refused.error?.code).toBe("P0001");
      expect(refused.error?.hint).toBe("website_never");

      expect(await block({ kind: "website", strength: "block", text: domain })).toBe(id);
      const saved = await save("b");
      expect(saved.error).toBeNull();
      const row = saved.data?.[0];
      if (!row) throw new Error("no row");
      created.items.add(row.item_id);
      expect(row.created).toBe(true);
      const hits = await hitsOf(id);
      expect(hits.some((h) => h.source_item_id === row.item_id && h.status === "waiting")).toBe(true);
      const view = expectData(await member.from("v_came_back").select("item_title, item_url").eq("block_id", id), "v_came_back");
      expect(view[0]?.item_url).toBe(`https://news.${domain}/b`);
      expect(await audited("block_list", id, "strength")).toBe(2);
    });
  });

  // ---------------------------------------------------------------------------
  describe("people and organisations", () => {
    it("a blocked person cannot become a champion (person_blocked)", async () => {
      const agency = await newAccount(member);
      const person = await newPerson(member);
      const job = expectData(
        await member.rpc("add_employment", { p_person_id: person, p_account_id: agency, p_title: "Captain" }),
        "add_employment",
      );
      mine.employments.add(job);
      const claim = await newClaim(member, {
        p_claim_type: "person_role",
        p_subject_account_id: agency,
        p_subject_person_id: person,
        p_value: { roleTitle: "Drone program lead", proofType: "quoted" },
      });
      const page = await addItem(member, `p6b/role/${token()}`, "primary");
      await addEvidence(member, claim, page.item_id, "supports", "Captain X leads our drone program.");
      expect((await readClaim(member, claim)).confidence).toBe("verified");

      await block({ kind: "person", strength: "block", personId: person, reason: "removed_from_agency" });
      const res = await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: agency, p_evidence_claim_id: claim });
      if (res.data) await serviceClient().from("champion").delete().eq("id", res.data);
      expect(res.error?.hint).toBe("person_blocked");
    });

    it("an organisation block catches a name that auto-links through an alias", async () => {
      const tok = token();
      const item = await addItem(member, `p6b/acct/${tok}`, "strong");
      const first = await mention("account", `Guarda ${tok}`, item.item_id);
      const accountId = expectData(
        await member.rpc("create_account", {
          p_kind: "agency",
          p_canonical_name: `Guarda ${tok}`,
          p_native_name: `GRT ${tok}`,
          p_country_code: "ZZ",
          p_mention_id: first.mention_id,
        }),
        "create_account",
      );
      created.accounts.add(accountId);

      // Before the block the alias auto-links …
      expect((await mention("account", `GRT ${tok}`)).resolution).toBe("auto_linked");
      const id = await block({ kind: "account", strength: "never", accountId, reason: "competitor" });
      // … after it, the same alias is dropped.
      const m = await mention("account", `GRT ${tok}`);
      expect(m.resolution).toBe("dismissed");
      expect(m.resolved_id).toBeNull();
      expect((await mentionRow(m.mention_id)).blocked_by_id).toBe(id);
    });
  });
});
