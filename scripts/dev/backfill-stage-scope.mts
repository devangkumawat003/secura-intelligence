/**
 * S-local-45 backfill (owner, 11 Nov 2026): mark accepted stage facts that are about the dock / DFR programme
 * (scope "dock") from the words of their own proof quotes (stageScopeFromWords). Facts without dock words stay
 * "drones" (the default, nothing written). Through the audited RPC set_stage_scope as code (never overwrites a
 * person's choice). Signed in as the DB-test approver.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/backfill-stage-scope.mts [--dry]
 */
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { dockWordsIn } from "@/modules/claims";

const dry = process.argv.includes("--dry");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

type Row = { id: string; value: unknown; locked_fields: string[]; account: { canonical_name: string; country_code: string | null } | null };
const facts: Row[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from("claim")
    .select("id, value, locked_fields, account:subject_account_id(canonical_name, country_code)")
    .eq("claim_type", "stage")
    .neq("status", "archived")
    .range(from, from + 999);
  if (error) throw error;
  facts.push(...((data ?? []) as unknown as Row[]));
  if ((data ?? []).length < 1000) break;
}
const quotes = new Map<string, string[]>();
const ids = facts.map((f) => f.id);
for (let i = 0; i < ids.length; i += 200) {
  const { data, error } = await db.from("claim_evidence").select("claim_id, quote").eq("stance", "supports").in("claim_id", ids.slice(i, i + 200));
  if (error) throw error;
  for (const r of data ?? []) quotes.set(r.claim_id, [...(quotes.get(r.claim_id) ?? []), r.quote ?? ""]);
}

const lines: string[] = ["claim_id\taccount\tcountry\tdock words\tquote"];
let dock = 0, written = 0, skipped = 0;
const perCountry = new Map<string, number>();
for (const f of facts) {
  const qs = quotes.get(f.id) ?? [];
  const hit = qs.map((q) => ({ q, words: dockWordsIn(q) })).find((x) => x.words.length > 0);
  if (!hit) continue;
  dock++;
  const cc = f.account?.country_code ?? "?";
  perCountry.set(cc, (perCountry.get(cc) ?? 0) + 1);
  lines.push([f.id, f.account?.canonical_name ?? "", cc, hit.words.join(", "), hit.q.replace(/\s+/g, " ").slice(0, 300)].join("\t"));
  if (dry) continue;
  const { data, error } = await db.rpc("set_stage_scope", {
    p_claim_id: f.id,
    p_scope: "dock",
    p_by_hand: false,
    p_reason: "S-local-45 backfill: the proof quote names a dock, drone-in-a-box or DFR",
  });
  if (error) throw new Error(`${f.id}: ${error.message}`);
  if (data) written++;
  else skipped++;
}
writeFileSync("docs/research/logs/stage-v2-2026-11-11/dock-scope.tsv", lines.join("\n") + "\n");
console.log(`${facts.length} stage facts; ${dock} about the dock${dry ? " (dry run)" : `; ${written} written, ${skipped} left (a person decided or already set)`}`);
console.log([...perCountry].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${n}`).join(", "));
