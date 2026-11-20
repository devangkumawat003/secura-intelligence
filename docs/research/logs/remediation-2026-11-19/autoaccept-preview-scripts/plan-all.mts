/**
 * READ-ONLY: the Auto-accept job's fact planning (planAccountFacts, accounts/server/accept-core.ts) replayed over EVERY
 * account with open AI suggestions, not just the 25 one run reaches. Same functions, same order; nothing is written.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs <this file> <out.json> [--limit N]
 */
import fs from "node:fs";
import { loadEnv, serviceClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib";

const out = process.argv[2] ?? "plan-all.json";
const li = process.argv.indexOf("--limit");
const limit = li > 0 ? Number(process.argv[li + 1]) : Infinity;
const db = serviceClient(loadEnv());
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/server.ts");
const { loadOpenAnswers } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/server/review.ts");
const { loadAccountClaimsWith, toDisagreementFact } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/server/queries.ts");
const { conflictingGroupKeys, draftFromGroup, groupAnswers } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/accounts/rules/answers.ts");
const { factEligibility } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/rules/auto-accept.ts");

// 1. Accounts with open AI suggestions, in the job's order (oldest open suggestion first).
const order: string[] = [];
const seen = new Set<string>();
const minCreated = new Map<string, string>();
const country = new Map<string, string | null>();
for (let from = 0; ; from += 1000) {
  const { data, error } = await db
    .from("research_answer")
    .select("account_id, created_at, account!inner(country_code, merged_into_id)")
    .eq("status", "proposed")
    .eq("origin", "ai")
    .neq("field", "contact_status")
    .not("account_id", "is", null)
    .is("account.merged_into_id", null)
    .order("created_at")
    .order("id")
    .range(from, from + 999);
  if (error) throw new Error(error.message);
  for (const r of (data ?? []) as unknown as { account_id: string; created_at: string; account: { country_code: string | null } }[]) {
    if (!seen.has(r.account_id)) {
      seen.add(r.account_id);
      order.push(r.account_id);
      minCreated.set(r.account_id, r.created_at);
      country.set(r.account_id, r.account.country_code);
    }
  }
  if ((data ?? []).length < 1000) break;
}
console.error(`accounts with open AI suggestions: ${order.length}`);
const ids = order.slice(0, Number.isFinite(limit) ? limit : undefined);

const names = new Map<string, string>();
for (let i = 0; i < ids.length; i += 200) {
  const { data } = await db.from("account").select("id, canonical_name").in("id", ids.slice(i, i + 200));
  for (const a of data ?? []) names.set(a.id, a.canonical_name);
}

type Row = { id: string; field: string; value: unknown; words: string; verdict: string | null; verifierReason: string | null; sourceItemId: string; createdAt: string; personId: string | null; role: "fact" | "date" };
type G = {
  accountId: string; key: string; question: string; moneyKind: string | null; verdict: string | null; accept: boolean; why: string | null;
  personId: string | null; fields: Record<string, unknown>;
  page: { url: string; title: string | null; tier: string; seenDate: string | null; seenFromPublishDate: boolean; language?: string | null } | null;
  sourceItemId: string; rows: Row[]; minCreated: string;
};
const groupsOut: G[] = [];
const errors: { accountId: string; message: string }[] = [];

async function planOne(accountId: string) {
  const [answers, claims, profile] = await Promise.all([
    loadOpenAnswers(db as never, accountId),
    loadAccountClaimsWith(db as never, accountId),
    db.from("v_dfr_account_profile").select("anchor_claim_id").eq("account_id", accountId).maybeSingle(),
  ]);
  const groups = groupAnswers(answers);
  const conflicts = conflictingGroupKeys(groups, claims.map(toDisagreementFact), profile.data?.anchor_claim_id ?? null);
  for (const g of groups) {
    const decision = factEligibility({
      origin: g.origin,
      accountId,
      question: g.question,
      verdict: g.verdict,
      conflicting: conflicts.has(g.key),
      buildable: draftFromGroup(g).ok,
      hasPage: g.page !== null,
      personId: g.personId,
      dockWords: g.answers.map((a) => a.words).join(" \n "),
      dockModel: typeof g.fields.model === "string" ? g.fields.model : null,
    });
    const toRow = (a: (typeof g.answers)[number], role: "fact" | "date"): Row => ({
      id: a.id, field: a.field, value: a.value, words: a.words, verdict: a.verdict, verifierReason: a.verifierReason ?? null, sourceItemId: a.sourceItemId, createdAt: a.createdAt, personId: a.personId, role,
    });
    const rows = [...g.answers.map((a) => toRow(a, "fact")), ...(g.date ? [toRow(g.date, "date")] : [])];
    groupsOut.push({
      accountId, key: g.key, question: g.question, moneyKind: g.moneyKind, verdict: g.verdict, accept: decision.ok, why: decision.ok ? null : decision.why,
      personId: g.personId, fields: g.fields, page: g.page, sourceItemId: g.sourceItemId, rows, minCreated: rows.map((r) => r.createdAt).sort()[0] ?? "",
    });
  }
}

let next = 0;
let done = 0;
async function worker() {
  for (;;) {
    const i = next++;
    if (i >= ids.length) return;
    const id = ids[i] as string;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await planOne(id);
        break;
      } catch (e) {
        if (attempt === 2) errors.push({ accountId: id, message: e instanceof Error ? e.message : String(e) });
        else await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
    done++;
    if (done % 100 === 0) console.error(`${done}/${ids.length}`);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

fs.writeFileSync(
  out,
  JSON.stringify({
    at: new Date().toISOString(),
    accountsTotal: order.length,
    order: ids.map((id, i) => ({ accountId: id, rank: i, name: names.get(id) ?? null, country: country.get(id) ?? null, minCreated: minCreated.get(id) })),
    groups: groupsOut,
    errors,
  }),
);
console.error(`groups ${groupsOut.length}, would accept ${groupsOut.filter((g) => g.accept).length}, errors ${errors.length} → ${out}`);
