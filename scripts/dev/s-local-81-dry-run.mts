/**
 * S-local-81 (owner decision 19 Nov 2026): dry run of the re-tiering of source items saved before rule 9.1 v4
 * (team notes Primary; nothing Weak unless its host is in weakHosts; CRM carriers stay Weak). Writes nothing.
 *   npx tsx --env-file=.env.local scripts/dev/s-local-81-dry-run.mts [--out docs/research/logs/remediation-2026-11-19]
 * Calls correct_source_items(p_dry => true) with the service role, then works out what the label changes mean for
 * rule 9.12: every change on an account with a DJI dock fact or on the lead board, DJI dock facts that gain Verified
 * (with lead_dock_problem), and accounts that would become a lead candidate (one step away) or pass every part.
 * The write is NOT done here: `select public.correct_source_items(false, '<reason>')` signed in as an approver/admin.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const outArg = process.argv.indexOf("--out");
const OUT = outArg > 0 ? (process.argv[outArg + 1] ?? "") : "docs/research/logs/remediation-2026-11-19";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", {
  auth: { persistSession: false, autoRefreshToken: false },
});

type Changed = {
  claim_id: string;
  account_id: string | null;
  account: string | null;
  country: string | null;
  person_id: string | null;
  fact: string;
  stage: string | null;
  vendor: string | null;
  status: string;
  from: string;
  to: string;
  stored: string | null;
  override: string | null;
};
type Standing = { account_id: string; account_name: string; tier: number | null; missing: string[]; lead_state: string | null; board_column: string | null; lead_status: string | null };

const { data: result, error } = await db.rpc("correct_source_items", { p_dry: true, p_examples: 0 });
if (error) throw new Error(`correct_source_items dry run: ${error.message}`);
const r = result as { items_tier: Record<string, unknown>; facts: Record<string, unknown> & { changed: Changed[] } };
const changed = r.facts.changed;

const isDji = (v: string | null) => (v ?? "").trim().toLowerCase().split(" ")[0] === "dji";
const accountIds = [...new Set(changed.map((c) => c.account_id).filter((x): x is string => !!x))];

async function inChunks<T>(ids: string[], read: (chunk: string[]) => Promise<T[]>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 200) out.push(...(await read(ids.slice(i, i + 200))));
  return out;
}

const standings = await inChunks<Standing>(accountIds, async (chunk) => {
  const { data, error: e } = await db.from("v_lead_standing").select("account_id, account_name, tier, missing, lead_state, board_column, lead_status").in("account_id", chunk);
  if (e) throw new Error(`v_lead_standing: ${e.message}`);
  return (data ?? []) as Standing[];
});
const standingOf = new Map(standings.map((s) => [s.account_id, s]));

const djiAccounts = new Set(
  (
    await inChunks<{ subject_account_id: string; value: { vendor?: string } | null }>(accountIds, async (chunk) => {
      const { data, error: e } = await db.from("claim").select("subject_account_id, value").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", chunk);
      if (e) throw new Error(`claim: ${e.message}`);
      return (data ?? []) as { subject_account_id: string; value: { vendor?: string } | null }[];
    })
  )
    .filter((c) => isDji(c.value?.vendor ?? null))
    .map((c) => c.subject_account_id),
);

const personIds = [...new Set(changed.map((c) => c.person_id).filter((x): x is string => !!x))];
const people = new Map(
  (
    await inChunks<{ id: string; full_name: string }>(personIds, async (chunk) => {
      const { data, error: e } = await db.from("person").select("id, full_name").in("id", chunk);
      if (e) throw new Error(`person: ${e.message}`);
      return (data ?? []) as { id: string; full_name: string }[];
    })
  ).map((p) => [p.id, p.full_name]),
);

// DJI dock facts that gain Verified: does the dock count for 9.12 (lead_dock_problem), and what does the account miss?
const gained = changed.filter((c) => c.fact === "dock_deployment" && isDji(c.vendor) && c.to === "verified" && c.from !== "verified" && !c.override && c.status !== "archived");
const gainedRows: Array<Changed & { problem: string | null; missingBefore: string[]; missingAfter: string[]; tier: number | null; outcome: string }> = [];
for (const g of gained) {
  const { data: problem, error: e } = await db.rpc("lead_dock_problem", { p_claim_id: g.claim_id });
  if (e) throw new Error(`lead_dock_problem: ${e.message}`);
  const st = g.account_id ? standingOf.get(g.account_id) : undefined;
  const before = st?.missing ?? ["confirmed_dji_dock", "approachable_champion", "tier"];
  const dockParts = ["confirmed_dji_dock", "dji_dock_too_old", "dji_dock_not_live"];
  const after = problem ? before.filter((m) => !dockParts.includes(m)).concat(problem) : before.filter((m) => !dockParts.includes(m));
  const outcome =
    !before.some((m) => dockParts.includes(m))
      ? "already had a counting DJI dock"
      : problem
        ? `dock does not count yet (${problem})`
        : after.length === 0
          ? "WOULD PASS every 9.12 part (Auto-accept may qualify it)"
          : after.length === 1
            ? `would become one step away (missing ${after[0]})`
            : `still missing ${after.join(", ")}`;
  gainedRows.push({ ...g, problem: (problem as string | null) ?? null, missingBefore: before, missingAfter: after, tier: st?.tier ?? null, outcome });
}

const onWatch = changed.filter((c) => c.account_id && (djiAccounts.has(c.account_id) || standingOf.get(c.account_id)?.lead_state || standingOf.get(c.account_id)?.lead_status));
const personGained = changed.filter((c) => c.fact === "person_role" && c.to === "verified" && c.from !== "verified");

const day = new Date().toISOString().slice(0, 10);
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "s-local-81-dry-run.json"), JSON.stringify({ day, result: r, gained: gainedRows, onWatch }, null, 2));

const line = (c: Changed) =>
  `| ${c.account ?? "(no account)"} | ${c.country ?? ""} | ${c.fact}${c.stage ? ` (${c.stage})` : ""}${c.vendor ? ` · ${c.vendor}` : ""}${c.person_id ? ` · ${people.get(c.person_id) ?? c.person_id}` : ""} | ${c.from} → ${c.to}${c.override ? ` (held: set by hand ${c.override})` : ""} | ${standingOf.get(c.account_id ?? "")?.board_column ?? standingOf.get(c.account_id ?? "")?.lead_state ?? ""} | \`${c.claim_id}\` |`;
const md = [
  `# S-local-81 dry run (${day}): team notes Primary, nothing Weak by default`,
  "",
  "Nothing was written. Command: `npx tsx --env-file=.env.local scripts/dev/s-local-81-dry-run.mts`.",
  "",
  "## Items whose tier changes",
  "",
  "```json",
  JSON.stringify({ total: r.items_tier.total, by_change: r.items_tier.by_change, by_kind: r.items_tier.by_kind, with_proof: r.items_tier.with_proof }, null, 2),
  "```",
  "",
  "| Host | Kind | Change | Items | With proof |",
  "| --- | --- | --- | --- | --- |",
  ...((r.items_tier.top_hosts as Array<{ host: string; kind: string; change: string; items: number; with_proof: number }>) ?? []).map((h) => `| ${h.host} | ${h.kind} | ${h.change} | ${h.items} | ${h.with_proof} |`),
  "",
  "## Label changes",
  "",
  "```json",
  JSON.stringify({ touched: r.facts.touched, label_changes: r.facts.label_changes, by_type: r.facts.label_changes_by_type, shown: r.facts.shown_label_changes, held_by_override: r.facts.held_by_override, dji_dock_verified_gained: r.facts.dji_dock_verified_gained, dji_dock_verified_lost: r.facts.dji_dock_verified_lost }, null, 2),
  "```",
  "",
  "## DJI dock facts that gain Verified (rule 9.12)",
  "",
  "| Account | Country | Tier | From → to | Dock counts? | Missing before | Missing after | Outcome | Fact |",
  "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ...gainedRows.map((g) => `| ${g.account} | ${g.country ?? ""} | ${g.tier ?? "—"} | ${g.from} → ${g.to} | ${g.problem ?? "yes"} | ${g.missingBefore.join(", ")} | ${g.missingAfter.join(", ") || "nothing"} | ${g.outcome} | \`${g.claim_id}\` |`),
  "",
  `## Every change on an account with a DJI dock fact or on the lead board (${onWatch.length})`,
  "",
  "| Account | Country | Fact | Label | Board | Fact id |",
  "| --- | --- | --- | --- | --- | --- |",
  ...onWatch.map(line),
  "",
  `## Contact role facts that gain Verified (${personGained.length}; a Champion / Decision maker status needs a Verified proof fact)`,
  "",
  "| Account | Country | Fact | Label | Board | Fact id |",
  "| --- | --- | --- | --- | --- | --- |",
  ...personGained.map(line),
  "",
  `## All ${changed.length} label changes`,
  "",
  "| Account | Country | Fact | Label | Board | Fact id |",
  "| --- | --- | --- | --- | --- | --- |",
  ...changed.map(line),
  "",
].join("\n");
fs.writeFileSync(path.join(OUT, "s-local-81-dry-run.md"), md);
console.log(JSON.stringify({ items: r.items_tier.total, by_kind: r.items_tier.by_kind, labels: r.facts.label_changes, gained: gainedRows.map((g) => `${g.account}: ${g.outcome}`), onWatch: onWatch.length, personGained: personGained.length }, null, 2));
