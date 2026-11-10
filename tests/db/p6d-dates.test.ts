import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addEvidence,
  cleanupRun,
  created,
  expectData,
  fakeHash,
  loose,
  newAccount,
  newClaim,
  runDbTests,
  serviceClient,
  signInAs,
  testUrl,
  token,
  type Db,
} from "./helpers";

/**
 * P6d, S-local-12: dates true to the sources. A fact has an event date only
 * with the words on a page that is proof for it (set_claim_date); otherwise
 * v_claim_dates says when it was seen. update_claim_fields locks what a person
 * edits. Signed in as a member unless stated.
 */

describe.skipIf(!runDbTests)("P6d dates true to the sources", () => {
  let member: Db;

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(() => cleanupRun(), 120_000);

  /** A saved page, optionally with a publish date. */
  async function page(publishDate?: string): Promise<string> {
    const path = `p6d/${token()}`;
    const rows = expectData(
      await member.rpc("add_source_item", {
        p_url: testUrl(path),
        p_normalized_url: testUrl(path),
        p_content_hash: fakeHash(path),
        p_tier: "strong",
        p_publish_date: publishDate,
      }),
      "add_source_item",
    );
    const row = rows[0];
    if (!row) throw new Error("add_source_item: no row");
    created.items.add(row.item_id);
    return row.item_id;
  }

  async function stageFact(accountId: string) {
    return newClaim(member, { p_claim_type: "stage", p_subject_account_id: accountId, p_stage: "deployed", p_program: "dfr" });
  }

  async function dates(claimId: string) {
    return expectData(await member.from("v_claim_dates").select("*").eq("claim_id", claimId).single(), "read v_claim_dates");
  }

  async function claimRow(claimId: string) {
    return expectData(
      await member.from("claim").select("event_date, date_precision, date_quote, date_source_item_id, locked_fields, value, stage").eq("id", claimId).single(),
      "read claim",
    );
  }

  const setDate = (
    db: Db,
    claimId: string,
    itemId: string | null,
    date: string | null,
    words: string | null,
    origin: "manual" | "import" | "ai" = "manual",
  ) =>
    loose(db).rpc("set_claim_date", {
      p_claim_id: claimId,
      p_event_date: date,
      p_date_precision: date ? "month" : null,
      p_date_quote: words,
      p_source_item_id: itemId,
      p_origin: origin,
      p_reason: "p6d test",
    });

  it("create_claim with an event date but no words fails", async () => {
    const account = await newAccount(member);
    const res = await member.rpc("create_claim", {
      p_claim_type: "stage",
      p_subject_account_id: account,
      p_stage: "pilot",
      p_event_date: "2026-06-18",
      p_date_precision: "day",
    });
    expect(res.error).not.toBeNull();
    expect(res.error?.code).toBe("23514");
  });

  it("set_claim_date needs its page to be proof for the fact", async () => {
    const account = await newAccount(member);
    const claim = await stageFact(account);
    const proof = await page();
    const other = await page();
    await addEvidence(member, claim, proof);

    const res = await setDate(member, claim, other, "2024-06-01", "im Juni 2024");
    expect(res.error?.hint).toBe("date_page_not_proof");

    const noWords = await setDate(member, claim, proof, "2024-06-01", "  ");
    expect(noWords.error?.hint).toBe("date_needs_words");
  });

  it("set → v_claim_dates.date_stated; clearing works; the date is locked; ai cannot override; audit rows exist", async () => {
    const account = await newAccount(member);
    const claim = await stageFact(account);
    const proof = await page("2026-02-09");
    await addEvidence(member, claim, proof);

    const set = await setDate(member, claim, proof, "2024-06-01", "im Juni 2024");
    expect(set.error).toBeNull();
    expect(set.data).toBe(true);
    const d = await dates(claim);
    expect(d).toMatchObject({ date_stated: true, event_date: "2024-06-01", date_quote: "im Juni 2024", known_date: "2024-06-01" });
    expect((await claimRow(claim)).locked_fields).toContain("event_date");

    // Automation never overwrites a person's date.
    const ai = await setDate(member, claim, proof, "2025-01-01", "January 2025", "ai");
    expect(ai.error).toBeNull();
    expect(ai.data).toBe(false);
    expect((await dates(claim)).event_date).toBe("2024-06-01");

    // A person clears it: back to "seen".
    const cleared = await setDate(member, claim, null, null, null);
    expect(cleared.error).toBeNull();
    const after = await dates(claim);
    expect(after).toMatchObject({ date_stated: false, event_date: null, date_quote: null, seen_date: "2026-02-09", known_date: "2026-02-09" });

    const audit = expectData(
      await serviceClient().from("audit_log").select("field, actor_source").eq("entity_table", "claim").eq("entity_id", claim).eq("field", "event_date"),
      "read audit",
    );
    expect(audit.length).toBeGreaterThanOrEqual(3);
    expect(audit.some((a) => a.actor_source === "ai_agent")).toBe(true);
  });

  it("ai may date an unlocked fact, without locking it", async () => {
    const account = await newAccount(member);
    const claim = await stageFact(account);
    const proof = await page();
    await addEvidence(member, claim, proof);
    const res = await setDate(member, claim, proof, "2025-03-01", "i mars 2025", "ai");
    expect(res.data).toBe(true);
    const row = await claimRow(claim);
    expect(row.event_date).toBe("2025-03-01");
    expect(row.locked_fields).not.toContain("event_date");
  });

  it("removing the proof that carries the date clears the date", async () => {
    const account = await newAccount(member);
    const claim = await stageFact(account);
    const datePage = await page();
    const otherPage = await page();
    const ev = await addEvidence(member, claim, datePage);
    await addEvidence(member, claim, otherPage);
    expect((await setDate(member, claim, datePage, "2024-06-01", "June 2024")).error).toBeNull();

    expect((await member.rpc("remove_evidence", { p_evidence_id: ev, p_reason: "wrong agency in this quote" })).error).toBeNull();
    const row = await claimRow(claim);
    expect(row).toMatchObject({ event_date: null, date_precision: null, date_quote: null, date_source_item_id: null });
  });

  it("update_claim_fields locks value and stage, needs a reason, refuses set-aside facts", async () => {
    const account = await newAccount(member);
    const claim = await newClaim(member, {
      p_claim_type: "dock_deployment",
      p_subject_account_id: account,
      p_value: { vendor: "DJI", model: "Dock 3" },
      p_program: "dfr",
    });
    const stage = await stageFact(account);

    const noReason = await member.rpc("update_claim_fields", { p_claim_id: claim, p_value: { vendor: "DJI", model: "Dock 2" } });
    expect(noReason.error).not.toBeNull();

    const ok = await member.rpc("update_claim_fields", { p_claim_id: claim, p_value: { vendor: "DJI", model: "Dock 2" }, p_reason: "the page says Dock 2" });
    expect(ok.error).toBeNull();
    const row = await claimRow(claim);
    expect(row.value).toEqual({ vendor: "DJI", model: "Dock 2" });
    expect(row.locked_fields).toContain("value");

    const wrongStage = await member.rpc("update_claim_fields", { p_claim_id: claim, p_stage: "pilot", p_reason: "test" });
    expect(wrongStage.error).not.toBeNull();

    expect((await member.rpc("update_claim_fields", { p_claim_id: stage, p_stage: "pilot", p_reason: "the page says testing" })).error).toBeNull();
    const stageRow = await claimRow(stage);
    expect(stageRow.stage).toBe("pilot");
    expect(stageRow.locked_fields).toContain("stage");
    expect(stageRow.locked_fields).not.toContain("value");

    const audit = expectData(
      await serviceClient().from("audit_log").select("reason").eq("entity_table", "claim").eq("entity_id", claim).eq("field", "fields"),
      "read audit",
    );
    expect(audit.map((a) => a.reason)).toContain("the page says Dock 2");

    expect(
      (await member.rpc("update_claim_triage", { p_claim_id: stage, p_status: "archived", p_reason: "not relevant here" })).error,
    ).toBeNull();
    const archived = await member.rpc("update_claim_fields", { p_claim_id: stage, p_stage: "deployed", p_reason: "test" });
    expect(archived.error).not.toBeNull();
  });

  it("seen_date = the earliest supporting page's publish date, else the day it was saved", async () => {
    const account = await newAccount(member);
    const published = await stageFact(account);
    const later = await page("2026-03-01");
    const earlier = await page("2026-02-09");
    await addEvidence(member, published, later);
    await addEvidence(member, published, earlier);
    expect(await dates(published)).toMatchObject({ date_stated: false, seen_date: "2026-02-09", seen_from_publish_date: true });

    const saved = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: account, p_value: { title: "Drone RFP" } });
    const undated = await page();
    await addEvidence(member, saved, undated);
    const item = expectData(await member.from("source_item").select("fetched_at").eq("id", undated).single(), "read item");
    const d = await dates(saved);
    expect(d.seen_from_publish_date).toBe(false);
    expect(d.seen_date).toBe(new Date(item.fetched_at).toISOString().slice(0, 10));

    const none = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: account, p_value: { title: "Other RFP" } });
    expect(await dates(none)).toMatchObject({ seen_date: null, known_date: null, date_stated: false });
  });
});
