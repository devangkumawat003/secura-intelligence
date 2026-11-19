/**
 * Dry run of the contact-status rule (S-local-96): what the Auto-accept contact lane would set, and which accounts would
 * then become MQLs. Reads only (service role); writes nothing to the database.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/auto-contact-status-dry.mts [--country BE] [--out file.json] [--no-events]
 *
 * Speakers step first (S-local-97): kept event talks that would become facts (all of them, no per-run cap), then the
 * contact-status rule over the stored facts plus those (as if written).
 *
 * MQL forecast (the lead_gate / v_lead_standing logic in dry form): the account's standing misses only "approachable
 * champion" (a live Verified DJI dock and Tier 1–2 already hold), no open lead, not with sales in FlytForce, the agency
 * not suppressed, the person has no opted-out email, and the job is checked within 12 months after the planned check.
 */
import { writeFileSync } from "node:fs";
import { planContactStatuses, planEventFacts, simulatedFactsOf } from "@/modules/extraction/server";
import { createAdminClient } from "@/shared/supabase/admin";
import { selectIn } from "@/shared/paging";
import { WITH_SALES_COLUMNS, withSalesAccountIds } from "@/shared/with-sales";

function flag(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}

const admin = createAdminClient();
const now = new Date();
const events = flag("no-events") ? null : await planEventFacts(admin, { now, country: flag("country") });
const simulated = events ? simulatedFactsOf(events.items) : [];
const plan = await planContactStatuses(admin, { now, country: flag("country"), simulated });
const accountIds = [...new Set(plan.items.map((i) => i.accountId))];
const personIds = [...new Set(plan.items.map((i) => i.personId))];

const [standing, crm, suppressed, emails] = await Promise.all([
  selectIn(accountIds, (chunk, from, to) => admin.from("v_lead_standing").select("account_id, missing, lead_id, lead_status, tier").in("account_id", chunk).order("account_id").range(from, to), { what: "lead standing" }),
  selectIn(accountIds, (chunk, from, to) => admin.from("crm_link").select(`id, ${WITH_SALES_COLUMNS}`).eq("crm_system", "flytforce").is("gone_at", null).in("account_id", chunk).order("id").range(from, to), { what: "FlytForce links" }),
  selectIn(accountIds, (chunk, from, to) => admin.from("v_suppression_effective").select("suppression_id, account_id").in("account_id", chunk).order("suppression_id").range(from, to), { what: "suppression" }),
  selectIn(personIds, (chunk, from, to) => admin.from("person_email").select("id, person_id, email").in("person_id", chunk).order("id").range(from, to), { what: "emails" }),
]);
const optedOut = new Set<string>();
const emailList = [...new Set(emails.map((e) => e.email.toLowerCase()))];
const sup = await selectIn(emailList, (chunk, from, to) => admin.from("v_suppression_effective").select("suppression_id, email").in("email", chunk).order("suppression_id").range(from, to), { what: "opted-out emails" });
const supEmails = new Set(sup.map((s) => (s.email ?? "").toLowerCase()));
for (const e of emails) if (supEmails.has(e.email.toLowerCase())) optedOut.add(e.person_id);
const standingBy = new Map(standing.map((s) => [s.account_id, s]));
const withSales = withSalesAccountIds(crm as never);
const suppressedAccounts = new Set(suppressed.map((s) => s.account_id));

const monthsAgo = (m: number) => {
  const d = new Date(now);
  d.setUTCMonth(d.getUTCMonth() - m);
  return d.toISOString();
};
const rows = plan.items.map((i) => {
  const st = standingBy.get(i.accountId);
  const missing = st?.missing ?? [];
  const verifiedAfter = i.jobCheck ? i.jobCheck.day : i.lastVerifiedAt;
  const jobOk = !!verifiedAfter && verifiedAfter >= monthsAgo(12).slice(0, 10);
  let mql: string;
  if (!st) mql = "no DJI dock (not on the lead board)";
  else if (st.lead_id && st.lead_status !== "disqualified") mql = "already a lead";
  else if (withSales.has(i.accountId)) mql = "with sales in FlytForce";
  else if (suppressedAccounts.has(i.accountId)) mql = "agency suppressed";
  else if (missing.length === 0) mql = "already a candidate";
  else if (missing.some((m) => m !== "approachable_champion")) mql = `still missing: ${missing.filter((m) => m !== "approachable_champion").join(", ")}`;
  else if (optedOut.has(i.personId)) mql = "contact opted out";
  else if (!jobOk) mql = "job not checked within 12 months";
  else mql = "would become MQL";
  return { ...i, missing, mql };
});

const count = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).length;
const fromEvents = (r: (typeof rows)[number]) => r.suggestion.basisClaimId.startsWith("sim:");
const summary = {
  at: now.toISOString(),
  events: events
    ? {
        looked: events.looked,
        items: events.items.length,
        talkFacts: events.items.filter((i) => i.talk).length,
        talkFactsVerifiedByOverride: events.items.filter((i) => i.talk && i.pageTier !== "primary").length,
        titleFacts: events.items.filter((i) => i.title).length,
        accounts: new Set(events.items.map((i) => i.accountId)).size,
        atVerifiedDji: events.items.filter((i) => i.djiVerified).length,
        atOpenDji: events.items.filter((i) => !i.djiVerified && i.djiOpen).length,
        skipped: events.skipped,
      }
    : null,
  fromEventFacts: { champions: count((r) => fromEvents(r) && r.suggestion.status === "champion"), decisionMakers: count((r) => fromEvents(r) && r.suggestion.status === "decision_maker") },
  pairs: plan.pairs,
  champions: count((r) => r.suggestion.status === "champion"),
  decisionMakers: count((r) => r.suggestion.status === "decision_maker"),
  accounts: accountIds.length,
  withVerifiedDji: count((r) => r.djiVerified),
  withOpenDji: count((r) => !r.djiVerified && r.djiOpen),
  jobChecks: count((r) => !!r.jobCheck),
  jobNotCheckable: count((r) => r.jobNeedsCheck && !r.jobCheck),
  skipped: plan.skipped,
  wouldBeMql: [...new Set(rows.filter((r) => r.mql === "would become MQL").map((r) => r.accountName))],
  mqlOutcomes: Object.fromEntries([...rows.reduce((m, r) => m.set(r.mql, (m.get(r.mql) ?? 0) + 1), new Map<string, number>())]),
  matched: Object.fromEntries([...rows.reduce((m, r) => m.set(`${r.suggestion.status}: ${r.suggestion.matched.slice(0, 40)}`, (m.get(`${r.suggestion.status}: ${r.suggestion.matched.slice(0, 40)}`) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1])),
};
console.log(JSON.stringify(summary, null, 2));
for (const r of rows.filter((x) => x.djiVerified)) {
  console.log(`DJI  ${r.accountName} (${r.countryCode}) · ${r.personName} · ${r.suggestion.status} (${r.suggestion.why}: "${r.basisWords}", ${r.basisConfidence}) · job ${r.lastVerifiedAt?.slice(0, 10) ?? "never"} → ${r.jobCheck?.day ?? "-"} · ${r.mql}`);
}
const out = flag("out");
if (out && out !== "true") writeFileSync(out, JSON.stringify({ summary, rows, eventItems: events?.items ?? [] }, null, 2));
