import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * P10b (S-local-13d): kundli_doc is readable by members, not by anon; written
 * only through save_kundli_doc (versions count up per agency, cited pages must
 * exist, audited as ai_agent for the service role); ai_run_step rows of a
 * research run are readable; v_account_research shows the latest.
 */
const mine = { docs: new Set<string>(), runs: new Set<string>() };

describe.skipIf(!runDbTests)("P10b research agent and Kundli", { timeout: 60_000 }, () => {
  let member: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.docs.size) {
      await s.from("audit_log").delete().in("entity_id", [...mine.docs]);
      await s.from("kundli_doc").delete().in("id", [...mine.docs]);
    }
    if (mine.runs.size) {
      await s.from("ai_run_step").delete().in("ai_run_id", [...mine.runs]);
      await s.from("ai_run").delete().in("id", [...mine.runs]);
    }
    await cleanupRun();
  }, 120_000);

  it("anon cannot read kundli_doc or v_account_research", async () => {
    for (const table of ["kundli_doc", "v_account_research"]) {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
  });

  it("save_kundli_doc versions per agency, refuses unknown pages, is audited; the view shows the latest", async () => {
    const agency = await newAccount(member);
    const page = await addItem(member, `p10b/${token()}`, "strong");
    const bad = await svc.rpc("save_kundli_doc", { p_account_id: agency, p_body_md: "# x\n\ntext", p_source_item_ids: ["00000000-0000-0000-0000-000000000000"] });
    expect(bad.error?.hint).toBe("unknown_page");
    const runId = expectData(await svc.rpc("ai_run_begin", { p_step: "research", p_prompt_version_id: null as unknown as string, p_model: "test", p_account_id: agency, p_trigger: "ui" }), "ai_run_begin");
    mine.runs.add(runId);
    expect((await svc.rpc("ai_run_add_step", { p_run_id: runId, p_step_no: 1, p_tool: "tender_search", p_input: "drone", p_result_count: 2, p_why_next: "start with the register" })).error).toBeNull();
    const v1 = expectData(await svc.rpc("save_kundli_doc", { p_account_id: agency, p_body_md: `# Kundli\n\n## What we know\n- a dock [page:${page.item_id}]`, p_source_item_ids: [page.item_id], p_ai_run_id: runId, p_model: "test", p_prompt_version: "research-v1" }), "save v1");
    mine.docs.add(v1);
    const v2 = expectData(await member.rpc("save_kundli_doc", { p_account_id: agency, p_body_md: "# Kundli v2\n\npasted by a person", p_source_item_ids: [] }), "save v2");
    mine.docs.add(v2);
    const docs = expectData(await member.from("kundli_doc").select("version, created_by, ai_run_id").eq("account_id", agency).order("version"), "docs");
    expect(docs.map((d) => d.version)).toEqual([1, 2]);
    expect(docs[0]?.ai_run_id).toBe(runId);
    expect(docs[0]?.created_by).toBeNull();
    expect(docs[1]?.created_by).not.toBeNull();
    const audit = expectData(await svc.from("audit_log").select("actor_source").eq("entity_table", "kundli_doc").eq("entity_id", v1), "audit");
    expect(audit[0]?.actor_source).toBe("ai_agent");
    const steps = expectData(await member.from("ai_run_step").select("tool, why_next").eq("ai_run_id", runId), "steps");
    expect(steps).toEqual([{ tool: "tender_search", why_next: "start with the register" }]);
    const view = expectData(await member.from("v_account_research").select("research_runs, kundli_version").eq("account_id", agency).single(), "view");
    expect([Number(view.research_runs), Number(view.kundli_version)]).toEqual([1, 2]);
    await svc.rpc("ai_run_finish", { p_run_id: runId, p_status: "succeeded" });
  });
});
