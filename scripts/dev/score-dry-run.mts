/**
 * Fit + Intent dry run (owner decision 25): scores every account with the new rule and prints the tier counts next
 * to today's SCUBA tiers. Read-only (service role, selects only); nothing is saved.
 *
 *   npx tsx --env-file=.env.local scripts/dev/score-dry-run.mts [--cutoff 60] [--top 15]
 */
import { createClient } from "@supabase/supabase-js";
import { DEFAULT_SCORING_PARAMS, scoreFitIntent, type ScoreConfidence, type ScoreFact, type ScoreLevel } from "../../src/modules/accounts/rules/fit-intent";
import type { AgencyType } from "../../src/modules/accounts/rules/agency-type";

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
};
const params = { ...DEFAULT_SCORING_PARAMS, tierCutoff: Number(arg("cutoff") ?? DEFAULT_SCORING_PARAMS.tierCutoff) };
const top = Number(arg("top") ?? 15);
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });

type Page = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
async function all<T>(what: string, page: (from: number, to: number) => Page): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error) throw new Error(`${what}: ${error.message}`);
    out.push(...((data ?? []) as T[]));
    if ((data ?? []).length < 1000) return out;
  }
}

const accounts = await all<{ id: string; canonical_name: string; country_code: string | null }>("accounts", (f, t) =>
  db.from("account").select("id, canonical_name, country_code").is("merged_into_id", null).order("id").range(f, t),
);
const profiles = await all<{ account_id: string; agency_type: AgencyType; size_band: ScoreLevel | null; tier: number | null; fit_override: number | null }>("profiles", (f, t) =>
  db.from("account_dfr_profile").select("account_id, agency_type, size_band, tier, fit_override").order("account_id").range(f, t),
);
const claims = await all<{ id: string; claim_type: string; stage: string | null; value: Record<string, unknown> | null; confidence: string; confidence_override: string | null; subject_account_id: string }>(
  "facts",
  (f, t) =>
    db
      .from("claim")
      .select("id, claim_type, stage, value, confidence, confidence_override, subject_account_id")
      .eq("program", "dfr")
      .neq("status", "archived")
      .not("subject_account_id", "is", null)
      .order("id")
      .range(f, t),
);
const dates = await all<{ claim_id: string; known_date: string | null }>("dates", (f, t) => db.from("v_claim_dates").select("claim_id, known_date").order("claim_id").range(f, t));
const contacts = await all<{ agency_account_id: string; contact_status: string | null }>("contacts", (f, t) =>
  db.from("champion").select("agency_account_id, contact_status").order("id").range(f, t),
);
const markets = await all<{ country_code: string; computed_priority: string | null; priority_override: string | null }>("markets", (f, t) =>
  db.from("v_country_market").select("country_code, computed_priority, priority_override").range(f, t),
);

const known = new Map(dates.map((d) => [d.claim_id, d.known_date]));
const prio = new Map(markets.map((m) => [m.country_code, (m.priority_override ?? m.computed_priority) as "high" | "medium" | "low" | null]));
const profileOf = new Map(profiles.map((p) => [p.account_id, p]));
const factsOf = new Map<string, ScoreFact[]>();
for (const c of claims) {
  const f: ScoreFact = {
    id: c.id,
    claimType: c.claim_type,
    stage: c.stage,
    vendor: typeof c.value?.vendor === "string" ? c.value.vendor : null,
    title: typeof c.value?.title === "string" ? c.value.title : null,
    confidence: (c.confidence_override ?? c.confidence) as ScoreConfidence,
    knownDate: known.get(c.id) ?? null,
  };
  factsOf.set(c.subject_account_id, [...(factsOf.get(c.subject_account_id) ?? []), f]);
}
const statusesOf = new Map<string, (string | null)[]>();
for (const c of contacts) statusesOf.set(c.agency_account_id, [...(statusesOf.get(c.agency_account_id) ?? []), c.contact_status]);

const today = new Date();
const counts = { 1: 0, 2: 0, 3: 0 } as Record<1 | 2 | 3, number>;
const move = new Map<string, number>();
const byReason = { fitOnly: 0, intentOnly: 0, both: 0 };
const scored: { name: string; cc: string | null; fit: number; intent: number; tier: number; old: number | null }[] = [];
for (const a of accounts) {
  const p = profileOf.get(a.id);
  const s = scoreFitIntent(
    {
      agencyType: p?.agency_type ?? null,
      sizeBand: p?.size_band ?? null,
      countryPriority: a.country_code ? (prio.get(a.country_code) ?? null) : null,
      facts: factsOf.get(a.id) ?? [],
      contactStatuses: statusesOf.get(a.id) ?? [],
    },
    today,
    params,
  );
  counts[s.tier] += 1;
  const old = p ? (p.fit_override ?? p.tier) : null;
  const k = `${old ?? "none"} → ${s.tier}`;
  move.set(k, (move.get(k) ?? 0) + 1);
  const hi = (n: number) => n >= params.tierCutoff;
  if (hi(s.fit) && hi(s.intent)) byReason.both += 1;
  else if (hi(s.fit)) byReason.fitOnly += 1;
  else if (hi(s.intent)) byReason.intentOnly += 1;
  scored.push({ name: a.canonical_name, cc: a.country_code, fit: s.fit, intent: s.intent, tier: s.tier, old });
}

console.log(`Fit + Intent dry run, ${accounts.length} accounts, cut-off ${params.tierCutoff} (nothing saved)`);
console.log(`  Tier 1: ${counts[1]}   Tier 2: ${counts[2]}   Tier 3: ${counts[3]}`);
console.log(`  Tier 2 because of Fit only: ${byReason.fitOnly} · Intent only: ${byReason.intentOnly}`);
console.log(`  Today (SCUBA): Tier 1 ${profiles.filter((p) => (p.fit_override ?? p.tier) === 1).length} · Tier 2 ${profiles.filter((p) => (p.fit_override ?? p.tier) === 2).length} · Tier 3 ${profiles.filter((p) => (p.fit_override ?? p.tier) === 3).length} · not scored ${profiles.filter((p) => (p.fit_override ?? p.tier) === null).length}`);
console.log("  Moves (SCUBA → new):");
for (const [k, n] of [...move].sort((x, y) => y[1] - x[1])) console.log(`    ${k}: ${n}`);
const fitBands = [0, 20, 40, 60, 80].map((lo) => `${lo}–${lo + 19}: ${scored.filter((s) => s.fit >= lo && s.fit < lo + 20).length}`);
const intentBands = [0, 1, 20, 40, 60, 80].map((lo, i, arr) => `${lo}${i < arr.length - 1 ? `–${(arr[i + 1] ?? 100) - 1}` : "+"}: ${scored.filter((s) => s.intent >= lo && s.intent < (arr[i + 1] ?? 101)).length}`);
console.log(`  Fit spread: ${fitBands.join(" · ")}`);
console.log(`  Intent spread: ${intentBands.join(" · ")}`);
const alt = (name: string, t2: (fit: number, intent: number) => boolean, t1: (fit: number, intent: number) => boolean) => {
  const one = scored.filter((x) => t1(x.fit, x.intent)).length;
  const two = scored.filter((x) => !t1(x.fit, x.intent) && t2(x.fit, x.intent)).length;
  console.log(`  Option ${name}: Tier 1 ${one} · Tier 2 ${two} · Tier 3 ${scored.length - one - two}`);
};
const c = params.tierCutoff;
alt("A (Tier 2 = either ≥ cut-off)", (f, i) => f >= c || i >= c, (f, i) => f >= c && i >= c);
alt("B (Tier 2 = Intent ≥ cut-off, or Fit ≥ cut-off with any Intent)", (f, i) => i >= c || (f >= c && i > 0), (f, i) => f >= c && i >= c);
alt("C (Tier 2 = Intent ≥ 30)", (_f, i) => i >= 30, (f, i) => f >= c && i >= c);
console.log(`  Top ${top} by Intent:`);
for (const s of [...scored].sort((a, b) => b.intent - a.intent || b.fit - a.fit).slice(0, top)) {
  console.log(`    T${s.tier} (was ${s.old ?? "—"}) fit ${s.fit} intent ${s.intent} · ${s.cc ?? "??"} ${s.name}`);
}
