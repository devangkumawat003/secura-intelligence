import { createHash } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SOURCE_TIER_PARAMS, decideSourceTier, type SourceTierName } from "@/modules/evidence";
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
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  testUrl,
  token,
  userIdOf,
  type Db,
} from "./helpers";

/**
 * S-local-81 (owner decision 19 Nov 2026, replaces owner decision 9): a signed team note is Primary and proves a fact
 * on its own; nothing saves as Weak unless the owner lists its host in weakHosts (empty); CRM carriers stay Weak;
 * source_tier_decision agrees with decideSourceTier (incl. weakHosts); the team-note CHECKs; correct_source_items'
 * dry run reports a pre-v4 Weak row and writes nothing; anon and member are refused. The write is never run here.
 */
const hashOf = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");
const address = (kind: string, hash: string) => `secura://${kind}/${hash}`;

describe.skipIf(!runDbTests)("S-local-81 team notes Primary, no Weak by default", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  }, 60_000);

  afterAll(() => cleanupRun(), 120_000);

  async function save(db: Db, kind: "web" | "pasted_text" | "team_note" | "crm", tier: SourceTierName, text = `S81 ${token()}`) {
    const hash = kind === "web" ? fakeHash(text) : hashOf(text);
    const url = kind === "web" ? testUrl(`s81/${token()}`) : address(kind, hash);
    const rows = expectData(
      await db.rpc("add_source_item", {
        p_url: url,
        p_normalized_url: url,
        p_content_hash: hash,
        p_tier: tier,
        p_capture_kind: kind,
        p_captured_from: kind === "web" ? undefined : "S-local-81 test",
      }),
      `add_source_item ${kind}`,
    );
    const row = rows[0];
    if (!row) throw new Error("no row");
    created.items.add(row.item_id);
    return expectData(await svc.from("source_item").select("id, tier, is_primary_publisher, written_by").eq("id", row.item_id).single(), "read item");
  }

  it("the live params are v4 = the TS defaults (weakHosts empty)", async () => {
    const rv = expectData(await svc.from("rule_version").select("version, params").eq("rule", "source_tiers").is("valid_to", null).single(), "source_tiers");
    expect(rv.version).toBe(4);
    expect(rv.params).toEqual(DEFAULT_SOURCE_TIER_PARAMS);
    expect((rv.params as { weakHosts: string[] }).weakHosts).toEqual([]);
  });

  it("a team note saves Primary whatever was asked, signed by its author, never the agency's own page", async () => {
    const note = await save(member, "team_note", "weak");
    expect(note).toMatchObject({ tier: "primary", is_primary_publisher: false, written_by: await userIdOf("member") });
    const asked = await save(member, "team_note", "strong");
    expect(asked.tier).toBe("primary");
  });

  it("one signed team note alone makes a fact Verified", async () => {
    const account = await newAccount(member);
    const note = await save(member, "team_note", "weak", `Westkust uses a DJI Dock 2 at the Veurne station ${token()}`);
    const fact = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: account, p_value: { vendor: "DJI", model: "Dock 2", count: 1 } });
    await addEvidence(member, fact, note.id, "supports", "Westkust uses a DJI Dock 2");
    expect((await readClaim(member, fact)).confidence).toBe("verified");
  });

  it("nothing saves Weak: a page, pasted text asked Weak → Strong; a CRM carrier stays Weak", async () => {
    expect((await save(member, "web", "weak")).tier).toBe("strong");
    expect((await save(member, "pasted_text", "weak")).tier).toBe("strong");
    expect((await save(member, "web", "primary")).tier).toBe("primary"); // a register's Primary is kept
    const crm = await save(member, "crm", "strong");
    expect(crm).toMatchObject({ tier: "weak", is_primary_publisher: false });
  });

  it("source_tier_decision agrees with decideSourceTier, with the live params and with a weak list", async () => {
    const weakParams = { ...DEFAULT_SOURCE_TIER_PARAMS, weakHosts: ["content-farm.secura.invalid", "heliguy.com"] };
    const cases: { url: string; kind: string; requested: SourceTierName }[] = [
      { url: "https://blog.secura.invalid/x", kind: "web", requested: "weak" },
      { url: "https://news.content-farm.secura.invalid/x", kind: "web", requested: "strong" },
      { url: "https://www.heliguy.com/blogs/x", kind: "web", requested: "primary" },
      { url: "https://enterprise.dji.com/x", kind: "web", requested: "weak" },
      { url: "https://youtube.com/watch?v=x", kind: "video", requested: "weak" },
      { url: "secura://pasted_text/x", kind: "pasted_text", requested: "weak" },
      { url: "secura://file/x", kind: "file", requested: "weak" },
      { url: "secura://team_note/x", kind: "team_note", requested: "weak" },
      { url: "secura://crm/x", kind: "crm", requested: "strong" },
      { url: "https://example.org/a.jpg", kind: "image", requested: "weak" },
    ];
    for (const params of [undefined, weakParams]) {
      for (const c of cases) {
        const sql = expectData(
          await svc.rpc("source_tier_decision", { p_url: c.url, p_kind: c.kind, p_requested: c.requested, ...(params ? { p_params: params } : {}) }),
          "source_tier_decision",
        )[0];
        expect(sql, `${c.kind} ${c.url} ${params ? "weak list" : "live"}`).toEqual(
          decideSourceTier({ url: c.url, captureKind: c.kind, requested: c.requested, agencyDomains: [], params: params ?? DEFAULT_SOURCE_TIER_PARAMS }),
        );
      }
    }
  });

  it("the CHECKs: a team note must be Primary and signed", async () => {
    const hash = hashOf(`raw note ${token()}`);
    const base = { url: address("team_note", hash), normalized_url: address("team_note", hash), content_hash: hash, capture_kind: "team_note" };
    const weakNote = await svc.from("source_item").insert({ ...base, tier: "weak", written_by: await userIdOf("member") }).select("id");
    expect(weakNote.error?.code).toBe("23514");
    const unsigned = await svc.from("source_item").insert({ ...base, tier: "primary" }).select("id");
    expect(unsigned.error?.code).toBe("23514");
  });

  it("a team note still needs a signed-in author (the service key cannot write one)", async () => {
    const hash = hashOf(`job note ${token()}`);
    const { error } = await svc.rpc("add_source_item", {
      p_url: address("team_note", hash),
      p_normalized_url: address("team_note", hash),
      p_content_hash: hash,
      p_tier: "primary",
      p_capture_kind: "team_note",
    });
    expect(error?.code).toBe("42501");
  });

  it("a saved tier never changes outside the clean-up", async () => {
    const weak = await addItem(member, `s81/old-weak/${token()}`, "weak");
    const { error } = await svc.from("source_item").update({ tier: "strong" }).eq("id", weak.item_id);
    expect(error?.message ?? "").toMatch(/immutable/);
  });

  it("correct_source_items dry run: a pre-v4 Weak page → Strong and its fact Single weak source → Likely; nothing written", async () => {
    const account = await newAccount(member);
    const weak = await addItem(member, `s81/pre-v4/${token()}`, "weak"); // saved Weak by a research script before v4
    const fact = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
    await addEvidence(member, fact, weak.item_id, "supports", "The unit is operating docked drones.");
    expect((await readClaim(member, fact)).confidence).toBe("single_weak_source");

    const dry = expectData(await svc.rpc("correct_source_items", { p_dry: true, p_examples: 0 }), "dry run") as {
      dry: boolean;
      items_tier: { by_kind: Record<string, Record<string, number>>; with_proof: number };
      facts: { changed: { claim_id: string; from: string; to: string }[]; label_changes_by_type: Record<string, Record<string, number>> };
    };
    expect(dry.dry).toBe(true);
    expect(dry.items_tier.by_kind.web?.["weak→strong (floor)"] ?? 0).toBeGreaterThanOrEqual(1);
    expect(dry.facts.changed).toContainEqual(expect.objectContaining({ claim_id: fact, from: "single_weak_source", to: "likely" }));
    expect(dry.facts.label_changes_by_type.initiative?.["single_weak_source→likely"] ?? 0).toBeGreaterThanOrEqual(1);

    const after = expectData(await svc.from("source_item").select("tier").eq("id", weak.item_id).single(), "read item");
    expect(after.tier).toBe("weak");
    expect((await readClaim(member, fact)).confidence).toBe("single_weak_source");
  });

  it("anon and member are refused; the write needs a reason", async () => {
    expect((await loose(anonClient()).rpc("correct_source_items", { p_dry: true })).error).not.toBeNull();
    expect((await loose(anonClient()).rpc("correct_source_items_run", { p_dry: true, p_reason: null })).error).not.toBeNull();
    expect((await member.rpc("correct_source_items", { p_dry: false, p_reason: "test" })).error).not.toBeNull();
    expect((await loose(member).rpc("correct_source_items_run", { p_dry: true, p_reason: null })).error).not.toBeNull();
    expect((await approver.rpc("correct_source_items", { p_dry: false })).error?.message ?? "").toMatch(/reason/);
  });
});
