import "server-only";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/shared/db/types";
import { publicEnv } from "@/shared/env";
import { serverEnv } from "@/shared/server-env";
import { beginJob, type BegunJob } from "@/shared/jobs";
import { createAdminClient } from "@/shared/supabase/admin";
import { WITH_SALES_COLUMNS, withSalesAccountIds } from "@/shared/with-sales";
import { selectAll, selectIn } from "@/shared/paging";
import { AUTO_ACCEPT_POLICY, autoAcceptsAccount, contactStatusEligibility, jobCheckFromPage, nameAutoLink, type AutoAcceptSkip } from "../rules/auto-accept";
import { rotationOrder, type Look, type QueueCandidate } from "../rules/auto-accept-queue";
import { jobNeedsCheck, ruleReason } from "../rules/contact-status-rule";
import { planContactStatuses, type SimulatedFact } from "./contact-status-plan";
import { planEventFacts, simulatedFactsOf, writeEventFact } from "./event-facts";

/**
 * The Auto-accept job (owner decision 23, S-local-51). It signs in as the Auto-accept user
 * (auto-accept@flytbase.com, role approver) and calls the SAME RPCs a person uses, through the same code
 * as the review screen (accounts › accept-core). Every write carries the run's batch for its account in
 * the `x-accept-batch` header; each account then shows "Added automatically" with Keep and Undo.
 *
 * Order per run: names (auto_accept_names) → facts and job checks (auto_accept_facts) → contact status
 * (auto_accept_contacts: AI contact-status suggestions, then the contact-status rule over accepted facts, S-local-96:
 * Champion / Decision maker with origin `rule` and the fact it rests on, MQL accounts first, then a job check from
 * the newest dated proof) → MQL
 * (auto_qualify, qualify_lead with "Qualified automatically", which runs lead_gate). The master switch
 * `auto_accept` is checked by job_begin; a missing switch row counts as off.
 *
 * Never: creates an account or a person, re-decides a name a person decided, overrides a contact status a
 * person set, marks a brief Ready, or sends anything. `dry` reads only and lists what it would do.
 */
export const AUTO_ACCEPT_JOB = "auto_accept";
export const AUTO_ACCEPT_EMAIL = "auto-accept@flytbase.com";
export const AUTO_ACCEPT_SWITCHES = ["auto_accept_facts", "auto_accept_contacts", "auto_accept_events", "auto_accept_names", "auto_qualify"] as const;
type SubSwitch = (typeof AUTO_ACCEPT_SWITCHES)[number];

type Db = ReturnType<typeof createAdminClient>;

export type AutoAcceptJobOptions = {
  trigger: "job" | "manual";
  /** List what would be accepted; write nothing (no job_run, no batch). */
  dry?: boolean;
  /** With `dry` only: preview as if the master switch and the facts / names / qualify switches were on (contact statuses keep their stored switch). */
  preview?: boolean;
  /** With `dry` only: preview the speakers step and the contact lane as if `auto_accept_events` and `auto_accept_contacts` were on (S-local-96/97). */
  previewContacts?: boolean;
  /** Accounts with open AI suggestions handled per run (rotation: not looked at since their newest suggestion first, S-local-89). */
  maxAccounts?: number;
  /** Pending names looked at per run (same rotation). */
  maxNames?: number;
  country?: string | null;
};

export type AutoAcceptAccountReport = {
  accountId: string;
  accountName: string;
  facts: { key: string; question: string; summary: string; ok: boolean; message?: string }[];
  skipped: Partial<Record<AutoAcceptSkip, number>>;
  /** The finer reason under a skip ("stage_words: no_drone_named"), counted. */
  skippedDetail?: Record<string, number>;
  jobChecks: number;
  contacts: number;
  /** Facts from kept event talks (S-local-97): who, which kind, the words, done or not. */
  eventFacts?: { appearanceId: string; personName: string; kind: "talk" | "title"; summary: string; ok: boolean; claimId?: string; verifiedByRule?: boolean; message?: string }[];
  /** Contact statuses from the rule (S-local-96): who, which status, the words it read, the job check. */
  contactStatuses?: { personId: string; personName: string; status: string; why: string; matched: string; basisClaimId: string; jobCheck: string | null; ok: boolean; message?: string }[];
  mql: string | null;
};

export type AutoAcceptJobResult = {
  outcome: "succeeded" | "failed" | "disabled" | "already_running" | "skipped";
  message: string;
  dry: boolean;
  switches: Record<SubSwitch, boolean>;
  names: { mentionId: string; rawText: string; accountId: string | null; decision: string }[];
  accounts: AutoAcceptAccountReport[];
  totals: { batches: number; facts: number; names: number; jobChecks: number; contacts: number; mqls: number; failed: number; eventFacts?: number };
};

const noSession = { persistSession: false, autoRefreshToken: false };

function emptyResult(dry: boolean, outcome: AutoAcceptJobResult["outcome"], message: string, switches?: Record<SubSwitch, boolean>): AutoAcceptJobResult {
  return {
    outcome,
    message,
    dry,
    switches: switches ?? { auto_accept_facts: false, auto_accept_contacts: false, auto_accept_events: false, auto_accept_names: false, auto_qualify: false },
    names: [],
    accounts: [],
    totals: { batches: 0, facts: 0, names: 0, jobChecks: 0, contacts: 0, mqls: 0, failed: 0 },
  };
}

async function signInBot(): Promise<{ token: string; db: Db } | { error: string }> {
  const password = serverEnv.AUTO_ACCEPT_PASSWORD;
  if (!password) return { error: "AUTO_ACCEPT_PASSWORD is not set (run scripts/dev/create-auto-accept-user.ts)" };
  const db = createClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: noSession });
  const { data, error } = await db.auth.signInWithPassword({ email: AUTO_ACCEPT_EMAIL, password });
  if (error || !data.session) return { error: `sign-in as ${AUTO_ACCEPT_EMAIL} failed: ${error?.message ?? "no session"}` };
  return { token: data.session.access_token, db };
}

/** The bot's client writing for one batch (header read by current_accept_batch() in SQL). */
function batchClient(token: string, batchId: string): Db {
  return createClient<Database>(publicEnv.NEXT_PUBLIC_SUPABASE_URL, publicEnv.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: noSession,
    global: { headers: { Authorization: `Bearer ${token}`, "x-accept-batch": batchId } },
  });
}

async function loadSwitches(admin: Db): Promise<Record<SubSwitch, boolean>> {
  const { data, error } = await admin.from("job_switch").select("job, enabled").in("job", [...AUTO_ACCEPT_SWITCHES]);
  if (error) throw new Error(`switches: ${error.message}`);
  const on = new Map((data ?? []).map((r) => [r.job, r.enabled]));
  return Object.fromEntries(AUTO_ACCEPT_SWITCHES.map((s) => [s, on.get(s) === true])) as Record<SubSwitch, boolean>;
}

const mentionRow = z.object({ id: z.uuid(), raw_text: z.string(), context: z.record(z.string(), z.unknown()).nullable(), blocked_by_id: z.uuid().nullable() });
const matchRow = z.array(z.object({ account_id: z.uuid(), score: z.number() }));

const queueRow = z.object({
  oldest_open_at: z.string(),
  newest_open_at: z.string(),
  looked_at: z.string().nullable(),
  newest_seen_at: z.string().nullable(),
});
const toCandidate = (id: string, r: z.infer<typeof queueRow>): QueueCandidate => ({
  id,
  oldestOpenAt: r.oldest_open_at,
  newestOpenAt: r.newest_open_at,
  lookedAt: r.looked_at,
  newestSeenAt: r.newest_seen_at,
});

/**
 * Pending account names that carry parked suggestions, in rotation order (S-local-89, `rotationOrder`): names not looked
 * at since their newest parked suggestion first (oldest first), then the rest. Returns the names and the newest
 * suggestion each had, for the look the run records.
 */
async function pendingNames(admin: Db, limit: number, country: string | null) {
  const rows = await selectAll(
    (from, to) => {
      let q = admin.from("v_auto_accept_names").select("mention_id, country_code, oldest_open_at, newest_open_at, looked_at, newest_seen_at");
      if (country) q = q.eq("country_code", country);
      return q.order("mention_id").range(from, to);
    },
    { cap: 100_000, what: "pending names" },
  );
  const parsed = z.array(queueRow.extend({ mention_id: z.uuid() })).parse(rows);
  const newest = new Map(parsed.map((r) => [r.mention_id, r.newest_open_at]));
  const ids = rotationOrder(parsed.map((r) => toCandidate(r.mention_id, r)), limit);
  if (!ids.length) return { names: [], newest };
  const got = await selectIn(ids, (chunk, from, to) => admin.from("mention").select("id, raw_text, context, blocked_by_id").in("id", chunk).order("id").range(from, to), { what: "names" });
  const byId = new Map(z.array(mentionRow).parse(got).map((m) => [m.id, m]));
  return { names: ids.map((id) => byId.get(id)).filter((m): m is z.infer<typeof mentionRow> => !!m), newest };
}

/** A person (or an Undo) already decided this name: never re-decided by automation (precedence ladder 3–4). */
async function decidedByPerson(admin: Db, mentionId: string): Promise<boolean> {
  const { data, error } = await admin
    .from("audit_log")
    .select("new_value, reason")
    .eq("entity_table", "mention")
    .eq("entity_id", mentionId)
    .eq("field", "resolution");
  if (error) throw new Error(`name history: ${error.message}`);
  return (data ?? []).some((r) => ["linked", "created", "dismissed"].includes(String(r.new_value)) || (r.reason ?? "").startsWith("undone"));
}

/**
 * Accounts with open AI suggestions (not contact status), in rotation order (S-local-89, `rotationOrder`): `first`
 * (accounts a name was just linked to), then accounts not looked at since their newest suggestion (oldest first), then
 * the rest, the longest since looked at first. Before, the 25 with the oldest open suggestion every run: skipped
 * suggestions stay open, so from the third run on the job accepted nothing (preview, 19 Nov 2026).
 */
async function accountsWithOpenAi(admin: Db, limit: number, country: string | null, first: string[]) {
  const rows = await selectAll(
    (from, to) => {
      let q = admin.from("v_auto_accept_accounts").select("account_id, country_code, oldest_open_at, newest_open_at, looked_at, newest_seen_at");
      if (country) q = q.eq("country_code", country);
      return q.order("account_id").range(from, to);
    },
    { cap: 100_000, what: "accounts with open suggestions" },
  );
  const parsed = z.array(queueRow.extend({ account_id: z.uuid() })).parse(rows);
  const newest = new Map(parsed.map((r) => [r.account_id, r.newest_open_at]));
  return { ids: rotationOrder(parsed.map((r) => toCandidate(r.account_id, r)), limit, first), newest };
}

/** What the run looked at (S-local-89), so the next run moves on. Service role only; never in a dry run. */
async function recordLooks(admin: Db, kind: "account" | "mention", looks: Look[], runId: string | null) {
  for (let i = 0; i < looks.length; i += 200) {
    const { error } = await admin.rpc("record_auto_accept_looks", { p_kind: kind, p_looks: looks.slice(i, i + 200), p_job_run_id: runId ?? undefined });
    if (error) throw new Error(`record_auto_accept_looks: ${error.message}`);
  }
}

export async function runAutoAcceptJob(opts: AutoAcceptJobOptions): Promise<AutoAcceptJobResult> {
  const dry = opts.dry === true;
  const maxAccounts = Math.min(Math.max(opts.maxAccounts ?? 25, 1), 200);
  const maxNames = Math.min(Math.max(opts.maxNames ?? 50, 0), 500);
  const country = opts.country?.trim().toUpperCase() || null;
  const admin = createAdminClient();

  // Remediation plan Phase 6: beginJob (job_begin + heartbeat + closed when the worker stops, S-local-83).
  let job: Extract<BegunJob, { outcome: "started" }> | null = null;
  if (!dry) {
    const begun = await beginJob(admin, AUTO_ACCEPT_JOB, { staleMinutes: 60 });
    if (begun.outcome === "failed") return emptyResult(dry, "failed", begun.message);
    if (begun.outcome === "already_running") return emptyResult(dry, "already_running", "Auto-accept is already running.");
    if (begun.outcome !== "started") return emptyResult(dry, "disabled", "Auto-accept is switched off.");
    job = begun;
  } else {
    const master = await admin.from("job_switch").select("enabled").eq("job", AUTO_ACCEPT_JOB).maybeSingle();
    if (master.data && !master.data.enabled && !opts.preview) return emptyResult(dry, "disabled", "Auto-accept is switched off.");
  }
  const finish = async (status: "succeeded" | "failed", rowsIn: number, rowsOut: number, note?: string) => {
    if (!job) return;
    const fin = await job.finish(status, { rowsIn, rowsOut, note });
    if (fin.error) console.warn(`${AUTO_ACCEPT_JOB}: job_finish: ${fin.error}`);
  };

  let result = emptyResult(dry, "succeeded", "");
  try {
    const stored = await loadSwitches(admin);
    const previewed = dry && opts.preview ? { ...stored, auto_accept_facts: true, auto_accept_names: true, auto_qualify: true } : stored;
    const switches = dry && opts.previewContacts ? { ...previewed, auto_accept_contacts: true, auto_accept_events: true } : previewed;
    result = emptyResult(dry, "succeeded", "", switches);
    const bot = await signInBot();
    if ("error" in bot) {
      await finish("succeeded", 0, 0, `skipped: ${bot.error}`);
      return { ...result, outcome: "skipped", message: `Auto-accept did not run: ${bot.error}.` };
    }
    // The shared accept path lives in the accounts module (it imports this module's entry: loaded here, not at the top).
    const accounts = await import("@/modules/accounts/server");

    const batches = new Map<string, string>();
    const batchFor = async (accountId: string): Promise<Db> => {
      let id = batches.get(accountId);
      if (!id) {
        const { data, error } = await bot.db.rpc("begin_accept_batch", { p_account_id: accountId, p_run_ref: job?.runId ?? undefined });
        if (error || !data) throw new Error(`begin_accept_batch: ${error?.message ?? "no batch"}`);
        id = data;
        batches.set(accountId, id);
      }
      return batchClient(bot.token, id);
    };

    // 1. Names -----------------------------------------------------------------------------------------
    const linkedTo: string[] = [];
    const nameLooks: Look[] = [];
    // Owner policy (19 Nov 2026, AUTO_ACCEPT_POLICY): names feed MQLs, so only a person links them for now.
    if (switches.auto_accept_names && maxNames > 0 && !AUTO_ACCEPT_POLICY.namesPersonOnly) {
      const pending = await pendingNames(admin, maxNames, country);
      for (const m of pending.names) {
        nameLooks.push({ id: m.id, newestSeenAt: pending.newest.get(m.id) ?? null, outcome: "nothing" });
        const mCountry = typeof m.context?.country === "string" ? m.context.country : null;
        const blockRes = m.blocked_by_id
          ? null
          : await bot.db.rpc("find_mention_block", { p_entity_kind: "account", p_raw_text: m.raw_text, p_target: null as unknown as string /* any account: the name itself */, p_country: mCountry ?? undefined });
        const blocked = m.blocked_by_id !== null || (blockRes?.data ?? []).length > 0 || !!blockRes?.error;
        const matches = mCountry ? await bot.db.rpc("top_account_matches", { p_name: m.raw_text, p_country_code: mCountry.toUpperCase(), p_limit: 12 }) : { data: [], error: null };
        if (matches.error) throw new Error(`top_account_matches: ${matches.error.message}`);
        const cands = matchRow.parse(matches.data ?? []);
        const strongIds = [...new Set(cands.filter((c) => c.score >= 0.6).map((c) => c.account_id))];
        const countries = new Map<string, string | null>();
        if (strongIds.length) {
          const { data } = await admin.from("account").select("id, country_code").in("id", strongIds);
          for (const a of data ?? []) countries.set(a.id, a.country_code);
        }
        const decision = nameAutoLink({
          rawText: m.raw_text,
          mentionCountry: mCountry,
          blocked,
          decidedByPerson: await decidedByPerson(admin, m.id),
          candidates: cands.map((c) => ({ accountId: c.account_id, score: c.score, country: countries.get(c.account_id) ?? null })),
        });
        if (!decision.link) {
          result.names.push({ mentionId: m.id, rawText: m.raw_text, accountId: null, decision: decision.why });
          continue;
        }
        result.names.push({ mentionId: m.id, rawText: m.raw_text, accountId: decision.accountId, decision: dry ? "would link" : "linked" });
        if (dry) {
          linkedTo.push(decision.accountId);
          continue;
        }
        const b = await batchFor(decision.accountId);
        const { error } = await b.rpc("link_mention", { p_mention_id: m.id, p_target_id: decision.accountId, p_add_alias: false });
        const look = nameLooks[nameLooks.length - 1];
        if (error) {
          result.totals.failed += 1;
          if (look) look.outcome = "failed";
          result.names[result.names.length - 1] = { mentionId: m.id, rawText: m.raw_text, accountId: decision.accountId, decision: `failed: ${error.message}` };
          continue;
        }
        if (look) look.outcome = "acted";
        result.totals.names += 1;
        linkedTo.push(decision.accountId);
      }
      if (!dry) await recordLooks(admin, "mention", nameLooks, job?.runId ?? null);
    }

    // 2. Facts and job checks ------------------------------------------------------------------------------
    const touched = new Set<string>(batches.keys());
    if (switches.auto_accept_facts) {
      const queue = await accountsWithOpenAi(admin, maxAccounts, country, dry ? [] : linkedTo);
      const ids = queue.ids;
      const accountLooks: Look[] = [];
      const names = new Map<string, string>();
      // Agencies only (remediation, 19 Nov 2026): a vendor, integrator or other company account is never a lead, and
      // its suggestions are about the company's products or someone else's dock (DJI, TPI, GeoAerospace, Citymesh were
      // given dock and stage facts). They stay in the Review queue for a person. S-local-102: a private security
      // company that runs its own docks (`autoAcceptsAccount`) is accepted like an agency.
      const notAgency = new Set<string>();
      if (ids.length) {
        const { data } = await admin.from("account").select("id, canonical_name, kind").in("id", ids);
        const profiles = await selectIn(ids, (chunk, from, to) => admin.from("account_dfr_profile").select("account_id, agency_type").in("account_id", chunk).order("account_id").range(from, to), { what: "profiles" });
        const typeOf = new Map(profiles.map((p) => [p.account_id, p.agency_type]));
        for (const a of data ?? []) {
          names.set(a.id, a.canonical_name);
          if (!autoAcceptsAccount(a.kind, typeOf.get(a.id))) notAgency.add(a.id);
        }
      }
      for (const accountId of ids) {
        if (notAgency.has(accountId)) {
          result.accounts.push({ accountId, accountName: names.get(accountId) ?? accountId, facts: [], skipped: { not_an_agency: 1 }, jobChecks: 0, contacts: 0, mql: null });
          accountLooks.push({ id: accountId, newestSeenAt: queue.newest.get(accountId) ?? null, outcome: "nothing" });
          continue;
        }
        const plan = await accounts.planAccountFacts(bot.db, accountId);
        const report: AutoAcceptAccountReport = { accountId, accountName: names.get(accountId) ?? accountId, facts: [], skipped: {}, jobChecks: 0, contacts: 0, mql: null };
        for (const s of plan.skipped) {
          report.skipped[s.why] = (report.skipped[s.why] ?? 0) + 1;
          if (s.detail) {
            const k = `${s.why}: ${s.detail}`;
            report.skippedDetail = { ...report.skippedDetail, [k]: (report.skippedDetail?.[k] ?? 0) + 1 };
          }
        }
        for (const { group, key } of plan.accept) {
          const summary = Object.entries(group.fields).map(([f, v]) => `${f}=${v}`).join(", ");
          if (dry) {
            report.facts.push({ key, question: group.question, summary, ok: true });
            continue;
          }
          const b = await batchFor(accountId);
          touched.add(accountId);
          const r = await accounts.acceptGroupWith(b, accountId, group, {});
          if (!r.ok) {
            result.totals.failed += 1;
            report.facts.push({ key, question: group.question, summary, ok: false, message: r.message });
            continue;
          }
          result.totals.facts += 1;
          report.facts.push({ key, question: group.question, summary, ok: true, ...(r.warning ? { message: r.warning } : {}) });
          // A person fact from a dated page within 12 months verifies the person's current job here.
          const publishDate = group.page?.seenFromPublishDate ? group.page.seenDate : null;
          if (group.question === "people" && group.personId && jobCheckFromPage(publishDate, new Date())) {
            const { data: job } = await admin
              .from("employment")
              .select("id, last_verified_at")
              .eq("person_id", group.personId)
              .eq("account_id", accountId)
              .is("end_date", null)
              .limit(1)
              .maybeSingle();
            if (job && (!job.last_verified_at || job.last_verified_at.slice(0, 10) < (publishDate ?? ""))) {
              const v = await b.rpc("verify_employment", { p_employment_id: job.id, p_claim_id: r.claimId });
              if (v.error) result.totals.failed += 1;
              else {
                report.jobChecks += 1;
                result.totals.jobChecks += 1;
              }
            }
          }
        }
        result.accounts.push(report);
        const failed = report.facts.some((f) => !f.ok);
        accountLooks.push({ id: accountId, newestSeenAt: queue.newest.get(accountId) ?? null, outcome: failed ? "failed" : report.facts.length ? "acted" : "nothing" });
      }
      if (!dry) await recordLooks(admin, "account", accountLooks, job?.runId ?? null);
    }

    // 2b. Speakers (S-local-97): kept event talks become facts, MQL accounts first; at most maxAccounts accounts.
    let simulated: SimulatedFact[] = [];
    if (switches.auto_accept_events) {
      const eventPlan = await planEventFacts(admin, { now: new Date(), country });
      const taken = new Set<string>();
      const chosen = eventPlan.items.filter((i) => {
        if (!taken.has(i.accountId) && taken.size >= maxAccounts) return false;
        taken.add(i.accountId);
        return true;
      });
      if (dry) simulated = simulatedFactsOf(chosen);
      for (const item of chosen) {
        let report = result.accounts.find((r) => r.accountId === item.accountId);
        if (!report) {
          report = { accountId: item.accountId, accountName: item.accountName, facts: [], skipped: {}, jobChecks: 0, contacts: 0, mql: null };
          result.accounts.push(report);
        }
        const lines = (kinds: { kind: "talk" | "title"; ok: boolean; claimId?: string; verifiedByRule?: boolean; message?: string }[]) =>
          kinds.map((k) => ({ appearanceId: item.appearanceId, personName: item.personName, summary: k.kind === "talk" ? (item.talk?.summary ?? "") : (item.title?.roleTitle ?? ""), ...k }));
        if (dry) {
          report.eventFacts = [...(report.eventFacts ?? []), ...lines([...(item.talk ? [{ kind: "talk" as const, ok: true }] : []), ...(item.title ? [{ kind: "title" as const, ok: true }] : [])])];
          continue;
        }
        const b = await batchFor(item.accountId);
        touched.add(item.accountId);
        const written = await writeEventFact(b, item);
        for (const w of written) {
          if (w.ok) result.totals.eventFacts = (result.totals.eventFacts ?? 0) + 1;
          else if (w.message !== "decided before (rejected or undone)") result.totals.failed += 1;
        }
        report.eventFacts = [...(report.eventFacts ?? []), ...lines(written)];
      }
    }

    // 3. Contact status ------------------------------------------------------------------------------------
    if (switches.auto_accept_contacts) {
      const { data, error } = await admin
        .from("research_answer")
        .select("id, account_id, person_id, origin, verifier_verdict, value")
        .eq("status", "proposed")
        .eq("field", "contact_status")
        .not("account_id", "is", null)
        .not("person_id", "is", null)
        .order("created_at")
        .limit(maxAccounts * 4);
      if (error) throw new Error(`contact status suggestions: ${error.message}`);
      for (const a of data ?? []) {
        const status = typeof a.value === "string" ? a.value : null;
        const ok = contactStatusEligibility({ origin: a.origin as "ai", accountId: a.account_id, personId: a.person_id, verdict: a.verifier_verdict as null, status });
        if (!ok.ok || !a.account_id || !a.person_id || !status) continue;
        const { data: ch } = await admin.from("champion").select("id, contact_status_origin").eq("person_id", a.person_id).eq("agency_account_id", a.account_id).eq("program", "dfr").maybeSingle();
        if (ch?.contact_status_origin === "manual") continue; // a person set it: their value stands
        let report = result.accounts.find((r) => r.accountId === a.account_id);
        if (!report) {
          report = { accountId: a.account_id, accountName: a.account_id, facts: [], skipped: {}, jobChecks: 0, contacts: 0, mql: null };
          result.accounts.push(report);
        }
        if (dry) {
          report.contacts += 1;
          continue;
        }
        const b = await batchFor(a.account_id);
        touched.add(a.account_id);
        const res = ch
          ? await b.rpc("set_contact_status", { p_champion_id: ch.id, p_status: status, p_reason: "Accepted automatically", p_research_answer_id: a.id })
          : await b.rpc("add_contact", { p_person_id: a.person_id, p_account_id: a.account_id, p_status: status, p_reason: "Accepted automatically", p_research_answer_id: a.id });
        if (res.error) result.totals.failed += 1;
        else {
          report.contacts += 1;
          result.totals.contacts += 1;
        }
      }

      // 3b. The contact-status rule over accepted facts (S-local-96). Accounts this run touched first, then MQL
      // accounts (Verified DJI dock, open DJI dock suggestions), then the rest in rotation; at most maxAccounts accounts.
      const now = new Date();
      const plan = await planContactStatuses(admin, { now, country, first: [...touched], simulated });
      const taken = new Set<string>();
      for (const item of plan.items) {
        if (!taken.has(item.accountId) && taken.size >= maxAccounts) continue;
        taken.add(item.accountId);
        let report = result.accounts.find((r) => r.accountId === item.accountId);
        if (!report) {
          report = { accountId: item.accountId, accountName: item.accountName, facts: [], skipped: {}, jobChecks: 0, contacts: 0, mql: null };
          result.accounts.push(report);
        }
        const s = item.suggestion;
        const line = { personId: item.personId, personName: item.personName, status: s.status, why: s.why, matched: s.matched, basisClaimId: s.basisClaimId, jobCheck: item.jobCheck?.day ?? null, ok: true };
        if (dry) {
          report.contacts += 1;
          if (item.jobCheck) report.jobChecks += 1;
          report.contactStatuses = [...(report.contactStatuses ?? []), line];
          continue;
        }
        const b = await batchFor(item.accountId);
        touched.add(item.accountId);
        const reason = ruleReason(s);
        const res = item.championId
          ? await b.rpc("set_contact_status", { p_champion_id: item.championId, p_status: s.status, p_reason: reason, p_basis_claim_id: s.basisClaimId })
          : await b.rpc("add_contact", { p_person_id: item.personId, p_account_id: item.accountId, p_status: s.status, p_reason: reason, p_basis_claim_id: s.basisClaimId });
        if (res.error) {
          result.totals.failed += 1;
          report.contactStatuses = [...(report.contactStatuses ?? []), { ...line, ok: false, message: res.error.hint ?? res.error.message }];
          continue;
        }
        report.contacts += 1;
        result.totals.contacts += 1;
        // The job check (S-local-61): the status trigger may already have checked it from the Verified proof.
        let checked: string | null = null;
        if (item.jobCheck) {
          const { data: job, error: jobError } = await admin.from("employment").select("last_verified_at").eq("id", item.employmentId).maybeSingle();
          if (jobError) throw new Error(`job check: ${jobError.message}`);
          if (jobNeedsCheck(job?.last_verified_at ?? null, now)) {
            const v = await b.rpc("verify_employment", { p_employment_id: item.employmentId, p_claim_id: item.jobCheck.claimId, p_reason: "job check from the contact's newest dated proof" });
            if (v.error) result.totals.failed += 1;
            else {
              checked = item.jobCheck.day;
              report.jobChecks += 1;
              result.totals.jobChecks += 1;
            }
          }
        }
        report.contactStatuses = [...(report.contactStatuses ?? []), { ...line, jobCheck: checked }];
      }
    }

    // 4. Scores, then the MQL ------------------------------------------------------------------------------
    if (!dry) {
      for (const accountId of touched) {
        const b = await batchFor(accountId);
        await accounts.refreshScoreWith(b, accountId);
        if (!switches.auto_qualify) continue;
        const report = result.accounts.find((r) => r.accountId === accountId);
        const open = await admin.from("lead").select("id").eq("account_id", accountId).neq("status", "disqualified").limit(1);
        if ((open.data ?? []).length) continue;
        // With sales (owner, 18 Nov 2026): an open FlytForce deal or a live FlytForce customer never becomes an MQL.
        const crm = await admin.from("crm_link").select(WITH_SALES_COLUMNS).eq("account_id", accountId).eq("crm_system", "flytforce").is("gone_at", null);
        if (crm.error) throw new Error(`FlytForce records: ${crm.error.message}`);
        if (withSalesAccountIds(crm.data ?? []).size) {
          if (report) report.mql = "with sales in FlytForce";
          continue;
        }
        const docks = await admin
          .from("claim")
          .select("id, value, confidence, confidence_override")
          .eq("subject_account_id", accountId)
          .eq("claim_type", "dock_deployment")
          .neq("status", "archived");
        const dji = (docks.data ?? []).filter((c) => (c.confidence_override ?? c.confidence) === "verified" && String((c.value as { vendor?: unknown } | null)?.vendor ?? "").trim().toLowerCase().startsWith("dji"));
        const contacts = await admin.from("champion").select("id").eq("agency_account_id", accountId).in("contact_status", ["champion", "decision_maker"]);
        let why: string | null = null;
        outer: for (const d of dji) {
          for (const c of contacts.data ?? []) {
            const q = await b.rpc("qualify_lead", { p_account_id: accountId, p_champion_id: c.id, p_dock_claim_id: d.id, p_note: "Qualified automatically" });
            if (!q.error) {
              why = "qualified";
              result.totals.mqls += 1;
              break outer;
            }
            why = q.error.hint ?? q.error.message;
          }
        }
        if (report) report.mql = why ?? (dji.length ? "no approachable contact" : "no Verified DJI dock");
      }
      for (const id of batches.values()) await bot.db.rpc("finish_accept_batch", { p_batch_id: id });
    }
    result.totals.batches = batches.size;

    const t = result.totals;
    const wouldOrDid = dry ? "Would accept" : "Accepted";
    const plannedFacts = result.accounts.reduce((n, a) => n + a.facts.filter((f) => f.ok).length, 0);
    const plannedNames = result.names.filter((n) => n.accountId).length;
    const namesNote = AUTO_ACCEPT_POLICY.namesPersonOnly ? " Names and dock facts wait for a person (owner policy)." : "";
    result.message = dry
      ? `${wouldOrDid} ${plannedFacts} facts on ${result.accounts.filter((a) => a.facts.length).length} accounts, link ${plannedNames} of ${result.names.length} names, ${result.accounts.reduce((n, a) => n + a.contacts, 0)} contact statuses.${namesNote}`
      : `${wouldOrDid} ${t.facts} facts, ${t.names} names, ${t.jobChecks} role checks, ${t.contacts} contact statuses, ${t.mqls} MQLs in ${t.batches} batches${t.failed ? `; ${t.failed} failed` : ""}.${namesNote}`;
    await finish("succeeded", result.accounts.length + result.names.length, t.facts + t.names + t.jobChecks + t.contacts + t.mqls, result.message);
    return result;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finish("failed", 0, 0, message);
    return { ...result, outcome: "failed", message };
  }
}
