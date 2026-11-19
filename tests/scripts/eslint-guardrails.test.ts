import { describe, it } from "vitest";
import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import plugin from "../../eslint-rules/secura.mjs";

/** Remediation plan Phase 6: the guardrail rules flag the audit's bug patterns and leave the safe forms alone. */
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({ languageOptions: { parser: tsParser, ecmaVersion: 2022, sourceType: "module" } });
const rules = (plugin as { rules: Record<string, Parameters<RuleTester["run"]>[1]> }).rules;
const rule = (name: string) => {
  const r = rules[name];
  if (!r) throw new Error(`no rule ${name}`);
  return r;
};

tester.run("no-limit-over-max-rows", rule("no-limit-over-max-rows"), {
  valid: ['db.from("claim").select("id").limit(1000)', "arr.slice(0, 5000)"],
  invalid: [{ code: 'db.from("claim").select("id").limit(5000)', errors: [{ messageId: "over" }] }, { code: "q.limit(10_000)", errors: [{ messageId: "over" }] }],
});

tester.run("in-list-chunked", rule("in-list-chunked"), {
  valid: [
    'db.from("claim").select("id").in("status", ["a", "b"])',
    'db.from("claim").select("id").in("claim_type", CLAIM_TYPES)',
    'db.from("claim").select("id").in("id", ids.slice(i, i + 100))',
    'for (const chunk of parts) db.from("claim").select("id").in("id", chunk)',
    'selectIn(ids, (part, f, t) => db.from("claim").select("id").in("id", part).order("id").range(f, t))',
    "set.in(x, ids)",
  ],
  invalid: [
    { code: 'db.from("claim").select("id").in("subject_account_id", accountIds)', errors: [{ messageId: "unchunked" }] },
    { code: 'db.from("claim").select("id").in("id", [...ids])', errors: [{ messageId: "unchunked" }] },
    { code: 'db.from("claim").select("id").in("id", rows.map((r) => r.id))', errors: [{ messageId: "unchunked" }] },
  ],
});

tester.run("select-all-ordered", rule("select-all-ordered"), {
  valid: [
    'selectAll((f, t) => db.from("claim").select("id").order("id").range(f, t))',
    'selectAll((f, t) => db.from("lead").select("x").order("qualified_at").order("id").range(f, t))',
    'selectAll((f, t) => db.from("v").select("x").order("account_id").range(f, t))',
  ],
  invalid: [
    { code: 'selectAll((f, t) => db.from("claim").select("id").range(f, t))', errors: [{ messageId: "none" }] },
    { code: 'selectAll((f, t) => db.from("lead").select("x").order("qualified_at").range(f, t))', errors: [{ messageId: "notUnique" }] },
  ],
});

tester.run("db-error-checked", rule("db-error-checked"), {
  valid: [
    'async function f() { const { data, error } = await db.from("claim").select("id"); if (error) throw error; return data; }',
    'async function f() { const r = await db.rpc("x"); if (r.error) throw new Error(r.error.message); }',
    'async function f() { return await db.rpc("x"); }',
    'async function f() { const r = await db.from("claim").select("id"); return r; }',
    'async function f() { must(await db.from("claim").select("id")); }',
    'async function f() { await db.from("claim").insert({}).throwOnError(); }',
    'async function f() { const [a, b] = await Promise.all([db.from("x").select("id"), db.rpc("y")]); if (a.error || b.error) throw 1; }',
    "async function f() { const x = await Array.from(y); }",
  ],
  invalid: [
    { code: 'async function f() { const { data } = await db.from("claim").select("id"); return data; }', errors: [{ messageId: "noError" }] },
    { code: 'async function f() { await db.rpc("job_heartbeat", { p: 1 }); }', errors: [{ messageId: "dropped" }] },
    { code: 'async function f() { const r = await db.from("claim").select("id"); return r.data; }', errors: [{ messageId: "noError" }] },
    { code: 'async function f() { return (await db.from("claim").select("id")).data; }', errors: [{ messageId: "member" }] },
    { code: 'async function f() { const [{ data: a }, b] = await Promise.all([db.from("x").select("id"), db.rpc("y")]); return [a, b.data]; }', errors: [{ messageId: "noError" }, { messageId: "noError" }] },
  ],
});

tester.run("no-swallowed-db-error", rule("no-swallowed-db-error"), {
  valid: [
    "resolveGoogleNewsLink(x).catch(() => null)",
    "getThing().catch((e) => { log(e); throw e; })",
    'const params = z.object({ page: z.coerce.number().catch(1), q: z.string().catch("") })',
  ],
  invalid: [
    { code: "loadScoringRules(db).catch(() => null)", errors: [{ messageId: "swallow" }] },
    { code: 'db.from("claim").select("id").then((r) => r).catch(() => [])', errors: [{ messageId: "swallow" }] },
    { code: 'const row = z.object({ claim_type: z.string(), value: z.record(z.string(), z.unknown()).catch({}) })', errors: [{ messageId: "zod" }] },
  ],
});

tester.run("job-begin-via-with-job", rule("job-begin-via-with-job"), {
  valid: ['db.rpc("job_heartbeat", { p_run_id: id })', "withJob(db, 'x', fn)"],
  invalid: [{ code: 'db.rpc("job_begin", { p_job: "x" })', errors: [{ messageId: "direct" }] }, { code: 'db.rpc("job_finish", {})', errors: [{ messageId: "direct" }] }],
});
