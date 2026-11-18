/**
 * One-off backfill for owner decision 25 (17 Nov 2026, rule 9.4 v2): facts that are the same fact (same agency,
 * person, kind, stage, stated in the same month, or year for a year-precision date; docks: same vendor and a
 * compatible site) are combined into the oldest one with merge_claim, so their sources count together (two Strong
 * articles → Verified). New facts already combine on accept (claims/server/write/from-proof.ts › findDatedTwin).
 *
 *   npx tsx --env-file=.env.local scripts/dev/combine-twins.mts            dry run: lists what would combine
 *   COMBINE_CONFIRM=yes npx tsx --env-file=.env.local scripts/dev/combine-twins.mts --apply
 *
 * Reads with the service role; writes only through merge_claim, signed in as the DB-test approver (audited).
 * Dev only.
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const apply = process.argv.includes("--apply");
if (apply && process.env.COMBINE_CONFIRM !== "yes") throw new Error("Set COMBINE_CONFIRM=yes to combine for real.");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const svc = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });

type Row = {
  id: string;
  claim_type: string;
  subject_account_id: string | null;
  subject_person_id: string | null;
  stage: string | null;
  event_date: string | null;
  date_precision: string | null;
  value: Record<string, unknown> | null;
  created_at: string;
  confidence: string;
};

const rows: Row[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await svc
    .from("claim")
    .select("id, claim_type, subject_account_id, subject_person_id, stage, event_date, date_precision, value, created_at, confidence")
    .eq("program", "dfr")
    .neq("status", "archived")
    .not("event_date", "is", null)
    .not("subject_account_id", "is", null)
    .in("claim_type", ["dock_deployment", "stage"])
    .order("id")
    .range(from, from + 999);
  if (error) throw new Error(error.message);
  rows.push(...((data ?? []) as Row[]));
  if ((data ?? []).length < 1000) break;
}

const fold = (v: unknown) => (typeof v === "string" ? v.normalize("NFD").replace(/\p{Diacritic}/gu, "").trim().toLowerCase() : "");
const period = (r: Row) => ((r.event_date ?? "").slice(0, r.date_precision === "year" ? 4 : 7));
const keyOf = (r: Row) =>
  [r.subject_account_id, r.subject_person_id ?? "-", r.claim_type, r.stage ?? "-", period(r), r.claim_type === "dock_deployment" ? fold(r.value?.vendor) : ""].join("|");

const groups = new Map<string, Row[]>();
for (const r of rows) groups.set(keyOf(r), [...(groups.get(keyOf(r)) ?? []), r]);

// Within a group, docks with two different named sites stay apart.
const plans: { winner: Row; losers: Row[] }[] = [];
for (const list of groups.values()) {
  if (list.length < 2) continue;
  const sorted = [...list].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const clusters: Row[][] = [];
  for (const r of sorted) {
    const site = fold(r.value?.site);
    const home = clusters.find((c) => c.every((o) => !site || !fold(o.value?.site) || fold(o.value?.site) === site));
    if (home) home.push(r);
    else clusters.push([r]);
  }
  for (const c of clusters) if (c.length > 1) plans.push({ winner: c[0] as Row, losers: c.slice(1) });
}

const names = new Map<string, string>();
const accountIds = [...new Set(plans.map((p) => p.winner.subject_account_id).filter((v): v is string => !!v))];
for (let i = 0; i < accountIds.length; i += 200) {
  const { data } = await svc.from("account").select("id, canonical_name").in("id", accountIds.slice(i, i + 200));
  for (const a of data ?? []) names.set(a.id, a.canonical_name);
}

console.log(`${rows.length} dated facts; ${plans.length} groups would combine (${plans.reduce((n, p) => n + p.losers.length, 0)} facts into ${plans.length}).`);
for (const p of plans) {
  const w = p.winner;
  console.log(
    `  ${names.get(w.subject_account_id ?? "") ?? w.subject_account_id} · ${w.claim_type}${w.stage ? ` ${w.stage}` : ""}${w.claim_type === "dock_deployment" ? ` ${String(w.value?.vendor ?? "")}` : ""} · ${period(w)} · ${[w, ...p.losers].map((r) => r.confidence).join(" + ")}`,
  );
}
if (!apply) {
  console.log("\nDry run: nothing changed. Run with COMBINE_CONFIRM=yes … --apply to combine.");
  process.exit(0);
}

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", { auth: { persistSession: false } });
const { error: signInError } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signInError) throw signInError;
let done = 0;
let failed = 0;
for (const p of plans) {
  for (const l of p.losers) {
    const { error } = await db.rpc("merge_claim", { p_loser: l.id, p_winner: p.winner.id, p_reason: "combined automatically (rule 9.4 v2, owner decision 25)" });
    if (error) {
      failed += 1;
      console.log(`  failed ${l.id} → ${p.winner.id}: ${error.message}`);
    } else done += 1;
  }
}
console.log(`Combined ${done} facts, ${failed} failed.`);
