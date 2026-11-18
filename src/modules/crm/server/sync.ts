import "server-only";
import { selectAll } from "@/shared/paging";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { createAdminClient } from "@/shared/supabase/admin";
import type { CrmCompany, CrmContact } from "../rules/argus-map";
import { suppressionReasonFor, suppressPolicySchema, type SuppressPolicy } from "../rules/suppression-policy";
import { CRM_KINDS, CRM_STATUSES, jobFor, suppressionSourceFor, type CrmSystem } from "../rules/vocab";
import { withRetry } from "./mcp-client";
import { crmSystemConfig, listCrmSystems } from "./systems";
import { refreshAllWarmPaths, type Db } from "./warm-paths";

/**
 * The CRM sync job (P6c, S-local-15): read-only, one job per CRM
 * (`crm_sync_<system>`), nightly (POST /api/jobs/crm-sync) or "Sync now".
 * Job rules: kill switch (job_switch), one run at a time (job_begin), a
 * job_run row, 3 retries with backoff on the fetch, no transaction held
 * while the CRM is read.
 *
 * Steps:
 *  1. Fetch companies (customers, partners, prospects, inbound leads) and contacts.
 *  2. Upsert crm_link rows; a contact whose work email matches a person is
 *     linked by the RPC. Nobody is created.
 *  3. match_crm_links: exact domain / name links silently; a similar name
 *     becomes a candidate a person confirms on the account page. Nothing
 *     goes to To do.
 *  4. Rows the CRM no longer lists are marked gone (only after a full fetch).
 *  5. Suppression rows per the CRM's policy (9.9): customer / open deal / in
 *     another CRM.
 *  6. Warm paths are recomputed for every agency.
 */
export type CrmSyncResult =
  | { system: CrmSystem; outcome: "off"; message: string }
  | { system: CrmSystem; outcome: "disabled" | "already_running"; message: string }
  | { system: CrmSystem; outcome: "succeeded"; message: string; counts: CrmSyncCounts }
  | { system: CrmSystem; outcome: "failed"; message: string };

export type CrmSyncCounts = {
  companies: number;
  contacts: number;
  links: number;
  linked: number;
  candidates: number;
  gone: number;
  suppressed: number;
  warmPaths: number;
};

const CHUNK = 200;

function companyRows(system: CrmSystem, companies: CrmCompany[]): Json[] {
  return companies.map((c) => ({
    crm_system: system,
    kind: c.kind,
    crm_id: c.crmId,
    crm_name: c.name,
    crm_status: c.status,
    account_manager: c.accountManager,
    company_crm_id: null,
    pod: c.pod,
    industry: c.industry,
    details: { domain: c.domain, country: c.country, region: c.region },
  }));
}

function contactRows(system: CrmSystem, contacts: CrmContact[], statusOfCompany: Map<string, CrmCompany["status"]>): Json[] {
  return contacts.map((c) => ({
    crm_system: system,
    kind: "contact",
    crm_id: c.crmId,
    crm_name: c.fullName,
    crm_status: (c.companyCrmId && statusOfCompany.get(c.companyCrmId)) || "other",
    account_manager: null,
    company_crm_id: c.companyCrmId,
    pod: null,
    industry: null,
    details: { email: c.email, title: c.title },
  }));
}

async function upsertLinks(db: Db, rows: Json[]): Promise<number> {
  let n = 0;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const { data, error } = await db.rpc("upsert_crm_links", { p_rows: rows.slice(i, i + CHUNK) });
    if (error) throw new Error(`upsert_crm_links: ${error.message}`);
    n += data ?? 0;
  }
  return n;
}

const linkedRow = z.object({ account_id: z.uuid(), kind: z.enum(CRM_KINDS), crm_status: z.enum(CRM_STATUSES) });

/** Step 5: which linked accounts this CRM's policy keeps away from leads. */
async function suppressionRows(db: Db, system: CrmSystem, policy: SuppressPolicy): Promise<Json[]> {
  const data = await selectAll(
    (from, to) => db.from("crm_link").select("account_id, kind, crm_status").eq("crm_system", system).neq("kind", "contact").not("account_id", "is", null).is("gone_at", null).order("id").range(from, to),
    { what: "linked accounts", cap: 100_000 },
  );
  const best = new Map<string, "customer" | "open_deal" | "other_crm">();
  const rank = { customer: 0, open_deal: 1, other_crm: 2 } as const;
  for (const r of z.array(linkedRow).parse(data ?? [])) {
    const reason = suppressionReasonFor({ kind: r.kind, status: r.crm_status }, policy);
    if (!reason) continue;
    const cur = best.get(r.account_id);
    if (!cur || rank[reason] < rank[cur]) best.set(r.account_id, reason);
  }
  return [...best].map(([account_id, reason]) => ({ account_id, reason }));
}

const suppressionResult = z.object({ added: z.number(), refreshed: z.number(), expired: z.number() });
const matchResult = z.object({ linked: z.number(), candidates: z.number(), checked: z.number(), more: z.boolean().default(false) });

/** Most batches one sync runs (300 rows each, S-local-61): 60 × 300 = 18,000 rows. */
const MAX_MATCH_BATCHES = 60;

/**
 * match_crm_links in batches (S-local-61): each call checks at most 300 rows so it stays
 * under the 8 s statement timeout; it is called again while rows are left.
 */
async function matchAll(db: Db, system: CrmSystem): Promise<{ linked: number; candidates: number }> {
  let linked = 0;
  let candidates = 0;
  for (let i = 0; i < MAX_MATCH_BATCHES; i++) {
    const res = await db.rpc("match_crm_links", { p_crm_system: system });
    if (res.error) throw new Error(`match_crm_links: ${res.error.message}`);
    const m = matchResult.parse(res.data);
    linked += m.linked;
    candidates += m.candidates;
    if (!m.more) return { linked, candidates };
  }
  throw new Error(`match_crm_links: still rows left after ${MAX_MATCH_BATCHES} batches`);
}

async function loadPolicy(db: Db, system: CrmSystem): Promise<SuppressPolicy> {
  const { data, error } = await db.from("crm_system").select("suppress_policy").eq("system", system).maybeSingle();
  if (error) throw new Error(`load CRM policy: ${error.message}`);
  const parsed = suppressPolicySchema.safeParse(data?.suppress_policy);
  return parsed.success ? parsed.data : "won_and_open";
}

export async function runCrmSync(opts: { system: CrmSystem; trigger: "job" | "ui" }): Promise<CrmSyncResult> {
  const { system } = opts;
  const cfg = crmSystemConfig(system);
  if (!cfg.source) return { system, outcome: "off", message: `${cfg.label}: the sync is off (no key and URL, or fixture file, on the server).` };
  const source = cfg.source;

  const db = createAdminClient();
  const begin = await db.rpc("job_begin", { p_job: jobFor(system) });
  if (begin.error) return { system, outcome: "failed", message: `Could not start the ${cfg.label} sync: ${begin.error.message}` };
  const claim = begin.data?.[0];
  if (!claim || claim.outcome === "already_running") return { system, outcome: "already_running", message: `A ${cfg.label} sync is already running.` };
  if (claim.outcome === "disabled" || !claim.run_id) return { system, outcome: "disabled", message: `The ${cfg.label} sync is switched off in Settings.` };
  const runId = claim.run_id;
  const startedAt = new Date();

  try {
    const policy = await loadPolicy(db, system);
    const [companies, contacts] = await Promise.all([withRetry(() => source.listCompanies()), withRetry(() => source.listContacts())]);
    const statusOfCompany = new Map(companies.map((c) => [c.crmId, c.status]));

    const links = await upsertLinks(db, [...companyRows(system, companies), ...contactRows(system, contacts, statusOfCompany)]);

    const m = await matchAll(db, system);

    const gone = await db.rpc("mark_crm_links_gone", { p_crm_system: system, p_started: startedAt.toISOString() });
    if (gone.error) throw new Error(`mark_crm_links_gone: ${gone.error.message}`);

    const supp = await db.rpc("sync_crm_suppression", { p_source: suppressionSourceFor(system), p_rows: await suppressionRows(db, system, policy) });
    if (supp.error) throw new Error(`sync_crm_suppression: ${supp.error.message}`);
    const s = suppressionResult.parse(supp.data);

    const warm = await refreshAllWarmPaths(db);

    const counts: CrmSyncCounts = {
      companies: companies.length,
      contacts: contacts.length,
      links,
      linked: m.linked,
      candidates: m.candidates,
      gone: gone.data ?? 0,
      suppressed: s.added + s.refreshed,
      warmPaths: warm.suggested,
    };
    const finish = await db.rpc("job_finish", {
      p_run_id: runId,
      p_status: "succeeded",
      p_rows_in: companies.length + contacts.length,
      p_rows_out: links,
    });
    if (finish.error) console.error(`crm sync ${system}: job_finish failed`, finish.error);
    return {
      system,
      outcome: "succeeded",
      message: `${cfg.label}: synced ${companies.length} companies and ${contacts.length} contacts from ${source.name}.`,
      counts,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`crm sync ${system} (${opts.trigger}) failed`, err);
    const finish = await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: message });
    if (finish.error) console.error(`crm sync ${system}: job_finish failed`, finish.error);
    return { system, outcome: "failed", message: `${cfg.label}: the sync failed: ${message}` };
  }
}

/** Every configured CRM, one after the other (the nightly route). */
export async function runAllCrmSyncs(trigger: "job" | "ui"): Promise<CrmSyncResult[]> {
  const out: CrmSyncResult[] = [];
  for (const cfg of listCrmSystems()) {
    if (cfg.mode === "off") {
      out.push({ system: cfg.system, outcome: "off", message: `${cfg.label}: off.` });
      continue;
    }
    out.push(await runCrmSync({ system: cfg.system, trigger }));
  }
  return out;
}
