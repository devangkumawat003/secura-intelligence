import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";

/**
 * G.6 / NFR-9: no table is readable with the anon role, and no RPC can be
 * used without a signed-in user. Runs against the dev Supabase project only
 * when RUN_DB_TESTS=1 (npm run test:db).
 */
const run = process.env.RUN_DB_TESTS === "1";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.SUPABASE_ANON_KEY ?? "";

const TABLES = ["app_user", "role_permission", "audit_log", "job_run", "rule_version"] as const;

describe.skipIf(!run)("RLS with the anon key (G.6)", () => {
  const anon = createClient(url, anonKey, { auth: { persistSession: false } });

  it.each(TABLES)("%s returns no rows", async (table) => {
    const { data, error } = await anon.from(table).select("*").limit(1);
    // Either privileges are revoked (error) or RLS filters everything (empty).
    expect(error !== null || (data ?? []).length === 0).toBe(true);
  });

  it("authorize() is not callable by anon", async () => {
    const { data, error } = await anon.rpc("authorize", { requested_permission: "evidence.write" });
    expect(error !== null || data === false).toBe(true);
  });

  it("set_user_role() is refused for anon", async () => {
    const { error } = await anon.rpc("set_user_role", {
      p_user_id: "00000000-0000-0000-0000-000000000000",
      p_role: "admin",
    });
    expect(error).not.toBeNull();
  });

  it("custom_access_token_hook() is not exposed", async () => {
    const { error } = await anon.rpc("custom_access_token_hook", { event: {} });
    expect(error).not.toBeNull();
  });
});
