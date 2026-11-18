import "server-only";
import { cache } from "react";
import { z } from "zod";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { listAppUsers } from "@/modules/admin/server";
import { BUYING_ROLE_WORDS, CHAMPION_STATUS_WORDS } from "@/shared/ui/words";
import { CLAIM_TYPES, CONFIDENCE_LABELS, DFR_STAGES, factSentence, factWhen } from "@/modules/claims";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { CONFIDENCE_WORDS, BRIEF_WORDS } from "@/shared/ui/words";
import { accountBrief, type BriefFact } from "../rules/account-brief";
import { prefillBrief, renderBriefMarkdown, type PrefillFact, type PrefillInput } from "../rules/prefill";
import { briefReadiness } from "../rules/readiness";
import { BRIEF_QUESTIONS, BRIEF_STATUSES, PATH_TYPES, type BriefQuestionKey } from "../rules/vocab";
import type { BriefDetail, BriefListRow } from "./types";

// Reads for the briefs (P7). Facts, champions, jobs, emails and suppression
// are read here because the brief needs them together; writes go only
// through the briefs RPCs.

type Supabase = Awaited<ReturnType<typeof createClient>>;

const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

const claimRow = z.object({
  id: z.uuid(),
  claim_type: z.enum(CLAIM_TYPES),
  stage: z.enum(DFR_STAGES).nullable(),
  value: z.record(z.string(), z.unknown()).catch({}),
  event_date: z.string().nullable(),
  date_precision: z.enum(["day", "month", "year"]).nullable(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  subject_account_id: z.uuid().nullable(),
  subject_person_id: z.uuid().nullable(),
  person: z.object({ full_name: z.string() }).nullable(),
});
type ClaimRow = z.infer<typeof claimRow>;
const CLAIM_COLUMNS = "id, claim_type, stage, value, event_date, date_precision, confidence, confidence_override, subject_account_id, subject_person_id, person:person!claim_subject_person_id_fkey(full_name)";

const effective = (c: ClaimRow) => c.confidence_override ?? c.confidence;
const toBriefFact = (c: ClaimRow, accountName: string): BriefFact => ({
  claimId: c.id,
  claimType: c.claim_type,
  sentence: factSentence({ claimType: c.claim_type, accountName: c.subject_account_id ? accountName : null, personName: c.person?.full_name ?? null, value: c.value, stage: c.stage, eventDate: null, datePrecision: null }),
  when: c.event_date ? factWhen({ eventDate: c.event_date, datePrecision: c.date_precision, seenDate: null, seenFromPublishDate: false }) : null,
  confidence: effective(c),
  confidenceWord: CONFIDENCE_WORDS[effective(c)].label,
  personName: c.person?.full_name ?? null,
});

async function bestQuote(supabase: Supabase, claimId: string): Promise<{ quote: string | null; url: string | null }> {
  const { data } = await supabase.from("claim_evidence").select("quote, stance, source_item(url, tier)").eq("claim_id", claimId).eq("stance", "supports").limit(5);
  const rows = (data ?? []) as { quote: string | null; source_item: { url: string; tier: string } | null }[];
  const rank = { primary: 0, strong: 1, weak: 2 } as const;
  const best = rows.sort((a, b) => (rank[(a.source_item?.tier as keyof typeof rank) ?? "weak"] ?? 2) - (rank[(b.source_item?.tier as keyof typeof rank) ?? "weak"] ?? 2))[0];
  return { quote: best?.quote ?? null, url: best?.source_item?.url ?? null };
}

/** The Account Brief card: accepted facts of an agency, cited. */
export const getAccountBrief = cache(async (accountId: string) => {
  await requireUser();
  const supabase = await createClient();
  const [{ data: acc }, { data, error }] = await Promise.all([
    supabase.from("account").select("canonical_name").eq("id", accountId).maybeSingle(),
    supabase.from("claim").select(CLAIM_COLUMNS).eq("subject_account_id", accountId).neq("status", "archived").limit(200),
  ]);
  if (error) throw new Error(`Could not load the facts: ${error.message}`);
  const name = acc?.canonical_name ?? "This agency";
  const facts = z.array(claimRow).parse(data ?? []).map((c) => toBriefFact(c, name));
  const { data: people } = await supabase.from("claim").select(CLAIM_COLUMNS).eq("claim_type", "person_role").neq("status", "archived").eq("subject_account_id", accountId).limit(50);
  const peopleFacts = z.array(claimRow).parse(people ?? []).map((c) => toBriefFact(c, name));
  const all = [...facts, ...peopleFacts.filter((p) => !facts.some((f) => f.claimId === p.claimId))];
  return accountBrief(all);
});

const leadRow = z.object({
  id: z.uuid(),
  account_id: z.uuid(),
  champion_id: z.uuid(),
  first_signal_claim_id: z.uuid(),
  status: z.string(),
  account: z.object({ canonical_name: z.string(), country_code: z.string().nullable(), parent_account_id: z.uuid().nullable() }),
  champion: z.object({ person_id: z.uuid(), status: z.enum(["candidate", "engaged", "champion", "lost"]), buying_role: z.string().nullable(), employment_id: z.uuid().nullable(), person: z.object({ full_name: z.string() }) }),
});

/** Everything the pre-fill needs for a lead, run through the pure rule. */
export async function prefillForLead(supabase: Supabase, leadId: string) {
  const { data, error } = await supabase
    .from("lead")
    .select("id, account_id, champion_id, first_signal_claim_id, status, account:account!lead_account_id_fkey(canonical_name, country_code, parent_account_id), champion:champion(person_id, status, buying_role, employment_id, person(full_name))")
    .eq("id", leadId)
    .maybeSingle();
  if (error || !data) throw new Error(`Could not load the lead: ${error?.message ?? "not found"}`);
  const lead = leadRow.parse(data);
  const name = lead.account.canonical_name;
  const [profile, parent, claims, personClaims, job, wayIn, appearances, memberships] = await Promise.all([
    supabase.from("v_dfr_account_profile").select("agency_type, size_band, tier, score, path_in").eq("account_id", lead.account_id).maybeSingle(),
    lead.account.parent_account_id ? supabase.from("account").select("canonical_name").eq("id", lead.account.parent_account_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.from("claim").select(CLAIM_COLUMNS).eq("subject_account_id", lead.account_id).neq("status", "archived").limit(200),
    supabase.from("claim").select(CLAIM_COLUMNS).eq("subject_person_id", lead.champion.person_id).neq("status", "archived").limit(100),
    supabase.from("employment").select("title").eq("person_id", lead.champion.person_id).eq("account_id", lead.account_id).is("end_date", null).limit(1).maybeSingle(),
    supabase.from("warm_path").select("words").eq("target_account_id", lead.account_id).in("status", ["suggested", "used"]).limit(5),
    supabase.from("event_appearance").select("edition:event_edition(edition_label, series:event_series(name))").eq("person_id", lead.champion.person_id).neq("review_status", "undone").limit(10),
    supabase.from("community_membership").select("community(name)").eq("person_id", lead.champion.person_id).is("until", null).limit(10),
  ]);
  const accountFacts = z.array(claimRow).parse(claims.data ?? []);
  const champFacts = z.array(claimRow).parse(personClaims.data ?? []);
  const withQuote = async (c: ClaimRow | undefined): Promise<PrefillFact | null> => {
    if (!c) return null;
    const f = toBriefFact(c, name);
    const q = await bestQuote(supabase, c.id);
    return { claimId: f.claimId, sentence: f.sentence, when: f.when, confidenceWord: f.confidenceWord, quote: q.quote, sourceUrl: q.url };
  };
  const confirmedFirst = (list: ClaimRow[]) => [...list].sort((a, b) => ({ verified: 0, likely: 1, single_weak_source: 2, sources_disagree: 3 })[effective(a)] - ({ verified: 0, likely: 1, single_weak_source: 2, sources_disagree: 3 })[effective(b)]);
  const dock = await withQuote(accountFacts.find((c) => c.id === lead.first_signal_claim_id) ?? confirmedFirst(accountFacts.filter((c) => c.claim_type === "dock_deployment"))[0]);
  const stage = await withQuote(confirmedFirst(accountFacts.filter((c) => c.claim_type === "stage" && effective(c) !== "sources_disagree"))[0]);
  const others = await Promise.all(confirmedFirst(accountFacts.filter((c) => ["tender", "grant", "initiative"].includes(c.claim_type) && effective(c) !== "sources_disagree")).slice(0, 4).map(withQuote));
  const roleFacts = await Promise.all(confirmedFirst(champFacts.filter((c) => c.claim_type === "person_role")).slice(0, 3).map(withQuote));
  const statements = await Promise.all(confirmedFirst(champFacts.filter((c) => c.claim_type === "kundali.statement")).slice(0, 3).map(withQuote));
  const prof = profile.data as { agency_type: string | null; size_band: string | null; tier: number | null; score: number | null; path_in: string | null } | null;
  const input: PrefillInput = {
    account: {
      name,
      parentName: (parent.data as { canonical_name: string } | null)?.canonical_name ?? null,
      typeWord: prof?.agency_type ? (AGENCY_TYPE_LABELS[prof.agency_type as keyof typeof AGENCY_TYPE_LABELS] ?? prof.agency_type) : null,
      sizeWord: prof?.size_band ?? null,
      tier: prof?.tier ?? null,
      score: prof?.score ?? null,
      countryName: lead.account.country_code,
    },
    dock,
    stage,
    otherFacts: others.filter((f): f is PrefillFact => f !== null),
    champion: {
      name: lead.champion.person.full_name,
      title: (job.data as { title: string | null } | null)?.title ?? null,
      statusWord: CHAMPION_STATUS_WORDS[lead.champion.status].label,
      buyingRoleWord: lead.champion.buying_role ? (BUYING_ROLE_WORDS[lead.champion.buying_role as keyof typeof BUYING_ROLE_WORDS]?.label ?? lead.champion.buying_role) : null,
      roleFacts: roleFacts.filter((f): f is PrefillFact => f !== null),
      statements: statements.filter((f): f is PrefillFact => f !== null),
      appearances: ((appearances.data ?? []) as { edition: { edition_label: string; series: { name: string } | null } | null }[]).map((a) => a.edition ? `${a.edition.series?.name ?? ""} ${a.edition.edition_label}`.trim() : "").filter(Boolean),
      communities: ((memberships.data ?? []) as { community: { name: string } | null }[]).map((m) => m.community?.name ?? "").filter(Boolean),
    },
    wayIn: { pathIn: prof?.path_in ?? null, suggestions: ((wayIn.data ?? []) as { words: string }[]).map((w) => w.words) },
  };
  return { lead, prefill: prefillBrief(input), triggerClaimId: dock?.claimId ?? null };
}

const briefRow = z.object({
  id: z.uuid(),
  lead_id: z.uuid(),
  champion_id: z.uuid(),
  trigger_claim_id: z.uuid().nullable(),
  q1_account_why: z.string().nullable(),
  q2_trigger: z.string().nullable(),
  q3_champion: z.string().nullable(),
  q4_angle: z.string().nullable(),
  q5_path_in: z.string().nullable(),
  path_type: z.enum(PATH_TYPES).nullable(),
  status: z.enum(BRIEF_STATUSES),
  owner_user_id: z.uuid().nullable(),
  next_action: z.string().nullable(),
  due_date: z.string().nullable(),
  cited_claim_ids: z.array(z.uuid()),
  ready_at: z.string().nullable(),
  ready_by: z.uuid().nullable(),
  updated_at: z.string(),
  lead: z.object({ account_id: z.uuid(), account: z.object({ canonical_name: z.string() }), champion: z.object({ person_id: z.uuid(), person: z.object({ full_name: z.string() }) }) }),
});
const BRIEF_COLUMNS =
  "id, lead_id, champion_id, trigger_claim_id, q1_account_why, q2_trigger, q3_champion, q4_angle, q5_path_in, path_type, status, owner_user_id, next_action, due_date, cited_claim_ids, ready_at, ready_by, updated_at, lead:lead!brief_lead_id_fkey(account_id, account:account!lead_account_id_fkey(canonical_name), champion:champion(person_id, person(full_name)))";

/** `/briefs`. */
export const listBriefs = cache(async (): Promise<BriefListRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const [{ data, error }, users, stale] = await Promise.all([
    supabase.from("brief").select(BRIEF_COLUMNS).order("updated_at", { ascending: false }).limit(300),
    listAppUsers(),
    supabase.from("v_brief_stale").select("brief_id, stale"),
  ]);
  if (error) throw new Error(`Could not load briefs: ${error.message}`);
  const staleBy = new Map((stale.data ?? []).map((s) => [s.brief_id, s.stale ?? false]));
  return z.array(briefRow).parse(data ?? []).map((b) => ({
    id: b.id,
    leadId: b.lead_id,
    accountId: b.lead.account_id,
    accountName: b.lead.account.canonical_name,
    championName: b.lead.champion.person.full_name,
    status: b.status,
    stale: staleBy.get(b.id) ?? false,
    ownerName: b.owner_user_id ? (users.find((u) => u.id === b.owner_user_id)?.display_name ?? "a teammate") : null,
    nextAction: b.next_action,
    dueDate: formatDate(b.due_date),
    updatedOn: formatDate(b.updated_at) ?? "",
  }));
});

/** `/briefs/[id]`: the brief with its readiness checklist and Appendix A. */
export const getBrief = cache(async (id: string): Promise<BriefDetail | null> => {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("brief").select(BRIEF_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the brief: ${error.message}`);
  if (!data) return null;
  const b = briefRow.parse(data);
  const [users, stale, job, supp, emails, pre] = await Promise.all([
    listAppUsers(),
    supabase.from("v_brief_stale").select("stale").eq("brief_id", id).maybeSingle(),
    supabase.from("employment").select("title, end_date, last_verified_at").eq("person_id", b.lead.champion.person_id).eq("account_id", b.lead.account_id).order("last_verified_at", { ascending: false, nullsFirst: false }).limit(1).maybeSingle(),
    supabase.from("v_suppression_effective").select("account_id, email, reason").or(`account_id.eq.${b.lead.account_id},account_id.is.null`).limit(500),
    supabase.from("person_email").select("email").eq("person_id", b.lead.champion.person_id).limit(10),
    prefillForLead(supabase, b.lead_id).catch(() => null),
  ]);
  const mails = new Set(((emails.data ?? []) as { email: string }[]).map((e) => e.email.toLowerCase()));
  const suppRows = ((supp.data ?? []) as { account_id: string | null; email: string | null; reason: string }[]).filter((s) => s.account_id === b.lead.account_id || (s.email && mails.has(s.email)));
  const jobRow = job.data as { title: string | null; end_date: string | null; last_verified_at: string | null } | null;
  const verifiedRecently = !!jobRow?.last_verified_at && !jobRow.end_date && new Date(jobRow.last_verified_at).getTime() >= Date.now() - 365 * 24 * 3600 * 1000;
  const answers = Object.fromEntries(BRIEF_QUESTIONS.map((q) => [q.key, b[q.key]])) as Record<BriefQuestionKey, string | null>;
  const readiness = briefReadiness({
    answers,
    ownerUserId: b.owner_user_id,
    nextAction: b.next_action,
    dueDate: b.due_date ? new Date(b.due_date) : null,
    suppression: { suppressed: suppRows.length > 0, reasons: suppRows.map((s) => s.reason) },
    stillInRole: verifiedRecently ? { ok: true } : { ok: false, code: "champion_not_verified", message: BRIEF_WORDS.readiness.champion_not_verified },
  });
  const ownerName = b.owner_user_id ? (users.find((u) => u.id === b.owner_user_id)?.display_name ?? "a teammate") : null;
  return {
    id: b.id,
    leadId: b.lead_id,
    status: b.status,
    stale: stale.data?.stale ?? false,
    account: { id: b.lead.account_id, name: b.lead.account.canonical_name },
    champion: { id: b.champion_id, personId: b.lead.champion.person_id, name: b.lead.champion.person.full_name, title: jobRow?.title ?? null },
    answers,
    pathType: b.path_type,
    ownerUserId: b.owner_user_id,
    ownerName,
    nextAction: b.next_action,
    dueDate: b.due_date,
    triggerClaimId: b.trigger_claim_id,
    readyOn: formatDate(b.ready_at),
    readyBy: b.ready_by ? (users.find((u) => u.id === b.ready_by)?.display_name ?? "a teammate") : null,
    citedClaimIds: b.cited_claim_ids,
    suggestedCitedClaimIds: pre?.prefill.citedClaimIds ?? [],
    readiness,
    markdown: renderBriefMarkdown({ championName: b.lead.champion.person.full_name, championTitle: jobRow?.title ?? null, agencyName: b.lead.account.canonical_name, ownerName, nextAction: b.next_action, dueDate: formatDate(b.due_date), statusWord: BRIEF_WORDS.status[b.status], answers }),
    owners: users.filter((u) => u.active).map((u) => ({ value: u.id, title: u.display_name ?? u.email })),
    canReady: user.tokenRole === "approver" || user.tokenRole === "admin",
  };
});
