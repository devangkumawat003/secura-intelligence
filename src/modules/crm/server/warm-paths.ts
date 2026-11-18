import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/shared/db/types";
import { CRM_STATUSES, DEFAULT_WARM_PATH_PARAMS, warmPathParamsSchema, type WarmPathParams } from "../rules/vocab";
import {
  suggestWarmPaths,
  type WarmPathAccount,
  type WarmPathAppearance,
  type WarmPathCrmAccount,
  type WarmPathCrmContact,
  type WarmPathJob,
  type WarmPathMembership,
  type WarmPathRelationship,
  type WarmPathSuggestion,
} from "../rules/warm-paths";

/**
 * Runs the warm-path rule for every live agency and writes the suggestions
 * through `refresh_warm_paths` (one call per agency; a person's decisions are
 * never touched). Works with the service-role client (the sync) or a user's
 * client (Settings › Re-check ways in): the RPC allows both.
 */
export type Db = SupabaseClient<Database>;

export type RefreshWarmPathsResult = { targets: number; suggested: number; added: number; gone: number };

const PAGE = 1000;
const PARALLEL = 5;

type PageResult = { data: unknown; error: { message: string } | null };

async function pageAll<T>(fetchPage: (from: number, to: number) => PromiseLike<PageResult>, schema: z.ZodType<T>, what: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await fetchPage(from, from + PAGE - 1);
    if (error) throw new Error(`Could not load ${what}: ${error.message}`);
    const rows = z.array(schema).parse(data ?? []);
    out.push(...rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

const ruleSchema = z.object({ id: z.uuid(), params: z.unknown() });

export async function loadWarmPathRule(db: Db): Promise<{ ruleVersionId: string | null; params: WarmPathParams }> {
  const now = new Date().toISOString();
  const { data, error } = await db
    .from("rule_version")
    .select("id, params")
    .eq("rule", "warm_path_weights")
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Could not load the warm path rule: ${error.message}`);
  if (!data) return { ruleVersionId: null, params: DEFAULT_WARM_PATH_PARAMS };
  const row = ruleSchema.parse(data);
  const parsed = warmPathParamsSchema.safeParse(row.params);
  return { ruleVersionId: row.id, params: parsed.success ? parsed.data : DEFAULT_WARM_PATH_PARAMS };
}

// --- row schemas ---------------------------------------------------------------

const accountRow = z.object({
  id: z.uuid(),
  canonical_name: z.string(),
  country_code: z.string().nullable(),
  region: z.string().nullable(),
  parent_account_id: z.uuid().nullable(),
  merged_into_id: z.uuid().nullable(),
});
const profileRow = z.object({ account_id: z.uuid(), reference_ok: z.boolean() });
const linkRow = z.object({
  id: z.uuid(),
  kind: z.enum(["customer", "partner", "prospect", "contact"]),
  crm_status: z.enum(CRM_STATUSES),
  crm_name: z.string(),
  crm_id: z.string(),
  company_crm_id: z.string().nullable(),
  account_id: z.uuid().nullable(),
  person_id: z.uuid().nullable(),
});
const jobRow = z.object({
  id: z.uuid(),
  person_id: z.uuid(),
  account_id: z.uuid(),
  end_date: z.string().nullable(),
  last_verified_at: z.string().nullable(),
  person: z.object({ full_name: z.string(), merged_into_id: z.uuid().nullable() }),
});
const relRow = z.object({ id: z.uuid(), from_account_id: z.uuid(), to_account_id: z.uuid(), rel_type: z.string(), until: z.string().nullable() });
const membershipRow = z.object({
  id: z.uuid(),
  person_id: z.uuid(),
  community_id: z.uuid(),
  until: z.string().nullable(),
  community: z.object({ name: z.string() }),
});
const appearanceRow = z.object({
  id: z.uuid(),
  person_id: z.uuid(),
  edition_id: z.uuid(),
  role: z.string(),
  edition: z.object({ edition_label: z.string(), series: z.object({ name: z.string() }) }),
});
const targetRow = z.object({ target_account_id: z.uuid() });

/** Everything the rule needs, loaded once for all agencies. */
async function loadWorld(db: Db) {
  const [accounts, profiles, links, jobs, relationships, memberships, appearances, existing] = await Promise.all([
    pageAll((a, b) => db.from("account").select("id, canonical_name, country_code, region, parent_account_id, merged_into_id").is("merged_into_id", null).range(a, b), accountRow, "accounts"),
    pageAll((a, b) => db.from("account_dfr_profile").select("account_id, reference_ok").range(a, b), profileRow, "profiles"),
    pageAll((a, b) => db.from("crm_link").select("id, kind, crm_status, crm_name, crm_id, company_crm_id, account_id, person_id").is("gone_at", null).range(a, b), linkRow, "CRM links"),
    pageAll((a, b) => db.from("employment").select("id, person_id, account_id, end_date, last_verified_at, person(full_name, merged_into_id)").range(a, b), jobRow, "jobs"),
    pageAll((a, b) => db.from("account_relationship").select("id, from_account_id, to_account_id, rel_type, until").is("until", null).range(a, b), relRow, "relationships"),
    pageAll((a, b) => db.from("community_membership").select("id, person_id, community_id, until, community(name)").is("until", null).range(a, b), membershipRow, "memberships"),
    pageAll((a, b) => db.from("event_appearance").select("id, person_id, edition_id, role, edition:event_edition(edition_label, series:event_series(name))").neq("review_status", "undone").range(a, b), appearanceRow, "appearances"),
    pageAll((a, b) => db.from("warm_path").select("target_account_id").eq("status", "suggested").range(a, b), targetRow, "open suggestions"),
  ]);
  return { accounts, profiles, links, jobs, relationships, memberships, appearances, existing };
}

export async function computeAllWarmPaths(db: Db, today = new Date()) {
  const { params, ruleVersionId } = await loadWarmPathRule(db);
  const w = await loadWorld(db);

  const accountById = new Map(w.accounts.map((a) => [a.id, a]));
  const referenceOk = new Map(w.profiles.map((p) => [p.account_id, p.reference_ok]));
  const parents: Record<string, string | null> = {};
  for (const a of w.accounts) parents[a.id] = a.parent_account_id;

  const companyNameByCrmId = new Map<string, string>();
  const crmAccounts: WarmPathCrmAccount[] = [];
  const crmContacts: WarmPathCrmContact[] = [];
  for (const l of w.links) {
    if (l.kind !== "contact") companyNameByCrmId.set(l.crm_id, l.crm_name);
  }
  for (const l of w.links) {
    if (l.kind === "contact") {
      if (l.person_id) {
        crmContacts.push({ linkId: l.id, personId: l.person_id, companyName: l.company_crm_id ? (companyNameByCrmId.get(l.company_crm_id) ?? null) : null });
      }
      continue;
    }
    if (!l.account_id) continue;
    const a = accountById.get(l.account_id);
    if (!a) continue;
    crmAccounts.push({
      linkId: l.id,
      accountId: a.id,
      accountName: a.canonical_name,
      kind: l.kind,
      status: l.crm_status,
      referenceOk: referenceOk.get(a.id) ?? false,
      countryCode: a.country_code,
      region: a.region,
    });
  }
  const connectorAccountIds = new Set(crmAccounts.map((c) => c.accountId));

  const jobs: WarmPathJob[] = w.jobs
    .filter((j) => j.person.merged_into_id === null)
    .map((j) => ({
      employmentId: j.id,
      personId: j.person_id,
      personName: j.person.full_name,
      accountId: j.account_id,
      endDate: j.end_date,
      lastVerifiedAt: j.last_verified_at,
    }));
  const jobsByPerson = new Map<string, WarmPathJob[]>();
  for (const j of jobs) {
    const list = jobsByPerson.get(j.personId) ?? [];
    list.push(j);
    jobsByPerson.set(j.personId, list);
  }
  const currentPeopleByAccount = new Map<string, Set<string>>();
  for (const j of jobs) {
    if (j.endDate !== null) continue;
    const set = currentPeopleByAccount.get(j.accountId) ?? new Set<string>();
    set.add(j.personId);
    currentPeopleByAccount.set(j.accountId, set);
  }
  const connectorJobs = jobs.filter((j) => j.endDate === null && connectorAccountIds.has(j.accountId));

  const relationships: WarmPathRelationship[] = w.relationships.map((r) => ({
    id: r.id,
    fromAccountId: r.from_account_id,
    toAccountId: r.to_account_id,
    relType: r.rel_type,
    until: r.until,
  }));
  const relsByAccount = new Map<string, WarmPathRelationship[]>();
  for (const r of relationships) {
    for (const id of [r.fromAccountId, r.toAccountId]) {
      const list = relsByAccount.get(id) ?? [];
      list.push(r);
      relsByAccount.set(id, list);
    }
  }
  const memberships: WarmPathMembership[] = w.memberships.map((m) => ({
    id: m.id,
    personId: m.person_id,
    communityId: m.community_id,
    communityName: m.community.name,
    until: m.until,
  }));
  const appearances: WarmPathAppearance[] = w.appearances.map((a) => ({
    id: a.id,
    personId: a.person_id,
    editionId: a.edition_id,
    editionTitle: `${a.edition.series.name} ${a.edition.edition_label}`.trim(),
    role: a.role,
  }));

  // Only agencies with people, relationships, a parent or a region can have a path;
  // plus every agency with open suggestions (so stale ones are marked gone).
  const byTarget = new Map<string, WarmPathSuggestion[]>();
  for (const a of w.accounts) {
    const people = currentPeopleByAccount.get(a.id) ?? new Set<string>();
    const target: WarmPathAccount = {
      id: a.id,
      name: a.canonical_name,
      countryCode: a.country_code,
      region: a.region,
      parentAccountId: a.parent_account_id,
    };
    const ownJobs = [...people].flatMap((p) => jobsByPerson.get(p) ?? []);
    const paths = suggestWarmPaths(
      {
        target,
        jobs: ownJobs,
        connectorJobs,
        crmAccounts,
        crmContacts,
        relationships: relsByAccount.get(a.id) ?? [],
        memberships,
        appearances,
        parents,
      },
      params,
      today,
    );
    if (paths.length > 0) byTarget.set(a.id, paths);
  }
  for (const e of w.existing) {
    if (!byTarget.has(e.target_account_id)) byTarget.set(e.target_account_id, []);
  }
  return { byTarget, ruleVersionId };
}

const refreshResult = z.object({ added: z.number(), gone: z.number(), seen: z.number() });

export async function refreshAllWarmPaths(db: Db, today = new Date()): Promise<RefreshWarmPathsResult> {
  const { byTarget, ruleVersionId } = await computeAllWarmPaths(db, today);
  const entries = [...byTarget.entries()];
  const result: RefreshWarmPathsResult = { targets: entries.length, suggested: 0, added: 0, gone: 0 };
  for (let i = 0; i < entries.length; i += PARALLEL) {
    const slice = entries.slice(i, i + PARALLEL);
    const outcomes = await Promise.all(
      slice.map(async ([accountId, paths]) => {
        const payload: Json = paths.map((p) => ({
          target_person_id: p.targetPersonId,
          connector_account_id: p.connectorAccountId,
          connector_person_id: p.connectorPersonId,
          link_type: p.linkType,
          strength: p.strength,
          words: p.words,
          evidence: p.evidence.map((e) => ({ kind: e.kind, id: e.id })),
        }));
        const { data, error } = await db.rpc("refresh_warm_paths", {
          p_target_account_id: accountId,
          p_paths: payload,
          p_rule_version_id: ruleVersionId ?? undefined,
        });
        if (error) throw new Error(`Could not save ways in for ${accountId}: ${error.message}`);
        return refreshResult.parse(data);
      }),
    );
    for (const o of outcomes) {
      result.suggested += o.seen;
      result.added += o.added;
      result.gone += o.gone;
    }
  }
  return result;
}
