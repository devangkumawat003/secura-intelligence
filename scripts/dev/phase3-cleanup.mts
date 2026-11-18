/**
 * Phase 3 clean-up of existing facts (remediation plan Phase 3, last item; S-local-74). Plans with
 * `phase3-cleanup-plan.ts` (the existing rules only) and writes only through the S-local-74 RPCs.
 *
 * Dry run (default; reads with the service role, writes nothing; every planned item is also checked by its RPC
 * with p_dry = true):
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/phase3-cleanup.mts [--out <file.json>]
 *
 * Apply ONE step after the owner's go (re-plans from the live data first; run the steps in this order):
 *   CLEANUP_CONFIRM=yes npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/phase3-cleanup.mts --apply <step> --reason "<why>"
 *   steps: labels → split → merge → vendor → dates → merge → recompute
 * The split may be applied one reason or kind at a time: --reasons different,far_apart --types stage,tender
 *   (--types also limits the dates step).
 *   (reasons: different, far_apart, no_day, undated_on_dated, dated_on_undated, other_month).
 * The write signs in as CLEANUP_EMAIL / CLEANUP_PASSWORD (an approver or admin; default: the DB-test approver) and
 * calls the RPCs with p_dry = false; each RPC checks the role, the reason and that no person's decision holds the
 * fact, and writes audit_log.
 *
 * Not here: S-local-72's correct_source_items (tiers and origins) waits for the owner's own go; its numbers are
 * separate. The labels below use today's tiers and origins.
 */
import { writeFileSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { parseProofQuoteParams, type ClaimType, type Confidence, type DatePrecision, type SourceTier, type Stance } from "@/modules/claims";
import { DEFAULT_FACT_JOIN_PARAMS, dockVendorKey } from "@/modules/claims/rules/fact-join";
import {
  SPLIT_REASONS,
  planCleanup,
  splitEvidenceIds,
  type CleanupPlan,
  type PlanAnswer,
  type PlanClaim,
  type PlanEvidence,
  type PlanInput,
  type PlanPage,
  type SimClaim,
} from "./phase3-cleanup-plan";

const arg = (n: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
};
const STEPS = ["labels", "split", "merge", "vendor", "dates", "recompute"] as const;
type Step = (typeof STEPS)[number];
const applyStep = arg("apply") as Step | null;
if (applyStep && !STEPS.includes(applyStep)) throw new Error(`--apply takes one of: ${STEPS.join(", ")}`);
if (applyStep && process.env.CLEANUP_CONFIRM !== "yes") throw new Error("Set CLEANUP_CONFIRM=yes to write.");
const reason = arg("reason");
if (applyStep && (!reason || reason.trim().length < 5)) throw new Error('--reason "<why>" is required to write.');
const list = (n: string) => arg(n)?.split(",").map((x) => x.trim()).filter(Boolean) ?? null;
const splitReasons = list("reasons");
if (splitReasons?.some((r) => !(SPLIT_REASONS as readonly string[]).includes(r))) throw new Error(`--reasons takes: ${SPLIT_REASONS.join(", ")}`);
const splitTypes = list("types");
const out = arg("out") ?? "/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/cleanup-dry.json";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const svc = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

async function all<T>(build: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(from, from + 999);
    if (error) throw new Error(error.message);
    const page = (data ?? []) as T[];
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

async function inChunks<T>(ids: string[], build: (chunk: string[]) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let i = 0; i < ids.length; i += 150) {
    const { data, error } = await build(ids.slice(i, i + 150));
    if (error) throw new Error(error.message);
    rows.push(...((data ?? []) as T[]));
  }
  return rows;
}

async function liveParams(rule: string): Promise<unknown> {
  const { data } = await svc.from("rule_version").select("params").eq("rule", rule).eq("program", "dfr").is("valid_to", null).maybeSingle();
  return (data as { params?: unknown } | null)?.params ?? null;
}

type Loaded = PlanInput & { accountName: Map<string, string>; leadBoard: Map<string, string> };

async function load(): Promise<Loaded> {
  type ClaimRow = {
    id: string; claim_type: ClaimType; subject_account_id: string | null; subject_person_id: string | null; value: Record<string, unknown> | null;
    stage: string | null; event_date: string | null; date_precision: DatePrecision | null; date_source_item_id: string | null; confidence: Confidence;
    confidence_override: Confidence | null; locked_fields: string[] | null; accept_batch_id: string | null; created_at: string;
  };
  const claimRows = await all<ClaimRow>((f, t) =>
    svc.from("claim")
      .select("id, claim_type, subject_account_id, subject_person_id, value, stage, event_date, date_precision, date_source_item_id, confidence, confidence_override, locked_fields, accept_batch_id, created_at")
      .neq("status", "archived").order("id").range(f, t));
  const claimIds = claimRows.map((c) => c.id);
  type EvRow = { id: string; claim_id: string; source_item_id: string; quote: string; stance: Stance; captured_via: string; created_at: string; accept_batch_id: string | null };
  const evRows = await inChunks<EvRow>(claimIds, (ch) => svc.from("claim_evidence").select("id, claim_id, source_item_id, quote, stance, captured_via, created_at, accept_batch_id").in("claim_id", ch));
  type AnsRow = { id: string; claim_id: string; source_item_id: string; question: string; field: string; value: unknown; words: string };
  const ansRows = await inChunks<AnsRow>(claimIds, (ch) =>
    svc.from("research_answer").select("id, claim_id, source_item_id, question, field, value, words").in("status", ["accepted", "edited"]).in("claim_id", ch));
  const pageIds = [...new Set(evRows.map((e) => e.source_item_id))];
  type PageRow = { id: string; tier: SourceTier; origin_item_id: string | null; publish_date: string | null; fetched_at: string | null; snapshot_path: string | null };
  const pageRows = await inChunks<PageRow>(pageIds, (ch) => svc.from("source_item").select("id, tier, origin_item_id, publish_date, fetched_at, snapshot_path").in("id", ch));
  const { data: batches } = await svc.from("auto_accept_batch").select("id").eq("review_state", "pending");
  const pending = new Set(((batches ?? []) as { id: string }[]).map((b) => b.id));

  const accountIds = [...new Set(claimRows.map((c) => c.subject_account_id).filter((x): x is string => !!x))];
  const accRows = await inChunks<{ id: string; name: string }>(accountIds, (ch) => svc.from("account").select("id, name:canonical_name").in("id", ch));
  const leadRows = await all<{ account_id: string; lead_state: string | null; lead_status: string | null }>((f, t) =>
    svc.from("v_lead_board").select("account_id, lead_state, lead_status").range(f, t));

  const usedBy = new Map<string, string>();
  const leads = await all<{ first_signal_claim_id: string | null; status: string }>((f, t) => svc.from("lead").select("first_signal_claim_id, status").range(f, t));
  for (const l of leads) if (l.first_signal_claim_id && l.status !== "disqualified") usedBy.set(l.first_signal_claim_id, "an MQL");
  const champs = await all<{ evidence_claim_id: string | null }>((f, t) => svc.from("champion").select("evidence_claim_id").range(f, t));
  for (const c of champs) if (c.evidence_claim_id) usedBy.set(c.evidence_claim_id, "a contact's status");
  const briefs = await all<{ trigger_claim_id: string | null }>((f, t) => svc.from("brief").select("trigger_claim_id").range(f, t));
  for (const b of briefs) if (b.trigger_claim_id) usedBy.set(b.trigger_claim_id, "a brief");

  const evPending = new Set(evRows.filter((e) => e.accept_batch_id && pending.has(e.accept_batch_id)).map((e) => e.claim_id));
  const claims: PlanClaim[] = claimRows.map((c) => ({
    id: c.id, claimType: c.claim_type, accountId: c.subject_account_id, personId: c.subject_person_id, value: c.value, stage: c.stage,
    eventDate: c.event_date, datePrecision: c.date_precision, dateSourceItemId: c.date_source_item_id, confidence: c.confidence,
    override: c.confidence_override, lockedFields: c.locked_fields ?? [], pendingBatch: (!!c.accept_batch_id && pending.has(c.accept_batch_id)) || evPending.has(c.id),
    createdAt: c.created_at,
  }));
  const evidence: PlanEvidence[] = evRows.map((e) => ({ id: e.id, claimId: e.claim_id, sourceItemId: e.source_item_id, quote: e.quote, stance: e.stance, capturedVia: e.captured_via, createdAt: e.created_at }));
  const answers: PlanAnswer[] = ansRows.map((a) => ({ id: a.id, claimId: a.claim_id, sourceItemId: a.source_item_id, question: a.question, field: a.field, value: a.value, words: a.words }));
  const pages = new Map<string, PlanPage>(pageRows.map((p) => [p.id, { id: p.id, tier: p.tier, originItemId: p.origin_item_id, publishDate: p.publish_date, fetchedAt: p.fetched_at }]));

  // Page text only for dock facts' proof pages (the maker check).
  const dockIds = new Set(claims.filter((c) => c.claimType === "dock_deployment").map((c) => c.id));
  const pageText = new Map<string, string>();
  const snap = new Map(pageRows.map((p) => [p.id, p.snapshot_path]));
  for (const pid of new Set(evRows.filter((e) => dockIds.has(e.claim_id)).map((e) => e.source_item_id))) {
    const path = snap.get(pid);
    if (!path) continue;
    const { data } = await svc.storage.from("snapshots").download(path);
    if (data) pageText.set(pid, await data.text());
  }

  const fj = (await liveParams("claim_key")) as { undatedJoinMonths?: number } | null;
  const conf = (await liveParams("confidence")) as { strongOriginsToConfirm?: number } | null;
  return {
    claims, evidence, answers, pages, pageText, usedBy,
    params: {
      factJoin: { undatedJoinMonths: fj?.undatedJoinMonths ?? DEFAULT_FACT_JOIN_PARAMS.undatedJoinMonths },
      proofQuote: parseProofQuoteParams(await liveParams("proof_quote")),
      confidence: { strongOriginsToConfirm: conf?.strongOriginsToConfirm ?? 2 },
    },
    accountName: new Map(accRows.map((a) => [a.id, a.name])),
    leadBoard: new Map(leadRows.map((l) => [l.account_id, l.lead_state ?? l.lead_status ?? "on the lead board"])),
  };
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

function describe(c: Pick<PlanClaim, "claimType" | "stage" | "value" | "eventDate" | "datePrecision"> | undefined): string {
  if (!c) return "(none)";
  const v = c.value ?? {};
  const pick = (k: string) => (typeof v[k] === "string" || typeof v[k] === "number" ? String(v[k]) : null);
  const parts = [
    c.claimType,
    c.stage,
    c.claimType === "dock_deployment" ? [pick("vendor"), pick("model"), pick("count") && `×${pick("count")}`, pick("site") && `at ${pick("site")}`].filter(Boolean).join(" ") : null,
    pick("roleTitle") ?? pick("reference") ?? pick("title") ?? pick("programme"),
    c.eventDate ? `stated ${c.datePrecision === "year" ? c.eventDate.slice(0, 4) : c.datePrecision === "month" ? c.eventDate.slice(0, 7) : c.eventDate}` : "no stated date",
  ].filter(Boolean);
  return parts.join(" · ").slice(0, 220);
}

function report(input: Loaded, plan: CleanupPlan, rpcChecks: Record<string, { ok: number; refused: Record<string, number> }>, sqlDrift: unknown) {
  const byId = new Map(input.claims.map((c) => [c.id, c]));
  const acc = (id: string | null | undefined) => (id ? (input.accountName.get(id) ?? id) : "(no account)");
  const claimOf = (id: string): PlanClaim | SimClaim | undefined => byId.get(id) ?? plan.after.get(id);
  const five = <T,>(xs: T[], f: (x: T) => object) => xs.slice(0, 5).map(f);
  const count = <T,>(xs: T[], key: (x: T) => string) => xs.reduce<Record<string, number>>((m, x) => ((m[key(x)] = (m[key(x)] ?? 0) + 1), m), {});

  // Important accounts: on the lead board (MQL or one step away), or a Verified DJI dock before or after.
  const djiVerified = new Set<string>();
  for (const c of [...input.claims, ...plan.after.values()]) {
    const sim = plan.after.get(c.id);
    const eff = sim && !sim.archived ? (sim.override ?? plan.labels.find((l) => l.claimId === c.id)?.effectiveTo ?? sim.confidence) : null;
    if (c.claimType === "dock_deployment" && c.accountId && dockVendorKey(c.value?.vendor) === "dji" && ((c.override ?? c.confidence) === "verified" || eff === "verified")) {
      djiVerified.add(c.accountId);
    }
  }
  const why = (accountId: string | null) =>
    accountId ? [input.leadBoard.get(accountId) && `lead board: ${input.leadBoard.get(accountId)}`, djiVerified.has(accountId) && "Verified DJI dock"].filter(Boolean).join("; ") : "";
  const important = plan.labels.filter((l) => why(l.accountId));
  // Accounts whose Verified DJI dock (rule 9.12's first criterion) appears or disappears.
  const label = new Map(plan.labels.map((l) => [l.claimId, l.effectiveTo]));
  const djiBefore = new Set(input.claims.filter((c) => c.claimType === "dock_deployment" && c.accountId && dockVendorKey(c.value?.vendor) === "dji" && (c.override ?? c.confidence) === "verified").map((c) => c.accountId as string));
  const djiAfter = new Set(
    [...plan.after.values()]
      .filter((c) => !c.archived && c.claimType === "dock_deployment" && c.accountId && dockVendorKey(c.value?.vendor) === "dji")
      .filter((c) => (label.has(c.id) ? label.get(c.id) : (c.override ?? c.confidence)) === "verified")
      .map((c) => c.accountId as string),
  );
  const importantByAccount = count(important, (l) => `${acc(l.accountId)} (${why(l.accountId)})`);

  return {
    generated_at: new Date().toISOString(),
    note: "Dry run only: nothing was written. Labels use today's tiers and origins (S-local-72 correct_source_items not applied; its dry run is separate).",
    live_facts: input.claims.length,
    steps: {
      "1_split": {
        rule: "rule 9.4 v3 (claims/rules/fact-join.ts): proof pages the v3 join rule would have kept apart become their own fact, each keeping its own proofs and values",
        facts_split: new Set(plan.splits.map((s) => s.claimId)).size,
        new_facts: plan.splits.length,
        proofs_moved: plan.splits.reduce((n, s) => n + s.evidenceIds.length, 0),
        by_type: count(plan.splits, (s) => byId.get(s.claimId)?.claimType ?? "?"),
        by_reason: count(plan.splits, (s) => `${s.reasonCode}: ${s.why}`),
        by_reason_and_type: count(plan.splits, (s) => `${s.reasonCode} / ${byId.get(s.claimId)?.claimType ?? "?"}`),
        with_date_on_new_fact: plan.splits.filter((s) => s.date).length,
        rpc_dry_check: rpcChecks.split,
        examples: five(plan.splits, (s) => ({
          account: acc(byId.get(s.claimId)?.accountId),
          fact: s.claimId,
          before: describe(byId.get(s.claimId)),
          after: `stays: ${describe(byId.get(s.claimId))}; new: ${describe(plan.after.get(s.newKey))} (${s.pageIds.length} page(s), ${s.evidenceIds.length} proof(s))`,
          why: s.why,
        })),
        all: plan.splits.map((s) => ({
          account: acc(byId.get(s.claimId)?.accountId),
          fact: s.claimId,
          stays: describe(byId.get(s.claimId)),
          new: describe(plan.after.get(s.newKey)),
          pages: s.pageIds.length,
          why: s.why,
        })),
      },
      "2_merge": {
        rule: "duplicate live facts: same account, person, kind, stage, stated month (never year-only), dock maker/model/site; docks and stages only; oldest wins (merge_claim)",
        merges: plan.merges.length,
        by_type: count(plan.merges, (m) => claimOf(m.loserId)?.claimType ?? "?"),
        rpc_dry_check: rpcChecks.merge,
        examples: five(plan.merges, (m) => ({ account: acc(claimOf(m.loserId)?.accountId), fact: m.loserId, before: describe(claimOf(m.loserId)), after: `merged into ${m.winnerId}: ${describe(claimOf(m.winnerId))}`, why: "same fact stated in the same month" })),
      },
      "3_form_label_proofs": {
        rule: "S-local-68 proof_quote boilerplate (rule_version 'proof_quote'): form-label quotes go to claim_evidence_archive; a fact left with no proof is set aside",
        proofs_archived: plan.archiveEvidence.length,
        facts_touched: new Set(plan.archiveEvidence.map((a) => a.claimId)).size,
        facts_set_aside: plan.archiveClaims.length,
        by_pattern: count(plan.archiveEvidence, (a) => a.pattern),
        rpc_dry_check: { evidence: rpcChecks.archive_evidence, facts: rpcChecks.archive_claim },
        examples: five(plan.archiveEvidence, (a) => ({
          account: acc(claimOf(a.claimId)?.accountId),
          fact: a.claimId,
          before: `${describe(claimOf(a.claimId))}; proof “${a.quote.slice(0, 120)}”`,
          after: plan.archiveClaims.some((c) => c.claimId === a.claimId) ? "proof archived; fact set aside (no proof left)" : "proof archived; fact keeps its other proofs",
          why: `quote matches the form label ${a.pattern}`,
        })),
      },
      "4_dock_maker": {
        rule: "S-local-68 dockMakerSentence: no proof states this maker for this dock → the maker its own sentence names, else Unknown",
        facts: plan.vendors.length,
        to: count(plan.vendors, (v) => `${v.from} -> ${v.to}`),
        rpc_dry_check: rpcChecks.vendor,
        all: plan.vendors.map((v) => ({ account: acc(claimOf(v.claimId)?.accountId), fact: v.claimId, before: describe(claimOf(v.claimId)), after: `vendor ${v.to}`, why: v.why, words: v.words })),
      },
      "5_missing_dates": {
        rule: "S-local-12: an undated fact whose proof words state a date with its year (extraction parseStatedDate) gets that date through set_claim_date (origin import; never locks)",
        facts: plan.dates.length,
        by_type: count(plan.dates, (d) => claimOf(d.claimId)?.claimType ?? "?"),
        by_precision: count(plan.dates, (d) => d.precision),
        rpc_dry_check: rpcChecks.dates,
        examples: five(plan.dates, (d) => ({ account: acc(claimOf(d.claimId)?.accountId), fact: d.claimId, before: describe(claimOf(d.claimId)) , after: `stated ${d.eventDate} (${d.precision})`, why: `the proof says “${d.words}”: “${d.quote.slice(0, 140)}”` })),
      },
      "6_merge_after_dates": {
        merges: plan.merges2.length,
        examples: five(plan.merges2, (m) => ({ account: acc(claimOf(m.loserId)?.accountId), fact: m.loserId, after: `merged into ${m.winnerId}` })),
      },
      "7_recompute_labels": {
        rule: "rules 9.1 / 9.2 (computeConfidence = recompute_confidence) over every live fact after steps 1-6",
        sql_drift_today_before_any_step: sqlDrift,
        changes: plan.labels.length,
        effective_label_changes: plan.labels.filter((l) => l.effectiveFrom !== l.effectiveTo).length,
        by_change: count(plan.labels, (l) => `${l.claimType}: ${l.from ?? "new fact"} -> ${l.to ?? "set aside/merged"}`),
        held_by_override: plan.labels.filter((l) => l.effectiveFrom === l.effectiveTo && l.from !== l.to).length,
        verified_dji_dock_accounts: {
          before: djiBefore.size,
          after: djiAfter.size,
          lose: [...djiBefore].filter((a) => !djiAfter.has(a)).map(acc),
          gain: [...djiAfter].filter((a) => !djiBefore.has(a)).map(acc),
        },
        important_changes_by_account: importantByAccount,
        important_accounts: important.map((l) => ({
          account: acc(l.accountId),
          why_important: why(l.accountId),
          fact: l.claimId,
          what: describe(claimOf(l.claimId)),
          before: l.effectiveFrom,
          after: l.effectiveTo,
        })),
        examples: five(plan.labels, (l) => ({ account: acc(l.accountId), fact: l.claimId, before: l.effectiveFrom, after: l.effectiveTo, what: describe(claimOf(l.claimId)) })),
      },
    },
    held_by_a_person_not_touched: plan.held.map((h) => ({ step: h.step, account: acc(claimOf(h.claimId)?.accountId), fact: h.claimId, what: describe(claimOf(h.claimId)), why: h.why, detail: h.detail })),
    apply_commands: Object.fromEntries(
      STEPS.map((s) => [s, `CLEANUP_CONFIRM=yes npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/phase3-cleanup.mts --apply ${s} --reason "<why>"${s === "split" ? " [--reasons ...] [--types ...]" : s === "dates" ? " [--types ...]" : ""}`]),
    ),
  };
}

// ---------------------------------------------------------------------------
// RPC calls (dry check, or the write)
// ---------------------------------------------------------------------------

type Call = { kind: string; fn: string; args: Record<string, unknown> };

function calls(plan: CleanupPlan, step: Step | "all", why: string, dry: boolean): Call[] {
  const r = { p_reason: why, p_dry: dry };
  const out: Call[] = [];
  const want = (s: Step) => step === "all" || step === s;
  if (want("split"))
    for (const s of plan.splits)
      out.push({ kind: "split", fn: "cleanup_split_claim", args: {
        p_claim_id: s.claimId, p_evidence_ids: splitEvidenceIds(s), p_value: s.value, p_stage: s.stage,
        p_event_date: s.date?.eventDate ?? null, p_date_precision: s.date?.precision ?? null, p_date_quote: s.date?.words ?? null,
        p_date_source_item_id: s.date?.itemId ?? null, ...r } });
  // On a dry check the split facts do not exist yet: only merges between existing facts are checked.
  if (want("merge"))
    for (const m of [...plan.merges, ...plan.merges2])
      if (!m.loserId.startsWith("split:") && !m.winnerId.startsWith("split:") && (!dry || plan.merges.includes(m)))
        out.push({ kind: "merge", fn: "cleanup_merge_claims", args: { p_loser: m.loserId, p_winner: m.winnerId, ...r } });
  if (want("labels")) {
    for (const a of plan.archiveEvidence) out.push({ kind: "archive_evidence", fn: "cleanup_archive_evidence", args: { p_evidence_id: a.evidenceId, p_rule: "boilerplate_quote", ...r } });
    if (!dry) for (const c of plan.archiveClaims) out.push({ kind: "archive_claim", fn: "cleanup_archive_claim", args: { p_claim_id: c.claimId, ...r } });
  }
  if (want("vendor")) for (const v of plan.vendors) if (!v.claimId.startsWith("split:")) out.push({ kind: "vendor", fn: "cleanup_set_dock_vendor", args: { p_claim_id: v.claimId, p_vendor: v.to, ...r } });
  if (want("dates"))
    for (const d of plan.dates)
      if (!d.claimId.startsWith("split:") && (!splitTypes || splitTypes.includes(plan.after.get(d.claimId)?.claimType ?? "")))
        out.push({ kind: "dates", fn: "cleanup_set_claim_date", args: { p_claim_id: d.claimId, p_event_date: d.eventDate, p_date_precision: d.precision, p_date_quote: d.words, p_source_item_id: d.itemId, ...r } });
  if (want("recompute") && !dry) out.push({ kind: "recompute", fn: "cleanup_recompute_labels", args: r });
  return out;
}

async function run(db: SupabaseClient, list: Call[]) {
  const res: Record<string, { ok: number; refused: Record<string, number> }> = {};
  const errors: string[] = [];
  // One kind after another (a fact is set aside only after its proofs are archived); within a kind, 6 at a time.
  for (const kind of [...new Set(list.map((c) => c.kind))]) {
    const part = list.filter((c) => c.kind === kind);
    let i = 0;
    await Promise.all(Array.from({ length: 6 }, () => worker(part, () => i++)));
  }
  return { res, errors };
  async function worker(part: Call[], next: () => number) {
    for (let k = next(); k < part.length; k = next()) {
      const c = part[k];
      if (!c) break;
      const r = (res[c.kind] ??= { ok: 0, refused: {} });
      const { error } = await db.rpc(c.fn, c.args);
      if (error) {
        const k = error.hint === "held" ? `held: ${error.message}` : error.message;
        r.refused[k] = (r.refused[k] ?? 0) + 1;
        if (errors.length < 30) errors.push(`${c.fn} ${JSON.stringify(c.args).slice(0, 160)} → ${error.message}`);
      } else r.ok += 1;
    }
  }
}

// ---------------------------------------------------------------------------

const input = await load();
const plan = planCleanup({ ...input, splitReasons: splitReasons as typeof SPLIT_REASONS[number][] | null, splitTypes: splitTypes as ClaimType[] | null });

if (!applyStep) {
  const { res, errors } = await run(svc, calls(plan, "all", "Phase 3 clean-up dry run", true));
  const { data: drift } = await svc.rpc("cleanup_recompute_labels", { p_dry: true });
  const d = drift as { claims?: unknown } | null;
  if (d) delete d.claims;
  const rep = report(input, plan, res, d);
  writeFileSync(out, JSON.stringify({ ...rep, rpc_dry_errors_sample: errors }, null, 2));
  const s = rep.steps;
  console.log(JSON.stringify({
    split: s["1_split"].new_facts, merge: s["2_merge"].merges, proofs_archived: s["3_form_label_proofs"].proofs_archived,
    facts_set_aside: s["3_form_label_proofs"].facts_set_aside, vendor: s["4_dock_maker"].facts, dates: s["5_missing_dates"].facts,
    merge_after_dates: s["6_merge_after_dates"].merges, label_changes: s["7_recompute_labels"].changes, held: rep.held_by_a_person_not_touched.length,
    rpc: res, out,
  }, null, 2));
} else {
  const email = process.env.CLEANUP_EMAIL;
  let db: SupabaseClient;
  if (email) {
    db = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "", { auth: { persistSession: false } });
    const { error } = await db.auth.signInWithPassword({ email, password: process.env.CLEANUP_PASSWORD ?? "" });
    if (error) throw new Error(`sign-in failed: ${error.message}`);
  } else {
    const { signInAs } = await import("../../tests/db/helpers");
    db = (await signInAs("approver")) as unknown as SupabaseClient;
  }
  const list = calls(plan, applyStep, `Phase 3 clean-up (${applyStep}): ${reason}`, false);
  const { res, errors } = await run(db, list);
  console.log(JSON.stringify({ step: applyStep, calls: list.length, res, errors }, null, 2));
}
