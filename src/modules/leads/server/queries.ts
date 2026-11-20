import "server-only";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { CONFIDENCE_LABELS, DFR_STAGES, factSentence, factWhen } from "@/modules/claims";
import { APPROACHABLE_CONTACT_STATUSES, CONTACT_STATUSES } from "@/modules/champions";
import { requireUser } from "@/shared/auth/session";
import { inChunks as sharedInChunks, selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { checkApproachable, currentJob } from "../rules/approachable";
import { DEFAULT_LEAD_PARAMS, leadCandidate, type DockClaimInput, type LeadParams } from "../rules/qualification";
import { LEAD_CLOSE_REASONS, LEAD_STATUSES } from "../rules/vocab";
import type { LeadCandidateView, LeadChampionView, LeadView, LeadsPageView } from "./types";

// Reads for the Leads page (P7). Cross-module reads of account, claim,
// champion, person_email, employment and suppression rows happen here
// because the lead rule needs them together; writes go only through the
// leads RPCs. Every function checks the session and Zod-parses rows.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

const countryName = (code: string | null) => {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

const profileRow = z.object({ account_id: z.uuid(), canonical_name: z.string(), country_code: z.string().nullable(), parent_account_id: z.uuid().nullable(), tier: z.number().int().nullable(), dock_stage: z.enum(DFR_STAGES).nullable() });
const proofRow = z.object({ claim_id: z.uuid(), quote: z.string(), source_item: z.object({ publish_date: z.string().nullable() }) });
const ruleRow = z.object({ rule: z.string(), params: z.record(z.string(), z.unknown()) });
const leadRuleParams = z.object({ dockMaxMonths: z.number().int().positive(), dockStages: z.array(z.enum(DFR_STAGES)), futureIntentPhrases: z.array(z.string()).min(1) }).partial();
const recheckRuleParams = z.object({ employmentMonths: z.number().int().positive() }).partial();
const dockRow = z.object({
  id: z.uuid(),
  subject_account_id: z.uuid(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  value: z.object({ vendor: z.string(), model: z.string().nullable().optional(), count: z.number().nullable().optional(), site: z.string().nullable().optional() }).loose(),
  event_date: z.string().nullable(),
  date_precision: z.enum(["day", "month", "year"]).nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
});
const championRow = z.object({
  id: z.uuid(),
  agency_account_id: z.uuid(),
  person_id: z.uuid(),
  contact_status: z.enum(CONTACT_STATUSES).nullable(),
  employment_id: z.uuid().nullable(),
  person: z.object({ full_name: z.string(), merged_into_id: z.uuid().nullable() }),
});
const emailRow = z.object({ person_id: z.uuid(), email: z.string(), status: z.enum(["valid", "risky", "bounced"]) });
const employmentRow = z.object({ id: z.uuid(), person_id: z.uuid(), account_id: z.uuid(), title: z.string().nullable(), start_date: z.string().nullable(), end_date: z.string().nullable(), last_verified_at: z.string().nullable() });
const suppressionRow = z.object({ account_id: z.uuid().nullable(), email: z.string().nullable() });
const leadRow = z.object({
  id: z.uuid(),
  account_id: z.uuid(),
  // S-local-69: null on a row disqualified while the account was never an MQL.
  champion_id: z.uuid().nullable(),
  first_signal_claim_id: z.uuid().nullable(),
  status: z.enum(LEAD_STATUSES),
  disqualify_reason: z.enum(LEAD_CLOSE_REASONS).nullable(),
  disqualify_note: z.string().nullable(),
  qualified_by_user_id: z.uuid().nullable(),
  qualified_at: z.string(),
  disqualified_by: z.uuid().nullable(),
  disqualified_at: z.string().nullable(),
  account: z.object({ canonical_name: z.string() }),
  champion: z.object({ person: z.object({ full_name: z.string() }) }).nullable(),
  brief: z.array(z.object({ id: z.uuid(), status: z.enum(["draft", "ready", "archived"]) })),
});

const dockSentence = (d: z.infer<typeof dockRow>, accountName: string) =>
  factSentence({ claimType: "dock_deployment", accountName, personName: null, value: d.value, stage: d.stage, eventDate: null, datePrecision: null });

/**
 * Every Tier 1/2 agency with a Proven DJI dock fact, checked against rule 9.12.
 * `onlyAccountId`: the same check for one agency (account page Lead card, Signals drawer) without loading them all.
 */
/**
 * An `in` filter over many ids, 150 at a time: thousands of uuids in one request address are refused (owner
 * decision 25 made ~2,900 accounts Tier 1–2).
 */
// S-local-95: four chunks at a time (was one after another: ~20 sequential reads each for ~2,900 Tier 1–2 accounts).
const inChunks = <T>(ids: string[], read: (part: string[]) => Promise<T[]>): Promise<T[]> => sharedInChunks(ids, read, { size: 150, parallel: 4 });

/**
 * The live params of rule 9.12 (`rule_version 'lead'`, S-local-64) and the job check (`'recheck'.employmentMonths`),
 * the same rows `lead_gate` and `v_lead_board` read; the defaults fill what a version leaves out.
 */
async function loadLeadParams(supabase: Supabase): Promise<LeadParams> {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("rule_version")
    .select("rule, params, version")
    .in("rule", ["lead", "recheck"])
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false });
  if (error) throw new Error(`Could not load the lead rule: ${error.message}`);
  const rows = z.array(ruleRow).parse(data ?? []);
  const lead = leadRuleParams.parse(rows.find((r) => r.rule === "lead")?.params ?? {});
  const recheck = recheckRuleParams.parse(rows.find((r) => r.rule === "recheck")?.params ?? {});
  return {
    ...DEFAULT_LEAD_PARAMS,
    verifiedWithinMonths: recheck.employmentMonths ?? DEFAULT_LEAD_PARAMS.verifiedWithinMonths,
    dockMaxMonths: lead.dockMaxMonths ?? DEFAULT_LEAD_PARAMS.dockMaxMonths,
    dockStages: lead.dockStages ?? DEFAULT_LEAD_PARAMS.dockStages,
    futureIntentPhrases: lead.futureIntentPhrases ?? DEFAULT_LEAD_PARAMS.futureIntentPhrases,
  };
}

const utcDate = (iso: string | null) => (iso ? new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso) : null);

async function loadStandings(supabase: Supabase, onlyAccountId?: string): Promise<{ candidates: LeadCandidateView[]; almost: LeadCandidateView[] }> {
  // NFR-12: every Tier 1/2 agency, page by page (PostgREST stops each request at 1000 rows). One agency is checked
  // whatever its tier (S-local-77: a Tier 3 account with a DJI dock and a contact is one step away, missing the tier).
  const profiles = await selectAll((from, to) => {
    const q = supabase.from("v_dfr_account_profile").select("account_id, canonical_name, country_code, parent_account_id, tier, dock_stage");
    return (onlyAccountId ? q.eq("account_id", onlyAccountId) : q.in("tier", [1, 2])).order("account_id").range(from, to);
  }, { what: "agencies" });
  const accounts = z.array(profileRow).parse(profiles);
  if (accounts.length === 0) return { candidates: [], almost: [] };
  const ids = accounts.map((a) => a.account_id);
  const subjectIds = ids; // S-local-30: only the agency's own dock facts count

  const [docks, champions, suppression, openLeads, params] = await Promise.all([
    inChunks(subjectIds, (part) => selectAll((from, to) => supabase.from("claim").select("id, subject_account_id, confidence, confidence_override, value, event_date, date_precision, stage").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", part).order("id").range(from, to), { what: "dock facts" })),
    inChunks(ids, (part) => selectAll((from, to) => supabase.from("champion").select("id, agency_account_id, person_id, contact_status, employment_id, person(full_name, merged_into_id)").in("agency_account_id", part).order("id").range(from, to), { what: "champions" })),
    selectAll((from, to) => supabase.from("v_suppression_effective").select("account_id, email").order("account_id").order("suppression_id").range(from, to), { what: "suppression rows" }),
    selectAll((from, to) => {
      const q = supabase.from("lead").select("account_id").neq("status", "disqualified");
      return (onlyAccountId ? q.eq("account_id", onlyAccountId) : q).order("account_id").range(from, to);
    }, { what: "leads" }),
    loadLeadParams(supabase),
  ]);
  const dockClaims = z.array(dockRow).parse(docks);
  // S-local-64: each dock fact's supporting quotes and their pages' publish dates (planned wording, newest proof).
  const dockIds = dockClaims.map((d) => d.id);
  const proofs = z.array(proofRow).parse(
    await inChunks(dockIds, (part) => selectAll((from, to) => supabase.from("claim_evidence").select("claim_id, quote, source_item(publish_date)").eq("stance", "supports").in("claim_id", part).order("id").range(from, to), { what: "dock proofs" })),
  );
  const proofsByClaim = new Map<string, DockClaimInput["proofs"]>();
  for (const p of proofs) proofsByClaim.set(p.claim_id, [...(proofsByClaim.get(p.claim_id) ?? []), { quote: p.quote, publishDate: utcDate(p.source_item.publish_date) }]);
  const champs = z.array(championRow).parse(champions).filter((c) => c.person.merged_into_id === null);
  const supp = z.array(suppressionRow).parse(suppression);
  const suppressedAccounts = new Set(supp.map((s) => s.account_id).filter((v): v is string => !!v));
  const suppressedEmails = new Set(supp.map((s) => s.email?.toLowerCase()).filter((v): v is string => !!v));
  const withOpenLead = new Set(openLeads.map((l) => l.account_id));

  const personIds = [...new Set(champs.map((c) => c.person_id))];
  const [emails, jobs] = personIds.length
    ? await Promise.all([
        // 150 person ids a request (a long `in` list overflows the request address; S-local-95).
        inChunks(personIds, (part) => selectAll((from, to) => supabase.from("person_email").select("id, person_id, email, status").in("person_id", part).order("person_id").order("id").range(from, to), { what: "emails" })),
        inChunks(personIds, (part) => selectAll((from, to) => supabase.from("employment").select("id, person_id, account_id, title, start_date, end_date, last_verified_at").in("person_id", part).order("id").range(from, to), { what: "jobs" })),
      ])
    : [[], []];
  const emailsByPerson = new Map<string, z.infer<typeof emailRow>[]>();
  for (const e of z.array(emailRow).parse(emails)) emailsByPerson.set(e.person_id, [...(emailsByPerson.get(e.person_id) ?? []), e]);
  const jobRows = z.array(employmentRow).parse(jobs).map((j) => ({ ...j, personId: j.person_id, accountId: j.account_id, startDate: j.start_date, endDate: j.end_date }));
  // The contact's current job, as lead_gate reads it (its own employment row, else ongoing first, then latest start).
  const jobOf = (c: z.infer<typeof championRow>) => currentJob(jobRows, { employmentId: c.employment_id, personId: c.person_id, accountId: c.agency_account_id });

  const now = new Date();
  const candidates: LeadCandidateView[] = [];
  const almost: LeadCandidateView[] = [];
  for (const a of accounts) {
    if (withOpenLead.has(a.account_id)) continue;
    const myDocks = dockClaims.filter((d) => d.subject_account_id === a.account_id);
    const dockInputs: DockClaimInput[] = myDocks.map((d) => ({
      id: d.id,
      subjectAccountId: d.subject_account_id,
      confidence: d.confidence_override ?? d.confidence,
      value: { vendor: d.value.vendor, model: d.value.model ?? null, count: d.value.count ?? null },
      proofs: proofsByClaim.get(d.id) ?? [],
      eventDate: utcDate(d.event_date),
    }));
    const myChamps = champs.filter((c) => c.agency_account_id === a.account_id);
    const champViews: LeadChampionView[] = myChamps.map((c) => {
      const job = jobOf(c);
      const mails = (emailsByPerson.get(c.person_id) ?? []).map((e) => ({ email: e.email, status: e.status, suppressed: suppressedEmails.has(e.email.toLowerCase()) }));
      const r = checkApproachable({
        contactStatus: c.contact_status,
        emails: mails,
        employment: job ? { endDate: job.end_date ? new Date(job.end_date) : null, lastVerifiedAt: job.last_verified_at ? new Date(job.last_verified_at) : null } : null,
        accountSuppressed: suppressedAccounts.has(a.account_id),
        now,
        params: { verifiedWithinMonths: params.verifiedWithinMonths },
      });
      return { championId: c.id, personId: c.person_id, name: c.person.full_name, title: job?.title ?? null, contactStatus: c.contact_status, email: r.email, approachable: r.approachable, reasons: r.reasons };
    });
    const result = leadCandidate({
      agencyAccountId: a.account_id,
      dockClaims: dockInputs,
      champions: myChamps.map((c) => {
        const job = jobOf(c);
        return {
          id: c.id,
          contactStatus: c.contact_status,
          emails: (emailsByPerson.get(c.person_id) ?? []).map((e) => ({ email: e.email, status: e.status, suppressed: suppressedEmails.has(e.email.toLowerCase()) })),
          employment: job ? { endDate: job.end_date ? new Date(job.end_date) : null, lastVerifiedAt: job.last_verified_at ? new Date(job.last_verified_at) : null } : null,
          accountSuppressed: suppressedAccounts.has(a.account_id),
        };
      }),
      tier: a.tier,
      dockStage: a.dock_stage,
      now,
      params,
    });
    // The dock shown: the anchor, else the closest Verified DJI dock that fails (missing says why: not live, too old).
    const anchor = result.shownDockClaimId ? myDocks.find((d) => d.id === result.shownDockClaimId) : null;
    const view: LeadCandidateView = {
      accountId: a.account_id,
      name: a.canonical_name,
      countryName: countryName(a.country_code),
      tier: a.tier,
      dock: anchor
        ? { claimId: anchor.id, sentence: dockSentence(anchor, a.canonical_name), when: anchor.event_date ? factWhen({ eventDate: anchor.event_date, datePrecision: anchor.date_precision, seenDate: null, seenFromPublishDate: false }) : null }
        : null,
      champions: champViews,
      missing: result.missing,
      isCandidate: result.isCandidate,
    };
    if (result.isCandidate) candidates.push(view);
    else if (anchor || champViews.length > 0) almost.push(view);
  }
  const byName = (x: LeadCandidateView, y: LeadCandidateView) => x.name.localeCompare(y.name);
  return { candidates: candidates.sort(byName), almost: almost.sort(byName) };
}

async function loadLeads(supabase: Supabase, onlyAccountId?: string): Promise<LeadView[]> {
  const leadQ = supabase
    .from("lead")
    .select("id, account_id, champion_id, first_signal_claim_id, status, disqualify_reason, disqualify_note, qualified_by_user_id, qualified_at, disqualified_by, disqualified_at, account:account!lead_account_id_fkey(canonical_name), champion:champion(person(full_name)), brief:brief!brief_lead_id_fkey(id, status)")
    // S-local-69: a disqualification a person undid no longer counts (the row stays for history).
    .is("disqualify_undone_at", null);
  const [{ data, error }, users, stale] = await Promise.all([
    (onlyAccountId ? leadQ.eq("account_id", onlyAccountId) : leadQ).order("qualified_at", { ascending: false }).limit(500),
    listAppUsers(),
    supabase.from("v_brief_stale").select("brief_id, stale"),
  ]);
  if (error) throw new Error(`Could not load leads: ${error.message}`);
  const staleBy = new Map((stale.data ?? []).map((s) => [s.brief_id, s.stale ?? false]));
  const name = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? "a teammate") : null);
  const rows = z.array(leadRow).parse(data ?? []);
  const claimIds = [...new Set(rows.flatMap((r) => (r.first_signal_claim_id ? [r.first_signal_claim_id] : [])))];
  const { data: claims } = claimIds.length ? await supabase.from("claim").select("id, value, stage, subject_account_id, confidence, confidence_override, status").in("id", claimIds) : { data: [] };
  const claimBy = new Map((claims ?? []).map((c) => [c.id, c]));
  // FR-LOOP-6: an open lead is flagged when its dock fact stops being Proven or its champion stops being approachable.
  const championIds = [...new Set(rows.flatMap((r) => (r.status !== "disqualified" && r.champion_id ? [r.champion_id] : [])))];
  const [champs, staleChamps] = championIds.length
    ? await Promise.all([
        supabase.from("champion").select("id, contact_status").in("id", championIds),
        supabase.from("v_stale_records").select("ref_id").eq("kind", "contact_role").in("ref_id", championIds),
      ])
    : [{ data: [] }, { data: [] }];
  // S-local-33: a lead's contact must stay Champion or Decision maker.
  const lostChampions = new Set((champs.data ?? []).filter((c) => !(APPROACHABLE_CONTACT_STATUSES as readonly (string | null)[]).includes(c.contact_status)).map((c) => c.id));
  const staleChampions = new Set((staleChamps.data ?? []).map((c) => c.ref_id));
  return rows.map((r) => {
    const openBrief = r.brief.find((b) => b.status !== "archived") ?? r.brief[0] ?? null;
    const c = r.first_signal_claim_id ? claimBy.get(r.first_signal_claim_id) : undefined;
    const v = c ? dockRow.shape.value.safeParse(c.value) : null;
    return {
      id: r.id,
      accountId: r.account_id,
      accountName: r.account.canonical_name,
      championId: r.champion_id,
      championName: r.champion?.person.full_name ?? null,
      status: r.status,
      qualifiedBy: name(r.qualified_by_user_id),
      qualifiedOn: formatDate(r.qualified_at) ?? "",
      disqualifyReason: r.disqualify_reason,
      disqualifyNote: r.disqualify_note,
      disqualifiedBy: name(r.disqualified_by),
      disqualifiedOn: formatDate(r.disqualified_at),
      brief: openBrief ? { id: openBrief.id, status: openBrief.status, stale: staleBy.get(openBrief.id) ?? false } : null,
      dockSentence: c && v?.success ? factSentence({ claimType: "dock_deployment", accountName: r.account.canonical_name, personName: null, value: v.data, stage: null, eventDate: null, datePrecision: null }) : null,
      recheck:
        r.status === "disqualified"
          ? []
          : [
              ...(!c || c.status === "archived" || (c.confidence_override ?? c.confidence) !== "verified" ? (["dock_not_proven"] as const) : []),
              ...(r.champion_id && lostChampions.has(r.champion_id) ? (["champion_lost"] as const) : []),
              ...(r.champion_id && staleChampions.has(r.champion_id) ? (["champion_not_verified"] as const) : []),
            ],
    };
  });
}

/** `/leads`: qualified leads, agencies ready to qualify, and the almost-there list with what is missing. */
export const getLeadsPage = cache(async (): Promise<LeadsPageView> => {
  const user = await requireUser();
  const supabase = await createClient();
  const [standings, leads] = await Promise.all([loadStandings(supabase), loadLeads(supabase)]);
  return { ...standings, leads, canQualify: user.tokenRole === "approver" || user.tokenRole === "admin" };
});

/** The account page's Lead card: this agency's standing and its open lead, if any. */
export const getAccountLead = cache(async (accountId: string): Promise<{ lead: LeadView | null; standing: LeadCandidateView | null }> => {
  await requireUser();
  const supabase = await createClient();
  // One agency only (before: the whole Leads page per call).
  const [standings, leads] = await Promise.all([loadStandings(supabase, accountId), loadLeads(supabase, accountId)]);
  return {
    lead: leads.find((l) => l.status !== "disqualified") ?? leads[0] ?? null,
    standing: standings.candidates[0] ?? standings.almost[0] ?? null,
  };
});
