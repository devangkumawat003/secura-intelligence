import "server-only";
import { selectAll } from "@/shared/paging";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { suppressPolicySchema } from "../rules/suppression-policy";
import {
  CRM_KINDS,
  CRM_STATUSES,
  CRM_SYSTEMS,
  CRM_SYSTEM_WORDS,
  LINK_TYPES,
  PATH_STRENGTHS,
  STRENGTH_RANK,
  WARM_PATH_STATUSES,
  jobFor,
  type CrmSystem,
} from "../rules/vocab";
import { listCrmSystems } from "./systems";
import type { CrmCandidateView, CrmLinkView, CrmSyncStatus, WarmPathView, WaysInView } from "./types";

// Read-only queries of the crm module (P6c). Every function checks the
// session first and Zod-parses what the database returns.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const formatDate = (iso: string | null | undefined): string | null =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;
const formatDateTime = (iso: string | null | undefined): string | null =>
  iso
    ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC"
    : null;

const pathRow = z.object({
  id: z.uuid(),
  target_account_id: z.uuid(),
  target_person_id: z.uuid().nullable(),
  connector_account_id: z.uuid().nullable(),
  connector_person_id: z.uuid().nullable(),
  link_type: z.enum(LINK_TYPES),
  strength: z.enum(PATH_STRENGTHS),
  words: z.string(),
  status: z.enum(WARM_PATH_STATUSES),
  reason: z.string().nullable(),
  decided_by: z.uuid().nullable(),
  decided_at: z.string().nullable(),
  first_seen_at: z.string(),
  last_seen_at: z.string(),
});
type PathRow = z.infer<typeof pathRow>;
const PATH_COLUMNS =
  "id, target_account_id, target_person_id, connector_account_id, connector_person_id, link_type, strength, words, status, reason, decided_by, decided_at, first_seen_at, last_seen_at";

const nameRow = z.object({ id: z.uuid(), name: z.string() });

type UserNames = Map<string, string>;
async function userNames(): Promise<UserNames> {
  const users = await listAppUsers();
  return new Map(users.map((u) => [u.id, u.display_name ?? u.email]));
}

/** Names of the accounts and people a set of paths point at. */
async function nameLookups(supabase: Supabase, rows: PathRow[]) {
  const accountIds = [...new Set(rows.flatMap((r) => [r.target_account_id, r.connector_account_id]).filter((v): v is string => !!v))];
  const personIds = [...new Set(rows.flatMap((r) => [r.target_person_id, r.connector_person_id]).filter((v): v is string => !!v))];
  const [accounts, people, users] = await Promise.all([
    accountIds.length ? supabase.from("account").select("id, name:canonical_name").in("id", accountIds) : Promise.resolve({ data: [], error: null }),
    personIds.length ? supabase.from("person").select("id, name:full_name").in("id", personIds) : Promise.resolve({ data: [], error: null }),
    userNames(),
  ]);
  if (accounts.error) throw new Error(`Could not load agencies: ${accounts.error.message}`);
  if (people.error) throw new Error(`Could not load people: ${people.error.message}`);
  return {
    account: new Map(z.array(nameRow).parse(accounts.data).map((a) => [a.id, a.name])),
    person: new Map(z.array(nameRow).parse(people.data).map((p) => [p.id, p.name])),
    user: users,
  };
}

function toView(r: PathRow, names: Awaited<ReturnType<typeof nameLookups>>): WarmPathView {
  const ref = (map: Map<string, string>, id: string | null) => (id ? { id, name: map.get(id) ?? "Unknown" } : null);
  return {
    id: r.id,
    targetAccountId: r.target_account_id,
    linkType: r.link_type,
    strength: r.strength,
    words: r.words,
    status: r.status,
    targetPerson: ref(names.person, r.target_person_id),
    connectorAccount: ref(names.account, r.connector_account_id),
    connectorPerson: ref(names.person, r.connector_person_id),
    firstSeen: formatDate(r.first_seen_at) ?? "",
    decidedBy: r.decided_by ? (names.user.get(r.decided_by) ?? "a teammate") : null,
    decidedOn: formatDate(r.decided_at),
    reason: r.reason,
  };
}

const sortPaths = (a: PathRow, b: PathRow) =>
  (a.status === "used" ? 0 : 1) - (b.status === "used" ? 0 : 1) ||
  STRENGTH_RANK[a.strength] - STRENGTH_RANK[b.strength] ||
  a.first_seen_at.localeCompare(b.first_seen_at);

const linkRow = z.object({
  id: z.uuid(),
  crm_system: z.enum(CRM_SYSTEMS),
  kind: z.enum(CRM_KINDS),
  crm_status: z.enum(CRM_STATUSES),
  crm_name: z.string(),
  account_manager: z.string().nullable(),
  pod: z.string().nullable(),
  industry: z.string().nullable(),
  last_synced_at: z.string(),
});
const candidateRow = z.object({
  id: z.uuid(),
  crm_system: z.enum(CRM_SYSTEMS),
  kind: z.enum(CRM_KINDS),
  crm_status: z.enum(CRM_STATUSES),
  crm_name: z.string(),
  candidate_score: z.number().nullable(),
  details: z.object({ domain: z.string().nullable().optional(), country: z.string().nullable().optional() }).loose(),
});
const profileRow = z.object({ reference_ok: z.boolean(), reference_ok_by: z.uuid().nullable(), reference_ok_at: z.string().nullable() });

/** The "Ways in" card of an account page: open and used suggestions, CRM rows, candidates. */
export const getWaysIn = cache(async (accountId: string): Promise<WaysInView> => {
  await requireUser();
  const supabase = await createClient();
  const [paths, links, candidates, profile] = await Promise.all([
    supabase.from("warm_path").select(PATH_COLUMNS).eq("target_account_id", accountId).in("status", ["suggested", "used"]).limit(200),
    supabase
      .from("crm_link")
      .select("id, crm_system, kind, crm_status, crm_name, account_manager, pod, industry, last_synced_at")
      .eq("account_id", accountId)
      .neq("kind", "contact")
      .is("gone_at", null)
      .order("crm_system")
      .order("kind")
      .limit(20),
    supabase
      .from("crm_link")
      .select("id, crm_system, kind, crm_status, crm_name, candidate_score, details")
      .eq("candidate_account_id", accountId)
      .is("account_id", null)
      .is("gone_at", null)
      .order("candidate_score", { ascending: false })
      .limit(10),
    supabase.from("account_dfr_profile").select("reference_ok, reference_ok_by, reference_ok_at").eq("account_id", accountId).maybeSingle(),
  ]);
  if (paths.error) throw new Error(`Could not load ways in: ${paths.error.message}`);
  if (links.error) throw new Error(`Could not load the CRM rows: ${links.error.message}`);
  if (candidates.error) throw new Error(`Could not load the CRM candidates: ${candidates.error.message}`);
  if (profile.error) throw new Error(`Could not load the profile: ${profile.error.message}`);

  const rows = z.array(pathRow).parse(paths.data).sort(sortPaths);
  const names = await nameLookups(supabase, rows);
  const prof = profile.data ? profileRow.parse(profile.data) : null;
  const linkViews: CrmLinkView[] = z.array(linkRow).parse(links.data).map((l) => ({
    id: l.id,
    system: l.crm_system,
    systemLabel: CRM_SYSTEM_WORDS[l.crm_system],
    kind: l.kind,
    status: l.crm_status,
    crmName: l.crm_name,
    accountManager: l.account_manager,
    pod: l.pod,
    industry: l.industry,
    lastSynced: formatDate(l.last_synced_at) ?? "",
  }));
  const candidateViews: CrmCandidateView[] = z.array(candidateRow).parse(candidates.data).map((c) => ({
    id: c.id,
    system: c.crm_system,
    systemLabel: CRM_SYSTEM_WORDS[c.crm_system],
    kind: c.kind,
    status: c.crm_status,
    crmName: c.crm_name,
    domain: c.details.domain ?? null,
    country: c.details.country ?? null,
    score: c.candidate_score ?? 0,
  }));
  return {
    paths: rows.map((r) => toView(r, names)),
    links: linkViews,
    candidates: candidateViews,
    reference: prof
      ? { ok: prof.reference_ok, by: prof.reference_ok_by ? (names.user.get(prof.reference_ok_by) ?? "a teammate") : null, on: formatDate(prof.reference_ok_at) }
      : null,
    hasProfile: prof !== null,
  };
});

/** The person page: who can introduce them (paths that name this person). */
export const getIntroducers = cache(async (personId: string): Promise<WarmPathView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warm_path")
    .select(PATH_COLUMNS)
    .eq("target_person_id", personId)
    .in("status", ["suggested", "used"])
    .limit(100);
  if (error) throw new Error(`Could not load ways in: ${error.message}`);
  const rows = z.array(pathRow).parse(data).sort(sortPaths);
  const names = await nameLookups(supabase, rows);
  return rows.map((r) => toView(r, names));
});

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

const runRow = z.object({
  status: z.enum(["running", "succeeded", "failed", "skipped"]),
  started_at: z.string(),
  finished_at: z.string().nullable(),
  rows_in: z.number().int().nullable(),
  rows_out: z.number().int().nullable(),
  error: z.string().nullable(),
});
const switchRow = z.object({ job: z.string(), enabled: z.boolean(), changed_at: z.string(), changed_by: z.uuid().nullable() });
const systemRow = z.object({
  system: z.enum(CRM_SYSTEMS),
  suppress_policy: suppressPolicySchema,
  hide_by_default: z.boolean(),
  changed_by: z.uuid().nullable(),
  changed_at: z.string(),
});

async function countLinks(supabase: Supabase, system: CrmSystem) {
  const base = () => supabase.from("crm_link").select("id", { count: "exact", head: true }).eq("crm_system", system).is("gone_at", null);
  const [customers, partners, prospects, contacts, matched, candidates, unmatched] = await Promise.all([
    base().eq("kind", "customer"),
    base().eq("kind", "partner"),
    base().eq("kind", "prospect"),
    base().eq("kind", "contact"),
    base().neq("kind", "contact").not("account_id", "is", null),
    base().neq("kind", "contact").is("account_id", null).not("candidate_account_id", "is", null),
    base().neq("kind", "contact").is("account_id", null).is("candidate_account_id", null),
  ]);
  for (const r of [customers, partners, prospects, contacts, matched, candidates, unmatched]) {
    if (r.error) throw new Error(`Could not count CRM rows: ${r.error.message}`);
  }
  return {
    customers: customers.count ?? 0,
    partners: partners.count ?? 0,
    prospects: prospects.count ?? 0,
    contacts: contacts.count ?? 0,
    matched: matched.count ?? 0,
    candidates: candidates.count ?? 0,
    unmatched: unmatched.count ?? 0,
  };
}

/** Settings › CRM sync: one status per CRM. */
export async function getCrmSyncStatus(): Promise<CrmSyncStatus[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const configs = listCrmSystems();
  const jobs = configs.map((c) => jobFor(c.system));
  const [switches, systems, users] = await Promise.all([
    supabase.from("job_switch").select("job, enabled, changed_at, changed_by").in("job", jobs),
    supabase.from("crm_system").select("system, suppress_policy, hide_by_default, changed_by, changed_at"),
    userNames(),
  ]);
  if (switches.error) throw new Error(`Could not load the switches: ${switches.error.message}`);
  if (systems.error) throw new Error(`Could not load the CRM settings: ${systems.error.message}`);
  const switchBy = new Map(z.array(switchRow).parse(switches.data).map((s) => [s.job, s]));
  const systemBy = new Map(z.array(systemRow).parse(systems.data).map((s) => [s.system, s]));
  const name = (id: string | null) => (id ? (users.get(id) ?? "a teammate") : null);
  const canManage = user.tokenRole === "approver" || user.tokenRole === "admin";

  return Promise.all(
    configs.map(async (cfg) => {
      const [run, counts] = await Promise.all([
        supabase
          .from("job_run")
          .select("status, started_at, finished_at, rows_in, rows_out, error")
          .eq("job", jobFor(cfg.system))
          .order("started_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        countLinks(supabase, cfg.system),
      ]);
      if (run.error) throw new Error(`Could not load the last run: ${run.error.message}`);
      const r = run.data ? runRow.parse(run.data) : null;
      const sw = switchBy.get(jobFor(cfg.system)) ?? null;
      const sys = systemBy.get(cfg.system) ?? null;
      return {
        system: cfg.system,
        label: cfg.label,
        mode: cfg.mode,
        enabled: sw?.enabled ?? true,
        switchChangedBy: name(sw?.changed_by ?? null),
        switchChangedOn: sw ? formatDate(sw.changed_at) : null,
        policy: sys?.suppress_policy ?? "won_and_open",
        hideByDefault: sys?.hide_by_default ?? false,
        policyChangedBy: name(sys?.changed_by ?? null),
        policyChangedOn: sys?.changed_by ? formatDate(sys.changed_at) : null,
        lastRun: r
          ? {
              status: r.status,
              startedAt: formatDateTime(r.started_at) ?? "",
              finishedAt: formatDateTime(r.finished_at),
              rowsIn: r.rows_in,
              rowsOut: r.rows_out,
              error: r.error,
            }
          : null,
        counts,
        canManage,
      };
    }),
  );
}

// ---------------------------------------------------------------------------
// Hiding CRM-linked agencies in lists (S-local-15)
// ---------------------------------------------------------------------------

/** The CRMs whose agencies lists hide unless asked (`crm_system.hide_by_default`). */
export const hiddenCrmSystems = cache(async (): Promise<CrmSystem[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("crm_system").select("system").eq("hide_by_default", true);
  if (error) throw new Error(`Could not load the CRM settings: ${error.message}`);
  return z.array(z.object({ system: z.enum(CRM_SYSTEMS) })).parse(data).map((r) => r.system);
});

/** Ids of the agencies linked in a hidden CRM, for lists that read base tables (champions). */
export const listHiddenCrmAccountIds = cache(async (): Promise<string[]> => {
  const systems = await hiddenCrmSystems();
  if (systems.length === 0) return [];
  const supabase = await createClient();
  const data = await selectAll((from, to) => supabase.from("v_account_crm").select("account_id").overlaps("systems", systems).order("account_id").range(from, to), { what: "hidden agencies", cap: 100_000 });
  return z.array(z.object({ account_id: z.uuid() })).parse(data).map((r) => r.account_id);
});
