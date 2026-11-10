import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { getCurrentAppUser, listAppUsers } from "@/modules/admin/server";
import { CLAIM_TYPES, CONFIDENCE_LABELS, factSentence, plainDate, type ClaimType } from "@/modules/claims";
import { hiddenCrmSystems, listHiddenCrmAccountIds } from "@/modules/crm/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { APPEARANCE_ROLE_WORDS } from "@/shared/ui/words";
import { CHAMPION_GROUP_BYS } from "../rules/group";
import { BUYING_ROLES, CHAMPION_ROLES, CHAMPION_STATUSES } from "../rules/vocab";
import { countryName, formatAgo, formatDay } from "./format";
import { championListColumns, CLAIM_COLUMNS, PERSON_CHAMPION_COLUMNS, PROFILE_COLUMNS, PROOF_CLAIM_COLUMNS } from "./selects";
import {
  PROFILE_SECTIONS,
  SENIORITY_LEVELS,
  type ChampionListParams,
  type ChampionListResult,
  type ChampionRecord,
  type Option,
  type PersonChampionsData,
  type ProfileGroup,
  type ProfileItem,
  type ProfilePage,
  type ProfileSection,
  type RoleFact,
} from "./types";

// Read-only queries for the champions screens (P6a). Every function checks the
// session first and Zod-parses what the database returns (through RLS, with
// the signed-in user's client).

export const CHAMPIONS_PAGE_SIZE = 100;
const PROOF_TYPES: readonly ClaimType[] = ["person_role", "appearance"];

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

const ownerNames = cache(async (): Promise<Map<string, { name: string; active: boolean }>> => {
  try {
    const users = await listAppUsers();
    return new Map(users.map((u) => [u.id, { name: u.display_name ?? u.email, active: u.active }]));
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    // Owner names are decoration; the screens still work with "Owner set".
    console.error("champions: could not load owner names", err);
    return new Map();
  }
});

const ownerLabel = (owners: Map<string, { name: string }>, id: string | null) =>
  id ? (owners.get(id)?.name ?? "Owner set") : null;

const valueSchema = z.record(z.string(), z.unknown()).catch({});
const refSchema = z.object({ id: z.uuid(), canonical_name: z.string() });
const precisionSchema = z.enum(["day", "month", "year"]).nullable().catch(null);

const claimRowSchema = z.object({
  id: z.uuid(),
  claim_type: z.enum(CLAIM_TYPES),
  value: z.unknown(),
  event_date: z.string().nullable(),
  date_precision: precisionSchema,
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  status: z.string(),
  subject_account_id: z.uuid().nullable(),
  account: refSchema.nullable(),
});
type ClaimRow = z.infer<typeof claimRowSchema>;

const sentenceOf = (c: ClaimRow, personName: string | null) =>
  factSentence({
    claimType: c.claim_type,
    accountName: c.account?.canonical_name ?? null,
    personName,
    stage: null,
    eventDate: c.event_date,
    datePrecision: c.date_precision,
    value: valueSchema.parse(c.value ?? {}),
  });

async function personName(personId: string): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("person").select("full_name").eq("id", personId).maybeSingle();
  if (error) throw new Error(`Could not load the person: ${error.message}`);
  return data ? z.object({ full_name: z.string() }).parse(data).full_name : null;
}

// ---------------------------------------------------------------------------
// Person page: champion records + proof facts
// ---------------------------------------------------------------------------

const championRowSchema = z.object({
  id: z.uuid(),
  status: z.enum(CHAMPION_STATUSES),
  champion_role: z.enum(CHAMPION_ROLES).nullable(),
  buying_role: z.enum(BUYING_ROLES).nullable(),
  owner_user_id: z.uuid().nullable(),
  created_at: z.string(),
  lost_reason: z.string().nullable(),
  evidence_claim_id: z.uuid(),
  agency_account_id: z.uuid(),
  account: refSchema.nullable(),
});

/** This person's champion records and the role facts that could make one. */
export async function getPersonChampions(personId: string): Promise<PersonChampionsData | null> {
  await requireUser();
  if (!z.uuid().safeParse(personId).success) return null;
  const supabase = await createClient();

  const [name, champRes, claimRes, me, owners] = await Promise.all([
    personName(personId),
    supabase
      .from("champion")
      .select(PERSON_CHAMPION_COLUMNS)
      .eq("person_id", personId)
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("claim")
      .select(CLAIM_COLUMNS)
      .eq("subject_person_id", personId)
      .in("claim_type", [...PROOF_TYPES])
      .order("created_at", { ascending: false })
      .limit(200),
    getCurrentAppUser(),
    ownerNames(),
  ]);
  if (name === null) return null;
  if (champRes.error) throw new Error(`Could not load champion records: ${champRes.error.message}`);
  if (claimRes.error) throw new Error(`Could not load role facts: ${claimRes.error.message}`);

  const champions = z.array(championRowSchema).parse(champRes.data);
  const claims = z.array(claimRowSchema).parse(claimRes.data);
  const claimById = new Map(claims.map((c) => [c.id, c]));
  const agenciesWithRecord = new Set(champions.map((c) => c.agency_account_id));

  const records: ChampionRecord[] = champions.map((c) => {
    const proof = claimById.get(c.evidence_claim_id);
    return {
      id: c.id,
      agency: { id: c.agency_account_id, name: c.account?.canonical_name ?? "Unknown agency" },
      status: c.status,
      championRole: c.champion_role,
      buyingRole: c.buying_role,
      proof: proof ? { claimId: proof.id, sentence: sentenceOf(proof, name) } : null,
      ownerName: ownerLabel(owners, c.owner_user_id),
      createdDate: formatDay(c.created_at),
      lostReason: c.lost_reason,
    };
  });

  const roleFacts: RoleFact[] = claims
    .filter((c) => c.status !== "archived" && c.subject_account_id !== null && c.account !== null)
    .map((c) => {
      const confidence = c.confidence_override ?? c.confidence;
      const agencyId = c.subject_account_id ?? "";
      return {
        claimId: c.id,
        sentence: sentenceOf(c, name),
        agency: { id: agencyId, name: c.account?.canonical_name ?? "Unknown agency" },
        confidence,
        isManual: c.confidence_override !== null,
        isProven: confidence === "confirmed",
        hasRecord: agenciesWithRecord.has(agencyId),
      };
    });

  const role = me.user?.role ?? me.tokenRole ?? "member";
  return {
    personId,
    personName: name,
    records,
    roleFacts,
    canDecide: role === "approver" || role === "admin",
  };
}

// ---------------------------------------------------------------------------
// Person page: Champion profile (v_champion_profile)
// ---------------------------------------------------------------------------

const profileRowSchema = z.object({
  item_kind: z.enum(["fact", "appearance", "membership"]),
  item_type: z.string(),
  claim_id: z.uuid().nullable(),
  item_id: z.uuid().nullable(),
  value: z.unknown(),
  event_date: z.string().nullable(),
  date_precision: precisionSchema,
  created_at: z.string().nullable(),
});

const pageRowSchema = z.object({
  stance: z.string(),
  source_item: z
    .object({ id: z.uuid(), title: z.string().nullable(), url: z.string(), publish_date: z.string().nullable() })
    .nullable(),
});
const proofClaimSchema = claimRowSchema.extend({ claim_evidence: z.array(pageRowSchema) });

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

function appearanceSentence(role: string, v: Record<string, unknown>): string {
  const roleWord = APPEARANCE_ROLE_WORDS[role as keyof typeof APPEARANCE_ROLE_WORDS] ?? "Took part";
  const event = [str(v.series), str(v.edition)].filter(Boolean).join(" ") || "an event";
  const city = str(v.city);
  const topic = str(v.topic);
  return `${roleWord} at ${event}${city ? ` (${city})` : ""}${topic ? `: “${topic}”` : ""}.`;
}

function membershipSentence(role: string, v: Record<string, unknown>): string {
  const community = str(v.community) ?? "a community";
  const until = str(v.until);
  const r = role === "member" ? "Member" : role.charAt(0).toUpperCase() + role.slice(1);
  return `${r} of ${community}${until ? ` (until ${plainDate(until, "day")})` : ""}.`;
}

/** The person's accepted facts, events and communities, grouped by profile section. */
export async function getChampionProfile(personId: string): Promise<ProfileGroup[]> {
  await requireUser();
  if (!z.uuid().safeParse(personId).success) return [];
  const supabase = await createClient();

  const [name, viewRes] = await Promise.all([
    personName(personId),
    supabase
      .from("v_champion_profile")
      .select(PROFILE_COLUMNS)
      .eq("person_id", personId)
      .order("event_date", { ascending: false, nullsFirst: false })
      .limit(500),
  ]);
  if (viewRes.error) throw new Error(`Could not load the champion profile: ${viewRes.error.message}`);
  const rows = z.array(profileRowSchema).parse(viewRes.data);

  const claimIds = [...new Set(rows.map((r) => r.claim_id).filter((id): id is string => id !== null))];
  const proofs = new Map<string, z.infer<typeof proofClaimSchema>>();
  if (claimIds.length > 0) {
    const { data, error } = await supabase
      .from("claim")
      .select(PROOF_CLAIM_COLUMNS)
      .in("id", claimIds.slice(0, 500));
    if (error) throw new Error(`Could not load the proof pages: ${error.message}`);
    for (const c of z.array(proofClaimSchema).parse(data)) proofs.set(c.id, c);
  }

  const pagesOf = (claimId: string | null): ProfilePage[] => {
    const c = claimId ? proofs.get(claimId) : undefined;
    if (!c) return [];
    const seen = new Map<string, ProfilePage>();
    for (const e of c.claim_evidence) {
      const si = e.source_item;
      if (e.stance !== "supports" || !si || seen.has(si.id)) continue;
      seen.set(si.id, { id: si.id, title: si.title ?? si.url, url: si.url, publishDate: formatDay(si.publish_date) });
    }
    return [...seen.values()];
  };

  const items: ProfileItem[] = rows.map((r, i) => {
    const v = valueSchema.parse(r.value ?? {});
    const proof = r.claim_id ? proofs.get(r.claim_id) : undefined;
    const confidence = proof ? (proof.confidence_override ?? proof.confidence) : null;
    const section: ProfileSection =
      r.item_kind === "fact"
        ? ((PROFILE_SECTIONS as readonly string[]).includes(r.item_type) ? (r.item_type as ProfileSection) : "person_role")
        : r.item_kind;
    const sentence =
      r.item_kind === "appearance"
        ? appearanceSentence(r.item_type, v)
        : r.item_kind === "membership"
          ? membershipSentence(r.item_type, v)
          : proof
            ? sentenceOf(proof, name)
            : (str(v.summary) ?? "Profile note.");
    return {
      key: `${r.item_kind}-${r.item_id ?? r.claim_id ?? i}`,
      section,
      kind: r.item_kind,
      sentence,
      date: plainDate(r.event_date, r.date_precision),
      confidence,
      isManual: proof ? proof.confidence_override !== null : false,
      proofClaimId: r.claim_id,
      pages: pagesOf(r.claim_id),
    };
  });

  return PROFILE_SECTIONS.map((section) => ({ section, items: items.filter((it) => it.section === section) })).filter(
    (g) => g.items.length > 0,
  );
}

// ---------------------------------------------------------------------------
// /champions operating table
// ---------------------------------------------------------------------------

const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);
const optionalEnum = <T extends readonly [string, ...string[]]>(values: T) =>
  z.preprocess(first, z.enum(values).nullable().catch(null)).default(null);

const listParamsSchema = z.object({
  status: optionalEnum(CHAMPION_STATUSES),
  buyingRole: optionalEnum([...BUYING_ROLES, "none"] as const),
  country: z.preprocess(
    (v) => (typeof first(v) === "string" ? String(first(v)).toUpperCase() : null),
    z.string().regex(/^[A-Z]{2}$/).nullable().catch(null),
  ),
  owner: z.preprocess(first, z.uuid().nullable().catch(null)).default(null),
  groupBy: z.preprocess(first, z.enum(CHAMPION_GROUP_BYS).catch("none")).default("none"),
  showClosed: z.preprocess((v) => first(v) === "1", z.boolean()),
  showCrm: z.preprocess((v) => first(v) === "1", z.boolean()),
  page: z.preprocess(first, z.coerce.number().int().min(1).max(10_000).catch(1)).default(1),
});

/** Parse `/champions` search params; bad values fall back to defaults. */
export function parseChampionListParams(raw: Record<string, string | string[] | undefined>): ChampionListParams {
  return listParamsSchema.parse(raw);
}

const listRowSchema = z.object({
  id: z.uuid(),
  status: z.enum(CHAMPION_STATUSES),
  champion_role: z.enum(CHAMPION_ROLES).nullable(),
  buying_role: z.enum(BUYING_ROLES).nullable(),
  owner_user_id: z.uuid().nullable(),
  created_at: z.string(),
  person: z.object({ id: z.uuid(), full_name: z.string() }).nullable(),
  account: z.object({ id: z.uuid(), canonical_name: z.string(), country_code: z.string().nullable() }).nullable(),
  employment: z
    .object({
      title: z.string().nullable(),
      seniority_level: z.enum(SENIORITY_LEVELS).nullable().catch(null),
      last_verified_at: z.string().nullable(),
      end_date: z.string().nullable(),
    })
    .nullable(),
});

async function championCountries(): Promise<Option[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("champion")
    .select("account:account!champion_agency_account_id_fkey(country_code)")
    .limit(1000);
  if (error) throw new Error(`Could not load countries: ${error.message}`);
  const codes = new Set<string>();
  for (const r of z.array(z.object({ account: z.object({ country_code: z.string().nullable() }).nullable() })).parse(data)) {
    if (r.account?.country_code) codes.add(r.account.country_code);
  }
  return [...codes]
    .map((code) => ({ value: code, title: countryName(code) ?? code }))
    .sort((a, b) => a.title.localeCompare(b.title));
}

/** `/champions`: champion records, filtered, grouped by the order, paged (≤ 100 per page). */
export async function listChampions(params: ChampionListParams): Promise<ChampionListResult> {
  await requireUser();
  const supabase = await createClient();
  const pageSize = CHAMPIONS_PAGE_SIZE;

  // S-local-15: champions at agencies in a CRM hidden by default stay out unless asked.
  const hiddenIds = params.showCrm ? [] : await listHiddenCrmAccountIds();

  const run = async (page: number | null, excludeHidden = true) => {
    let query = supabase.from("champion").select(championListColumns(params.country !== null), { count: "exact", head: page === null });
    if (excludeHidden && hiddenIds.length > 0) query = query.not("agency_account_id", "in", `(${hiddenIds.join(",")})`);
    if (params.status) query = query.eq("status", params.status);
    else if (!params.showClosed) query = query.neq("status", "lost");
    if (params.buyingRole === "none") query = query.is("buying_role", null);
    else if (params.buyingRole) query = query.eq("buying_role", params.buyingRole);
    if (params.country) query = query.eq("account.country_code", params.country);
    if (params.owner) query = query.eq("owner_user_id", params.owner);

    // Group-by orders the page so each group's rows sit together.
    if (params.groupBy === "status") query = query.order("status");
    else if (params.groupBy === "agency") query = query.order("agency_account_id");
    else if (params.groupBy === "buying_role") query = query.order("buying_role", { nullsFirst: false });
    query = query.order("created_at", { ascending: false }).order("id");

    if (page === null) return query;
    const from = (page - 1) * pageSize;
    return query.range(from, from + pageSize - 1);
  };

  let page = params.page;
  let result = await run(page);
  // PGRST103: page past the end (e.g. after filters shrank the list) → first page.
  if (result.error?.code === "PGRST103" && page > 1) {
    page = 1;
    result = await run(page);
  }
  if (result.error) throw new Error(`Could not load champion records: ${result.error.message}`);
  let hiddenCount = 0;
  if (hiddenIds.length > 0) {
    const all = await run(null, false);
    if (all.error) throw new Error(`Could not count hidden champion records: ${all.error.message}`);
    hiddenCount = Math.max(0, (all.count ?? 0) - (result.count ?? 0));
  }

  const [rows, owners, countries] = await Promise.all([
    Promise.resolve(z.array(listRowSchema).parse(result.data)),
    ownerNames(),
    championCountries(),
  ]);
  const now = new Date();

  return {
    rows: rows.map((r) => {
      const job = r.employment && r.employment.end_date === null ? r.employment : null;
      return {
        id: r.id,
        person: { id: r.person?.id ?? "", name: r.person?.full_name ?? "Unknown person" },
        agency: { id: r.account?.id ?? "", name: r.account?.canonical_name ?? "Unknown agency" },
        countryName: countryName(r.account?.country_code ?? null),
        status: r.status,
        championRole: r.champion_role,
        buyingRole: r.buying_role,
        level: job?.seniority_level ?? null,
        jobTitle: job?.title ?? null,
        lastChecked: formatDay(job?.last_verified_at ?? null),
        lastCheckedAgo: formatAgo(job?.last_verified_at ?? null, now),
        ownerName: ownerLabel(owners, r.owner_user_id),
        createdDate: formatDay(r.created_at),
      };
    }),
    total: result.count ?? rows.length,
    page,
    pageSize,
    isFiltered: Boolean(params.status || params.buyingRole || params.country || params.owner),
    hiddenCount,
    hiddenSystems: hiddenIds.length > 0 ? await hiddenCrmSystems() : [],
    countries,
    owners: [...owners.entries()]
      .filter(([, o]) => o.active)
      .map(([id, o]) => ({ value: id, title: o.name }))
      .sort((a, b) => a.title.localeCompare(b.title)),
  };
}
