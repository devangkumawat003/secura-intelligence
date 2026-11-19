import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { validateOriginLink, type Derivation } from "@/modules/evidence";
import { addItem, cleanupRun, runDbTests, signInAs, type Db } from "./helpers";

/**
 * Remediation plan Phase 6 (P3, a rule coded twice): `validateOriginLink` (evidence/rules/origin.ts, the instant check
 * on the page) and the G.4 trigger behind `set_item_origin` agree on every case the TS rule judges. The trigger also
 * refuses to make a root that has copies into a copy; the TS rule does not see other rows, so that case is SQL-only
 * (tests/db/rpc-behaviour.test.ts).
 */
describe.skipIf(!runDbTests)("origin link: TS rule = trigger", () => {
  let member: Db;
  beforeAll(async () => {
    member = await signInAs("member");
  }, 60_000);
  afterAll(async () => {
    await cleanupRun();
  }, 60_000);

  const cases: { name: string; self?: boolean; toCopy?: boolean; derivation: Derivation | null }[] = [
    { name: "a copy of a root", derivation: "copy" },
    { name: "a translation of a root", derivation: "translation" },
    { name: "linked to itself", self: true, derivation: "copy" },
    { name: "linked to a copy (not the root)", toCopy: true, derivation: "summary" },
    { name: "no derivation", derivation: null },
  ];

  it.each(cases)("$name", async (c) => {
    const tag = c.name.replace(/\W+/g, "-");
    const root = await addItem(member, `origin-parity/${tag}/root`, "strong");
    const item = await addItem(member, `origin-parity/${tag}/item`, "strong");
    let target = { id: root.item_id, originItemId: null as string | null };
    if (c.toCopy) {
      const copy = await addItem(member, `origin-parity/${tag}/copy`, "strong");
      expect((await member.rpc("set_item_origin", { p_item_id: copy.item_id, p_origin_item_id: root.item_id, p_derivation: "copy" })).error).toBeNull();
      target = { id: copy.item_id, originItemId: root.item_id };
    }
    if (c.self) target = { id: item.item_id, originItemId: null };
    const ts = validateOriginLink({ itemId: item.item_id, target, derivation: c.derivation });
    const sql = await member.rpc("set_item_origin", { p_item_id: item.item_id, p_origin_item_id: target.id, p_derivation: c.derivation as string });
    expect(sql.error === null).toBe(ts.ok);
  }, 60_000);
});
