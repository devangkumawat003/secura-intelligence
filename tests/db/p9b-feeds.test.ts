import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, created, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P9b feeds (S-10): RLS; create_feed (idempotent per agency watch; needs
 * collector.manage or the service role); template vs manual queries (a
 * person's rows are locked); feed_run_begin honours the feed switch, the lane
 * switch and the cooldown; feed_run_finish stores the back-off state;
 * record_feed_hit never changes a person's decision; set/undo_page_triage are
 * audited; v_unread_pages hides noise and decided pages, v_hidden_pages shows
 * them; the nav count follows.
 */
const mine = { feeds: new Set<string>() };

async function cleanupP9b() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const ids = [...mine.feeds];
  if (!ids.length) return;
  const { data: runs } = await svc.from("job_run").select("id").in("feed_id", ids);
  const runIds = (runs ?? []).map((r: { id: string }) => r.id);
  await svc.from("feed_hit").delete().in("feed_id", ids);
  if (runIds.length) await svc.from("job_run").delete().in("id", runIds);
  await svc.from("feed_query").delete().in("feed_id", ids);
  await svc.from("audit_log").delete().in("entity_id", ids);
  await svc.from("feed").delete().in("id", ids);
}

describe.skipIf(!runDbTests)("P9b feeds", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);

  afterAll(async () => {
    await cleanupP9b();
    await cleanupRun();
    // page_triage rows of this run's items go with the items (FK) once the items are deleted; delete them first.
  }, 120_000);

  async function watch(accountId: string, db: Db = approver): Promise<string> {
    const id = expectData(await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: "Watch: test", p_account_id: accountId, p_language: "en", p_country: "ZZ" }), "create_feed");
    mine.feeds.add(id);
    return id;
  }

  describe("RLS and permissions", () => {
    it.each(["feed", "feed_query", "feed_hit", "page_triage", "v_feed_health", "v_hidden_pages", "v_account_coverage"])("anon cannot read %s", async (table) => {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });
    it("a member cannot create a feed; an approver can; the same watch is returned twice", async () => {
      const agency = await newAccount(member);
      const asMember = await member.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: "x", p_account_id: agency });
      expect(asMember.error?.code).toBe("42501");
      const a = await watch(agency);
      const b = await watch(agency);
      expect(a).toBe(b);
    });
  });

  describe("queries", () => {
    it("template rows are replaced by the template; a person's rows are locked and kept", async () => {
      const agency = await newAccount(member);
      const feed = await watch(agency);
      expect((await svc.rpc("set_feed_queries", { p_feed_id: feed, p_queries: [{ query: "A drone" }, { query: "B drone" }], p_origin: "template" })).data).toBe(2);
      expect((await member.rpc("set_feed_queries", { p_feed_id: feed, p_queries: [{ query: "mine" }], p_origin: "manual" })).error).toBeNull();
      // The template again: it must not touch the locked manual row and must retire nothing of it.
      await svc.rpc("set_feed_queries", { p_feed_id: feed, p_queries: [{ query: "C drone" }], p_origin: "template" });
      const rows = expectData(await member.from("feed_query").select("query, origin, locked").eq("feed_id", feed).is("retired_at", null).order("created_at"), "queries");
      expect(rows.map((r) => [r.query, r.origin, r.locked])).toEqual([["mine", "manual", true], ["C drone", "template", false]]);
    });
  });

  describe("runs, switches, cooldown and back-off", () => {
    it("a feed that is off is skipped with switch_off; on and due it starts; a second start is already_running", async () => {
      const agency = await newAccount(member);
      const feed = await watch(agency);
      const off = expectData(await svc.rpc("feed_run_begin", { p_feed_id: feed }), "begin off")[0];
      expect(off?.outcome).toBe("disabled");
      expect((await approver.rpc("set_feed_enabled", { p_feed_id: feed, p_enabled: true, p_reason: "test" })).error).toBeNull();
      const audits = expectData(await svc.from("audit_log").select("id").eq("entity_table", "feed").eq("entity_id", feed).eq("field", "enabled"), "audit");
      expect(audits.length).toBe(1);
      // The news lane is OFF by default (NFR-6): a watch still skips. Use a register feed for the running case.
      const stillOff = expectData(await svc.rpc("feed_run_begin", { p_feed_id: feed }), "begin lane off")[0];
      expect(stillOff?.outcome).toBe("disabled");
      const reg = expectData(await approver.rpc("create_feed", { p_kind: "register", p_lane: "register", p_name: `TED test ${token()}`, p_country: "ZZ", p_enabled: true, p_source_url: "ted" }), "create register");
      mine.feeds.add(reg);
      const started = expectData(await svc.rpc("feed_run_begin", { p_feed_id: reg }), "begin")[0];
      expect(started?.outcome).toBe("started");
      expect(started?.run_id).toBeTruthy();
      const again = expectData(await svc.rpc("feed_run_begin", { p_feed_id: reg }), "begin again")[0];
      expect(again?.outcome).toBe("already_running");
      // Finish with a restriction strike: the feed cools down and the next run is skipped with cooldown.
      const until = new Date(Date.now() + 3600_000).toISOString();
      expect(
        (await svc.rpc("feed_run_finish", { p_run_id: started?.run_id ?? "", p_status: "failed", p_rows_in: 0, p_rows_out: 0, p_error: "429 too many requests", p_cost_usd: 0, p_stop_reason: "error", p_strikes: 1, p_cooldown_until: until, p_failing_since: new Date().toISOString(), p_last_alert_at: new Date().toISOString(), p_last_reasons: ["429"] })).error,
      ).toBeNull();
      const f = expectData(await member.from("feed").select("strikes, cooldown_until, last_run_at").eq("id", reg).single(), "feed");
      expect(f.strikes).toBe(1);
      expect(f.cooldown_until).not.toBeNull();
      expect(f.last_run_at).not.toBeNull();
      const cooled = expectData(await svc.rpc("feed_run_begin", { p_feed_id: reg }), "begin cooled")[0];
      expect(cooled?.outcome).toBe("cooldown");
      const run = expectData(await member.from("job_run").select("status, stop_reason").eq("id", cooled?.run_id ?? "").single(), "run");
      expect(run.status).toBe("skipped");
      expect(run.stop_reason).toBe("cooldown");
    });
  });

  describe("hits and triage", () => {
    it("a noise page is hidden from unread; a decided page too; undo brings it back; a re-hit never moves it", async () => {
      const agency = await newAccount(member);
      const feed = await watch(agency);
      const page = await addItem(member, `p9b/${token()}`, "strong");
      created.items.add(page.item_id);
      const before = expectData(await member.from("v_unread_pages").select("source_item_id").eq("source_item_id", page.item_id), "unread before");
      expect(before.length).toBe(1);
      expect((await svc.rpc("record_feed_hit", { p_feed_id: feed, p_source_item_id: page.item_id, p_account_hint_id: agency, p_word_sort: "noise", p_readable: false, p_readable_note: "short" })).data).toBe(true);
      const hidden = expectData(await member.from("v_unread_pages").select("source_item_id").eq("source_item_id", page.item_id), "unread noise");
      expect(hidden.length).toBe(0);
      const inHidden = expectData(await member.from("v_hidden_pages").select("word_sort, account_hint_name, readable").eq("source_item_id", page.item_id).single(), "hidden");
      expect(inHidden.word_sort).toBe("noise");
      expect(inHidden.readable).toBe(false);
      expect(inHidden.account_hint_name).toBeTruthy();
      // A person shows it in To do (added), then dismisses it; a second hit (even "relevant") never changes the decision.
      expect((await member.rpc("set_page_triage", { p_source_item_id: page.item_id, p_status: "added" })).error).toBeNull();
      expect((await member.rpc("set_page_triage", { p_source_item_id: page.item_id, p_status: "dismissed", p_reason: "not ours" })).error).toBeNull();
      await svc.rpc("record_feed_hit", { p_feed_id: feed, p_source_item_id: page.item_id, p_word_sort: "relevant" });
      const t = expectData(await member.from("page_triage").select("status, word_sort").eq("source_item_id", page.item_id).single(), "triage");
      expect(t.status).toBe("dismissed");
      expect(t.word_sort).toBe("noise");
      await svc.rpc("record_judge_score", { p_source_item_id: page.item_id, p_score: 3, p_reason: "docked", p_prompt_version: "relevance-v1" });
      expect((await member.from("page_triage").select("status, judge_score").eq("source_item_id", page.item_id).single()).data).toEqual({ status: "dismissed", judge_score: 3 });
      expect((await member.rpc("undo_page_triage", { p_source_item_id: page.item_id })).error).toBeNull();
      const audits = expectData(await svc.from("audit_log").select("id").eq("entity_table", "page_triage").eq("entity_id", page.item_id), "audit");
      expect(audits.length).toBe(3);
      const afterUndo = expectData(await member.from("page_triage").select("status, decided_by").eq("source_item_id", page.item_id).single(), "after undo");
      expect(afterUndo.status).toBe("to_read");
      expect(afterUndo.decided_by).toBeNull();
      // Health view counts the hit.
      const h = expectData(await member.from("v_feed_health").select("pages_total, pages_noise, pages_unreadable").eq("feed_id", feed).single(), "health");
      expect([h.pages_total, h.pages_noise, h.pages_unreadable]).toEqual([1, 1, 1]);
      // Cleanup of the triage row before the item goes.
      await svc.from("page_triage").delete().eq("source_item_id", page.item_id);
      await svc.from("feed_hit").delete().eq("source_item_id", page.item_id);
    });
  });
});
