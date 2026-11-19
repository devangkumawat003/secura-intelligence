import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEFAULT_SOURCE_TIER_PARAMS, decideSourceTier, documentKey, type SourceTierName } from "@/modules/evidence";
import {
  addEvidence,
  anonClient,
  cleanupRun,
  created,
  expectData,
  fakeHash,
  loose,
  newAccount,
  newClaim,
  readClaim,
  RUN_ID,
  runDbTests,
  serviceClient,
  signInAs,
  testUrl,
  token,
  type Db,
} from "./helpers";

/**
 * S-local-72, rule 9.1 v2: add_source_item decides the tier by the page's address (agency's own site → Primary,
 * vendor → never Primary (Strong), else as asked) and links the same publication saved again (same text, earlier version, same
 * document) to one origin; source_tier_decision agrees with decideSourceTier; the tier stays immutable outside the
 * clean-up; correct_source_items is refused to anon and needs a reason to write (never run for real here).
 */
describe.skipIf(!runDbTests)("S-local-72 source tiers and copies", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();
  const ownDomain = `own-${token()}.secura.invalid`;
  const snapshots: string[] = [];

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
    const agency = await newAccount(member);
    expect((await member.rpc("update_account_fields", { p_account_id: agency, p_domain: ownDomain, p_reason: "S-local-72 test: own site" })).error).toBeNull();
  }, 60_000);

  afterAll(async () => {
    if (snapshots.length) await svc.storage.from("snapshots").remove(snapshots);
    await cleanupRun();
  }, 120_000);

  async function save(url: string, opts: { tier?: SourceTierName; hash?: string; snapshotPath?: string; normalized?: string } = {}) {
    const rows = expectData(
      await member.rpc("add_source_item", {
        p_url: url,
        p_normalized_url: opts.normalized ?? url,
        p_content_hash: opts.hash ?? fakeHash(url),
        p_tier: opts.tier ?? "strong",
        p_snapshot_path: opts.snapshotPath,
      }),
      "add_source_item",
    );
    const row = rows[0];
    if (!row) throw new Error("add_source_item: no row");
    created.items.add(row.item_id);
    return expectData(
      await svc.from("source_item").select("id, tier, is_primary_publisher, origin_item_id, derivation").eq("id", row.item_id).single(),
      "read item",
    );
  }

  /** A stored snapshot of `bytes` bytes, so the copy rule can read the text's size. */
  async function snapshot(bytes: number): Promise<{ hash: string; path: string }> {
    const hash = fakeHash(`snap-${token()}`);
    const path = `items/${hash}.txt`;
    const up = await svc.storage.from("snapshots").upload(path, new Blob(["x".repeat(bytes)], { type: "text/plain" }), { contentType: "text/plain", upsert: false });
    if (up.error) throw new Error(`snapshot upload: ${up.error.message}`);
    snapshots.push(path);
    return { hash, path };
  }

  it("anon cannot call the decision or the clean-up", async () => {
    expect((await loose(anonClient()).rpc("source_tier_decision", { p_url: "https://x.example", p_kind: "web", p_requested: "strong" })).error).not.toBeNull();
    expect((await loose(anonClient()).rpc("correct_source_items", { p_dry: true })).error).not.toBeNull();
  });

  it("the live rule_version params are the TS defaults", async () => {
    const rv = expectData(await svc.from("rule_version").select("version, params").eq("rule", "source_tiers").is("valid_to", null).single(), "source_tiers");
    expect(rv.version).toBe(4); // S-local-81: v4 = v3 + weakHosts []
    expect(rv.params).toEqual(DEFAULT_SOURCE_TIER_PARAMS);
  });

  it("source_tier_decision agrees with decideSourceTier", async () => {
    const cases: { url: string; kind: string; requested: SourceTierName }[] = [
      { url: `https://${ownDomain}/news/drones`, kind: "web", requested: "strong" },
      { url: `https://press.${ownDomain}/x`, kind: "web", requested: "weak" },
      { url: `https://web.archive.org/web/20250101000000/https://${ownDomain}/x`, kind: "web", requested: "strong" },
      { url: `https://not${ownDomain}/x`, kind: "web", requested: "strong" },
      { url: "https://enterprise.dji.com/news/x", kind: "web", requested: "primary" },
      { url: "https://www.heliguy.com/blogs/x", kind: "web", requested: "strong" },
      { url: `https://${RUN_ID}.news.secura.invalid/x`, kind: "web", requested: "strong" },
      { url: `https://${ownDomain}/x`, kind: "pasted_text", requested: "weak" },
    ];
    for (const c of cases) {
      const sql = expectData(await svc.rpc("source_tier_decision", { p_url: c.url, p_kind: c.kind, p_requested: c.requested }), "source_tier_decision")[0];
      expect(sql, c.url).toEqual(decideSourceTier({ url: c.url, captureKind: c.kind, requested: c.requested, agencyDomains: [ownDomain] }));
    }
  });

  it("an agency's own page found by a search is saved Primary; a vendor page Strong even when Primary was asked", async () => {
    const own = await save(`https://${ownDomain}/news/${token()}`, { tier: "strong" });
    expect(own.tier).toBe("primary");
    expect(own.is_primary_publisher).toBe(true);
    const vendor = await save(`https://enterprise.dji.com/${RUN_ID}/${token()}`, { tier: "primary" });
    expect(vendor.tier).toBe("strong");
    const news = await save(testUrl(`news/${token()}`), { tier: "strong" });
    expect(news.tier).toBe("strong");
  });

  it("the same text at another address is a copy: one origin, so one Strong page stays Likely", async () => {
    const snap = await snapshot(2000);
    const a = await save(testUrl(`syndicated/a-${token()}`), { hash: snap.hash, snapshotPath: snap.path });
    const b = await save(testUrl(`syndicated/b-${token()}`), { hash: snap.hash, snapshotPath: snap.path });
    expect(a.origin_item_id).toBeNull();
    expect(b.origin_item_id).toBe(a.id);
    expect(b.derivation).toBe("copy");

    const agency = await newAccount(member);
    const fact = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: agency, p_value: { vendor: "DJI", model: "Dock 2", count: 1 } });
    await addEvidence(member, fact, a.id);
    await addEvidence(member, fact, b.id);
    expect((await readClaim(member, fact)).confidence).toBe("likely");
  });

  it("a short shell text is never linked", async () => {
    const snap = await snapshot(100);
    const a = await save(testUrl(`shell/a-${token()}`), { hash: snap.hash, snapshotPath: snap.path });
    const b = await save(testUrl(`shell/b-${token()}`), { hash: snap.hash, snapshotPath: snap.path });
    expect(a.origin_item_id).toBeNull();
    expect(b.origin_item_id).toBeNull();
  });

  it("a new version of an address and the same document at another query string are the same publication", async () => {
    const url = testUrl(`versions/${token()}`);
    const v1 = await save(url, { hash: fakeHash(`${url}-1`) });
    const v2 = await save(url, { hash: fakeHash(`${url}-2`) });
    expect(v2.origin_item_id).toBe(v1.id);

    const pdf = testUrl(`docs/${token()}/conference.pdf`);
    expect(documentKey(`${pdf}?v=260903`)).toBe(pdf);
    const d1 = await save(pdf, { hash: fakeHash(`${pdf}-1`) });
    const d2 = await save(`${pdf}?v=260903`, { hash: fakeHash(`${pdf}-2`) });
    expect(d2.origin_item_id).toBe(d1.id);
    const page = await save(`${testUrl(`docs/${token()}/watch`)}?v=1`, { hash: fakeHash("watch-1") });
    expect(page.origin_item_id).toBeNull();
  });

  it("a saved tier never changes outside the clean-up", async () => {
    const item = await save(testUrl(`immutable/${token()}`), { tier: "strong" });
    const { error } = await svc.from("source_item").update({ tier: "primary" }).eq("id", item.id);
    expect(error?.message ?? "").toMatch(/immutable/);
  });

  it("correct_source_items: dry run reports, the write needs a reason, a member cannot run it", async () => {
    const dry = expectData(await svc.rpc("correct_source_items", { p_dry: true, p_examples: 1 }), "dry run") as Record<string, unknown>;
    expect(dry.dry).toBe(true);
    expect(dry).toHaveProperty("items_tier");
    expect(dry).toHaveProperty("items_origin");
    expect(dry).toHaveProperty("facts");
    expect((await approver.rpc("correct_source_items", { p_dry: false })).error?.message ?? "").toMatch(/reason/);
    expect((await member.rpc("correct_source_items", { p_dry: false, p_reason: "test" })).error).not.toBeNull();
  });
});
