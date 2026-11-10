import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, signInAs, token, type Db } from "./helpers";

/** update_account_fields (FR-ACCT-10): a person corrects name / native name / website / region; old names become 'former' aliases; fields lock; audited. */
describe.skipIf(!runDbTests)("update_account_fields", { timeout: 60_000 }, () => {
  let admin: Db;
  let member: Db;
  beforeAll(async () => {
    [admin, member] = await Promise.all([signInAs("admin"), signInAs("member")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("renames, keeps the old names as aliases, locks the fields and writes the audit", async () => {
    const id = await newAccount(admin, { name: `Kreispolizeibehoerde ${token()}` });
    const r = await member.rpc("update_account_fields", {
      p_account_id: id,
      p_canonical_name: "Police Headquarters Test",
      p_native_name: "Polizeipräsidium Test",
      p_domain: "https://www.test-polizei.example/startseite",
      p_reason: "official name is on its own site",
    });
    expect(r.error?.message ?? null).toBeNull();
    const a = expectData(await admin.from("account").select("canonical_name, native_name, domain, locked_fields").eq("id", id).single(), "account");
    expect(a.canonical_name).toBe("Police Headquarters Test");
    expect(a.native_name).toBe("Polizeipräsidium Test");
    expect(a.domain).toBe("test-polizei.example");
    expect([...a.locked_fields].sort()).toEqual(["canonical_name", "domain", "native_name"]);
    const aliases = expectData(await admin.from("account_alias").select("alias, alias_type").eq("account_id", id), "aliases");
    expect(aliases.some((x) => x.alias_type === "former" && x.alias.startsWith("Kreispolizeibehoerde"))).toBe(true);
    expect(aliases.some((x) => x.alias_type === "native" && x.alias === "Polizeipräsidium Test")).toBe(true);
    const audit = expectData(await admin.from("audit_log").select("field, reason").eq("entity_id", id).eq("field", "correct_fields"), "audit");
    expect(audit.length).toBe(1);
  });

  it("clears a website, refuses without a reason, and refuses a bad web address", async () => {
    const id = await newAccount(admin, { name: `Feuerwehr ${token()}` });
    expect((await member.rpc("update_account_fields", { p_account_id: id, p_domain: "city.example", p_reason: "own site" })).error).toBeNull();
    expect((await member.rpc("update_account_fields", { p_account_id: id, p_clear_domain: true, p_reason: "redirects to the city site" })).error).toBeNull();
    const a = expectData(await admin.from("account").select("domain").eq("id", id).single(), "account");
    expect(a.domain).toBeNull();
    const noReason = await member.rpc("update_account_fields", { p_account_id: id, p_canonical_name: "X" });
    expect(noReason.error?.message).toMatch(/reason/);
    const bad = await member.rpc("update_account_fields", { p_account_id: id, p_domain: "not a website", p_reason: "test bad web address" });
    expect(bad.error?.message).toMatch(/web address/);
  });

  it("anon cannot call it", async () => {
    const r = await loose(anonClient()).rpc("update_account_fields", { p_account_id: "00000000-0000-0000-0000-000000000000", p_reason: "anon try" });
    expect(r.error).not.toBeNull();
  });
});
