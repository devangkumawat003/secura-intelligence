import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/** S-local-113: rename_event_series renames, keeps the old name in aliases, needs a reason and a person; anon cannot call it. */
const mine = new Set<string>();

describe.skipIf(!runDbTests)("S-local-113 rename event series", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let series = "";
  const oldName = `Organiser Show ${token()}`;

  beforeAll(async () => {
    member = await signInAs("member");
    series = expectData(await member.rpc("create_event_series", { p_name: oldName, p_usual_month: 10 }), "series");
    mine.add(series);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    if (mine.size) {
      await s.from("audit_log").delete().in("entity_id", [...mine]);
      await s.from("event_series").delete().in("id", [...mine]);
    }
    await cleanupRun();
  }, 60_000);

  it("anon cannot rename", async () => {
    expect((await loose(anonClient()).rpc("rename_event_series", { p_series_id: series, p_name: "X Show", p_reason: "test" })).error).not.toBeNull();
  });

  it("needs a reason and a name", async () => {
    expect((await loose(member).rpc("rename_event_series", { p_series_id: series, p_name: "Real Show", p_reason: "" })).error).not.toBeNull();
    expect((await loose(member).rpc("rename_event_series", { p_series_id: series, p_name: " ", p_reason: "the event's name" })).error).not.toBeNull();
  });

  it("renames, keeps the old name as an alias, and is audited", async () => {
    const newName = `Real Show ${token()}`;
    expect((await loose(member).rpc("rename_event_series", { p_series_id: series, p_name: newName, p_reason: "the event's own name" })).error).toBeNull();
    const row = expectData(await loose(svc).from("event_series").select("name, aliases").eq("id", series).single(), "row");
    expect(row.name).toBe(newName);
    expect(row.aliases).toContain(oldName);
    const audit = expectData(await loose(svc).from("audit_log").select("field, new_value").eq("entity_id", series).eq("field", "name"), "audit");
    expect(audit.length).toBe(1);
  });
});
