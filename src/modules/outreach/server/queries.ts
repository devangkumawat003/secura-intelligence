import "server-only";
import { cache } from "react";
import { z } from "zod";
import { getAccountCore, listAccounts, parseAccountListParams } from "@/modules/accounts/server";
import { getSavedView, listAppUsers } from "@/modules/admin/server";
import { fitFromViewFilters, segmentOfAgencyType } from "@/modules/markets";
import { getConfirmedMessagingPlaybookId } from "@/modules/markets/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { isEuEea } from "../rules/eu-eea";
import { attachmentsUsed, parseSteps } from "../rules/playbook";
import { parseSchedule } from "../rules/schedule";
import { isSendingState, SENDING_STATES, type SendingState } from "../rules/sending-state";
import { CAMPAIGN_STATUSES, CAMPAIGNS_GET, PLAYBOOK_STATUSES, RESOURCE_KINDS } from "../rules/vocab";
import type {
  AudienceContacts,
  AudienceRef,
  CampaignDetail,
  CampaignRow,
  ContactRow,
  GdprSignoff,
  PlaybookDetail,
  PlaybookRow,
  PreviewContact,
  CampaignContactLines,
  ResourceRow,
  ResourceVersionRow,
} from "./types";

// Read-only queries for the Outreach screens (S-local-39). RLS applies (outreach.write = all roles).
// Nothing here sends anything: lemlist is not connected (owner decision 1).

/** One campaign reads at most this many audience accounts (5 pages of the Accounts list). */
export const AUDIENCE_ACCOUNT_CAP = 500;
const ACCOUNTS_PAGE = 100;
const CHUNK = 100;

const fail = (what: string, message: string): never => {
  throw new Error(`Could not load ${what}: ${message}`);
};

const chunks = <T,>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

const userNames = cache(async (): Promise<Map<string, string>> => {
  const users = await listAppUsers();
  return new Map(users.map((u) => [u.id, u.display_name ?? u.email]));
});

/* ---------------- GDPR sign-off ---------------- */

export const getGdprSignoff = cache(async (): Promise<GdprSignoff | null> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("compliance_signoff")
    .select("signed_by, signed_on, document, created_at")
    .eq("region", "eu_eea")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) fail("the GDPR sign-off", error.message);
  return data ? { signedBy: data.signed_by, signedOn: data.signed_on, document: data.document, recordedAt: data.created_at } : null;
});

/* ---------------- audiences ---------------- */

export async function audienceRef(viewId: string | null, accountId: string | null): Promise<AudienceRef> {
  if (viewId) {
    const v = await getSavedView(viewId);
    return v ? { kind: "view", id: v.id, name: v.name, archived: v.archived } : null;
  }
  if (accountId) {
    const a = await getAccountCore(accountId);
    return a.status === "found" ? { kind: "account", id: a.account.id, name: a.account.name } : null;
  }
  return null;
}

/** Account ids in an audience: the saved view's filters applied to the Accounts list, or the one account. */
export async function audienceAccountIds(audience: AudienceRef): Promise<{ ids: string[]; total: number; capped: boolean }> {
  if (!audience) return { ids: [], total: 0, capped: false };
  if (audience.kind === "account") return { ids: [audience.id], total: 1, capped: false };
  const view = await getSavedView(audience.id);
  if (!view) return { ids: [], total: 0, capped: false };
  const ids: string[] = [];
  let total = 0;
  for (let page = 1; page <= AUDIENCE_ACCOUNT_CAP / ACCOUNTS_PAGE; page++) {
    const params = parseAccountListParams({ ...view.filters, page: String(page), pageSize: String(ACCOUNTS_PAGE), group: undefined });
    const res = await listAccounts(params);
    total = res.total;
    ids.push(...res.rows.map((r) => r.id));
    if (res.page !== page || ids.length >= total || res.rows.length < ACCOUNTS_PAGE) break;
  }
  return { ids: [...new Set(ids)], total, capped: total > ids.length };
}

/** How many accounts an audience has (one count query). */
export async function audienceAccountCount(audience: AudienceRef): Promise<number | null> {
  if (!audience) return null;
  if (audience.kind === "account") return 1;
  const view = await getSavedView(audience.id);
  if (!view) return null;
  const res = await listAccounts(parseAccountListParams({ ...view.filters, page: "1", pageSize: "1" }));
  return res.total;
}

const contactSchema = z.object({
  person_id: z.uuid(),
  account_id: z.uuid(),
  full_name: z.string(),
  account_name: z.string(),
  country_code: z.string().nullable(),
  email: z.string().nullable(),
  sending_state: z.string(),
});

function toContact(r: z.infer<typeof contactSchema>): ContactRow {
  const state: SendingState = isSendingState(r.sending_state) ? r.sending_state : "needs_email";
  return { personId: r.person_id, accountId: r.account_id, name: r.full_name, accountName: r.account_name, countryCode: r.country_code, email: r.email, state };
}

function summarizeContacts(contacts: ContactRow[], accounts: number, capped: boolean): AudienceContacts {
  const byState = Object.fromEntries(SENDING_STATES.map((s) => [s, 0])) as Record<SendingState, number>;
  for (const c of contacts) byState[c.state] += 1;
  const eu = contacts.filter((c) => isEuEea(c.countryCode));
  return {
    accounts,
    capped,
    contacts: [...contacts].sort((a, b) => a.accountName.localeCompare(b.accountName) || a.name.localeCompare(b.name)),
    total: contacts.length,
    withEmail: contacts.filter((c) => c.email && c.state !== "opted_out").length,
    euContacts: eu.length,
    euCountries: [...new Set(eu.map((c) => (c.countryCode ?? "").toUpperCase()))].sort(),
    byState,
  };
}

/** Current contacts (open employment) at the audience's accounts, with their sending state. */
export async function audienceContacts(audience: AudienceRef): Promise<AudienceContacts> {
  await requireUser();
  const { ids, total, capped } = await audienceAccountIds(audience);
  const supabase = await createClient();
  const rows: ContactRow[] = [];
  for (const part of chunks(ids, CHUNK)) {
    const { data, error } = await supabase
      .from("v_outreach_contact")
      .select("person_id, account_id, full_name, account_name, country_code, email, sending_state")
      .in("account_id", part)
      .limit(1000);
    if (error) fail("contacts", error.message);
    rows.push(...z.array(contactSchema).parse(data).map(toContact));
  }
  return summarizeContacts(rows, total, capped);
}

/** The contacts saved on a campaign (v_campaign_contact). */
export async function campaignContacts(campaignId: string, accounts: number): Promise<AudienceContacts> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_campaign_contact")
    .select("person_id, account_id, full_name, account_name, country_code, email, sending_state")
    .eq("campaign_id", campaignId)
    .limit(1000);
  if (error) fail("campaign contacts", error.message);
  return summarizeContacts(z.array(contactSchema).parse(data).map(toContact), accounts, false);
}

const linesSchema = contactSchema.extend({
  id: z.uuid(),
  opening_line: z.string().nullable(),
  why_now: z.string().nullable(),
  personal_status: z.enum(["proposed", "approved"]).nullable(),
  personal_origin: z.enum(["manual", "ai"]).nullable(),
});

/** The contacts saved on a campaign with their Opening line and Why now (V7-10): the wizard's approval list. */
export async function campaignContactLines(campaignId: string): Promise<CampaignContactLines[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_campaign_contact")
    .select("id, person_id, account_id, full_name, account_name, country_code, email, sending_state, opening_line, why_now, personal_status, personal_origin")
    .eq("campaign_id", campaignId)
    .order("account_name")
    .limit(1000);
  if (error) fail("campaign contacts", error.message);
  return z
    .array(linesSchema)
    .parse(data)
    .map((r) => ({ ...toContact(r), id: r.id, openingLine: r.opening_line, whyNow: r.why_now, personalStatus: r.personal_status, personalOrigin: r.personal_origin }));
}

/* ---------------- campaigns ---------------- */

const campaignSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  status: z.enum(CAMPAIGN_STATUSES),
  audience_saved_view_id: z.uuid().nullable(),
  audience_account_id: z.uuid().nullable(),
  playbook_id: z.uuid().nullable(),
  playbook_version_mode: z.enum(["latest", "pinned"]),
  pinned_version: z.number().int().nullable(),
  schedule: z.unknown(),
  sender: z.string().nullable(),
  created_at: z.string(),
});
const CAMPAIGN_COLUMNS = "id, name, status, audience_saved_view_id, audience_account_id, playbook_id, playbook_version_mode, pinned_version, schedule, sender, created_at";

export async function listCampaigns(offset: number, limit: number): Promise<{ rows: CampaignRow[]; total: number; people: number }> {
  await requireUser();
  const supabase = await createClient();
  const [list, people] = await Promise.all([
    supabase.from("campaign").select(CAMPAIGN_COLUMNS, { count: "exact" }).order("created_at", { ascending: false }).range(offset, offset + limit - 1),
    supabase.from("campaign_contact").select("person_id").is("removed_at", null).limit(1000),
  ]);
  if (list.error) fail("campaigns", list.error.message);
  if (people.error) fail("campaign contacts", people.error.message);
  const campaigns = z.array(campaignSchema).parse(list.data);
  const pbIds = [...new Set(campaigns.map((c) => c.playbook_id).filter((x): x is string => !!x))];
  const playbooks = new Map<string, string>();
  if (pbIds.length) {
    const { data, error } = await supabase.from("outreach_playbook").select("id, name").in("id", pbIds);
    if (error) fail("playbooks", error.message);
    for (const p of data ?? []) playbooks.set(p.id, p.name);
  }
  const contactCounts = new Map<string, number>();
  const accountSets = new Map<string, Set<string>>();
  if (campaigns.length) {
    const { data, error } = await supabase.from("campaign_contact").select("campaign_id, account_id").in("campaign_id", campaigns.map((c) => c.id)).is("removed_at", null).limit(1000);
    if (error) fail("campaign contacts", error.message);
    for (const r of data ?? []) {
      contactCounts.set(r.campaign_id, (contactCounts.get(r.campaign_id) ?? 0) + 1);
      accountSets.set(r.campaign_id, (accountSets.get(r.campaign_id) ?? new Set<string>()).add(r.account_id));
    }
  }
  const rows = await Promise.all(
    campaigns.map(async (c): Promise<CampaignRow> => {
      const audience = await audienceRef(c.audience_saved_view_id, c.audience_account_id);
      return {
        id: c.id,
        name: c.name,
        status: c.status,
        audience,
        audienceAccounts: await audienceAccountCount(audience).catch(() => null),
        playbook: c.playbook_id ? { id: c.playbook_id, name: playbooks.get(c.playbook_id) ?? "Playbook" } : null,
        contacts: contactCounts.get(c.id) ?? 0,
        contactAccounts: accountSets.get(c.id)?.size ?? 0,
      };
    }),
  );
  return { rows, total: list.count ?? rows.length, people: new Set((people.data ?? []).map((p) => p.person_id)).size };
}

export async function getCampaign(id: string): Promise<CampaignDetail | null> {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("campaign").select(CAMPAIGN_COLUMNS).eq("id", id).maybeSingle();
  if (error) fail("the campaign", error.message);
  if (!data) return null;
  const c = campaignSchema.parse(data);
  let playbook: CampaignDetail["playbook"] = null;
  if (c.playbook_id) {
    const pb = await getPlaybook(c.playbook_id, c.playbook_version_mode === "pinned" ? c.pinned_version : null);
    if (pb) playbook = { id: pb.id, name: pb.name, version: pb.shownVersion, steps: pb.steps };
  }
  return {
    id: c.id,
    name: c.name,
    status: c.status,
    audience: await audienceRef(c.audience_saved_view_id, c.audience_account_id),
    playbook,
    versionMode: c.playbook_version_mode,
    pinnedVersion: c.pinned_version,
    schedule: parseSchedule(c.schedule),
    sender: c.sender,
  };
}

/** Sender choices: the team's work addresses (lemlist sends from these once connected). */
export async function listSenders(): Promise<string[]> {
  const users = await listAppUsers();
  return users.filter((u) => u.active).map((u) => u.email);
}

/* ---------------- playbooks ---------------- */

const playbookSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  fits: z.string().nullable(),
  fits_view_id: z.uuid().nullable(),
  status: z.enum(PLAYBOOK_STATUSES),
});
const versionSchema = z.object({
  playbook_id: z.uuid(),
  version: z.number().int(),
  steps: z.unknown(),
  talking_points: z.string().nullable(),
  saved_by: z.uuid().nullable(),
  saved_at: z.string(),
});

async function viewNames(ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  await Promise.all(
    ids.map(async (id) => {
      const v = await getSavedView(id);
      if (v) out.set(id, v.name);
    }),
  );
  return out;
}

export async function listPlaybooks(): Promise<PlaybookRow[]> {
  await requireUser();
  const supabase = await createClient();
  const [pbs, versions, campaigns] = await Promise.all([
    supabase.from("outreach_playbook").select("id, name, fits, fits_view_id, status").is("archived_at", null).order("name").limit(500),
    supabase.from("outreach_playbook_version").select("playbook_id, version, steps, talking_points, saved_by, saved_at").order("version", { ascending: false }).limit(1000),
    supabase.from("campaign").select("playbook_id").not("playbook_id", "is", null).limit(1000),
  ]);
  if (pbs.error) fail("playbooks", pbs.error.message);
  if (versions.error) fail("playbook versions", versions.error.message);
  if (campaigns.error) fail("campaigns", campaigns.error.message);
  const latest = new Map<string, z.infer<typeof versionSchema>>();
  for (const v of z.array(versionSchema).parse(versions.data)) if (!latest.has(v.playbook_id)) latest.set(v.playbook_id, v);
  const used = new Map<string, number>();
  for (const c of campaigns.data ?? []) if (c.playbook_id) used.set(c.playbook_id, (used.get(c.playbook_id) ?? 0) + 1);
  const rows = z.array(playbookSchema).parse(pbs.data);
  const names = await viewNames([...new Set(rows.map((r) => r.fits_view_id).filter((x): x is string => !!x))]);
  return rows.map((p) => {
    const v = latest.get(p.id);
    return {
      id: p.id,
      name: p.name,
      fits: p.fits,
      fitsViewId: p.fits_view_id,
      fitsViewName: p.fits_view_id ? (names.get(p.fits_view_id) ?? null) : null,
      status: p.status,
      version: v?.version ?? null,
      steps: parseSteps(v?.steps),
      campaigns: used.get(p.id) ?? 0,
    };
  });
}

/** One playbook with its version history; `version` null = the latest. */
export async function getPlaybook(id: string, version: number | null = null): Promise<PlaybookDetail | null> {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const [pb, versions, campaigns] = await Promise.all([
    supabase.from("outreach_playbook").select("id, name, fits, fits_view_id, status").eq("id", id).maybeSingle(),
    supabase.from("outreach_playbook_version").select("playbook_id, version, steps, talking_points, saved_by, saved_at").eq("playbook_id", id).order("version", { ascending: false }).limit(200),
    supabase.from("campaign").select("id", { count: "exact", head: true }).eq("playbook_id", id),
  ]);
  if (pb.error) fail("the playbook", pb.error.message);
  if (versions.error) fail("playbook versions", versions.error.message);
  if (!pb.data) return null;
  const p = playbookSchema.parse(pb.data);
  const all = z.array(versionSchema).parse(versions.data);
  const shown = (version !== null ? all.find((v) => v.version === version) : undefined) ?? all[0];
  const users = await userNames().catch(() => new Map<string, string>());
  const names = p.fits_view_id ? await viewNames([p.fits_view_id]) : new Map<string, string>();
  return {
    id: p.id,
    name: p.name,
    fits: p.fits,
    fitsViewId: p.fits_view_id,
    fitsViewName: p.fits_view_id ? (names.get(p.fits_view_id) ?? null) : null,
    status: p.status,
    version: all[0]?.version ?? null,
    steps: parseSteps(shown?.steps),
    campaigns: campaigns.count ?? 0,
    talkingPoints: shown?.talking_points ?? null,
    shownVersion: shown?.version ?? null,
    versions: all.map((v) => ({ version: v.version, savedAt: v.saved_at, savedBy: v.saved_by ? (users.get(v.saved_by) ?? null) : null })),
  };
}

/** Real contacts for the editor's live preview: people in this playbook's campaigns first, then others with a work email. */
export async function previewContacts(playbookId: string | null): Promise<PreviewContact[]> {
  await requireUser();
  const supabase = await createClient();
  const out: PreviewContact[] = [];
  const seen = new Set<string>();
  const push = (r: { person_id: string; full_name: string; account_name: string; opening_line?: string | null; why_now?: string | null }) => {
    if (seen.has(r.person_id) || out.length >= 50) return;
    seen.add(r.person_id);
    const [first, ...rest] = r.full_name.trim().split(/\s+/);
    out.push({
      personId: r.person_id,
      name: r.full_name,
      accountName: r.account_name,
      // V7-10: only lines a person approved fill the chips; drafts stay "Not written yet".
      values: { first_name: first ?? null, last_name: rest.join(" ") || null, account: r.account_name, opening_line: r.opening_line ?? null, why_now: r.why_now ?? null },
    });
  };
  if (playbookId) {
    const { data: camps } = await supabase.from("campaign").select("id").eq("playbook_id", playbookId).limit(50);
    const ids = (camps ?? []).map((c) => c.id);
    if (ids.length) {
      const { data, error } = await supabase.from("v_campaign_contact").select("person_id, full_name, account_name, opening_line, why_now, personal_status").in("campaign_id", ids).order("full_name").limit(50);
      if (error) fail("preview contacts", error.message);
      for (const r of data ?? []) {
        if (!r.person_id || !r.full_name || !r.account_name) continue;
        const approved = r.personal_status === "approved";
        push({ person_id: r.person_id, full_name: r.full_name, account_name: r.account_name, opening_line: approved ? r.opening_line : null, why_now: approved ? r.why_now : null });
      }
    }
  }
  if (out.length < 50) {
    const { data, error } = await supabase.from("v_outreach_contact").select("person_id, full_name, account_name").order("full_name").limit(80);
    if (error) fail("preview contacts", error.message);
    for (const r of data ?? []) if (r.person_id && r.full_name && r.account_name) push({ person_id: r.person_id, full_name: r.full_name, account_name: r.account_name });
  }
  return out;
}

/* ---------------- resources ---------------- */

const resourceSchema = z.object({ id: z.uuid(), name: z.string(), kind: z.enum(RESOURCE_KINDS), campaigns_get: z.enum(CAMPAIGNS_GET) });
const resourceVersionSchema = z.object({
  id: z.uuid(),
  resource_id: z.uuid(),
  version: z.number().int(),
  file_name: z.string(),
  file_type: z.string(),
  size_bytes: z.number(),
  is_latest: z.boolean(),
  uploaded_by: z.uuid().nullable(),
  uploaded_at: z.string(),
});

export async function listResources(): Promise<ResourceRow[]> {
  await requireUser();
  const supabase = await createClient();
  const [res, vers, playbooks] = await Promise.all([
    supabase.from("resource").select("id, name, kind, campaigns_get").is("archived_at", null).order("name").limit(500),
    supabase.from("resource_version").select("id, resource_id, version, file_name, file_type, size_bytes, is_latest, uploaded_by, uploaded_at").order("version", { ascending: false }).limit(1000),
    listPlaybooks(),
  ]);
  if (res.error) fail("resources", res.error.message);
  if (vers.error) fail("resource versions", vers.error.message);
  const users = await userNames().catch(() => new Map<string, string>());
  const byResource = new Map<string, ResourceVersionRow[]>();
  for (const v of z.array(resourceVersionSchema).parse(vers.data)) {
    const row: ResourceVersionRow = {
      id: v.id,
      version: v.version,
      fileName: v.file_name,
      fileType: v.file_type,
      sizeBytes: v.size_bytes,
      uploadedAt: v.uploaded_at,
      uploadedBy: v.uploaded_by ? (users.get(v.uploaded_by) ?? null) : null,
      isLatest: v.is_latest,
    };
    byResource.set(v.resource_id, [...(byResource.get(v.resource_id) ?? []), row]);
  }
  const usedBy = new Map<string, number>();
  for (const p of playbooks) for (const id of attachmentsUsed(p.steps)) usedBy.set(id, (usedBy.get(id) ?? 0) + 1);
  return z.array(resourceSchema).parse(res.data).map((r) => {
    const versions = byResource.get(r.id) ?? [];
    return { id: r.id, name: r.name, kind: r.kind, campaignsGet: r.campaigns_get, versions, latest: versions.find((v) => v.isLatest) ?? versions[0] ?? null, usedBy: usedBy.get(r.id) ?? 0 };
  });
}

/**
 * The playbook the Messaging matrix (markets, S-local-39 `messaging_cell`) confirms for the
 * audience's country and segment: the one account's, or the saved view's country + agency type
 * filters. Null when the audience names no country, a view names no agency type, or the cell is not confirmed.
 */
export async function messagingPlaybookFor(audience: AudienceRef): Promise<string | null> {
  if (!audience) return null;
  if (audience.kind === "account") {
    const a = await getAccountCore(audience.id);
    if (a.status !== "found" || !a.account.countryCode) return null;
    return getConfirmedMessagingPlaybookId(a.account.countryCode, segmentOfAgencyType(a.account.agencyType));
  }
  const view = await getSavedView(audience.id);
  const fit = view ? fitFromViewFilters(view.filters) : null;
  if (!fit?.country || !fit.segment) return null;
  return getConfirmedMessagingPlaybookId(fit.country, fit.segment);
}
