import "server-only";
import { z } from "zod";
import type { createAdminClient } from "@/shared/supabase/admin";
import { isTrackedAccountKind } from "@/shared/tracked-kinds";
import { selectAll, selectIn } from "@/shared/paging";
import {
  jobCheckFact,
  jobNeedsCheck,
  suggestContactStatus,
  type AnyContactStatus,
  type RuleStatus,
  type StatusFact,
  type StatusJob,
  type StatusSkip,
  type StatusSuggestion,
} from "../rules/contact-status-rule";

/**
 * Contact status from accepted data (S-local-96): loads every person × account with a live person_role or
 * appearance fact, their current job, contact row, review history and blocks, runs `suggestContactStatus` and lists
 * what the Auto-accept job would set, MQL accounts first: a Verified DJI dock, then open DJI dock suggestions, then
 * the rest in a rotating order (the start moves every 10 minutes, so a capped run never takes the same tail first).
 * Reads only (service role); the job writes as the Auto-accept user.
 */

type Db = ReturnType<typeof createAdminClient>;

export type ContactStatusPlanItem = {
  accountId: string;
  accountName: string;
  countryCode: string | null;
  agencyType: string | null;
  personId: string;
  personName: string;
  championId: string | null;
  currentStatus: AnyContactStatus | null;
  currentOrigin: "manual" | "ai" | "rule" | null;
  employmentId: string;
  jobTitle: string | null;
  lastVerifiedAt: string | null;
  suggestion: Extract<StatusSuggestion, { status: RuleStatus }>;
  /** The basis fact's own title or summary (the words the rule read). */
  basisWords: string;
  basisConfidence: string;
  /** The job check the job would make after setting the status (null = the job is checked recently, or no fact is dated recently enough). */
  jobCheck: { claimId: string; day: string } | null;
  jobNeedsCheck: boolean;
  djiVerified: boolean;
  djiOpen: boolean;
};

export type ContactStatusPlan = {
  items: ContactStatusPlanItem[];
  skipped: Partial<Record<StatusSkip, number>>;
  /** Person × account pairs looked at (a live person_role / appearance fact at the account). */
  pairs: number;
};

const claimRow = z.object({
  id: z.uuid(),
  claim_type: z.enum(["person_role", "appearance"]),
  confidence: z.string().nullable(),
  confidence_override: z.string().nullable(),
  value: z.record(z.string(), z.unknown()).nullable(),
  event_date: z.string().nullable(),
  subject_person_id: z.uuid(),
  subject_account_id: z.uuid(),
});
const jobRow = z.object({ id: z.uuid(), person_id: z.uuid(), account_id: z.uuid(), end_date: z.string().nullable(), start_date: z.string().nullable(), last_verified_at: z.string().nullable(), title: z.string().nullable(), title_native: z.string().nullable() });
const champRow = z.object({ id: z.uuid(), person_id: z.uuid(), agency_account_id: z.uuid(), employment_id: z.uuid().nullable(), contact_status: z.string().nullable(), contact_status_origin: z.string().nullable() });

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const key = (p: string, a: string) => `${p}|${a}`;
const isDji = (v: unknown): boolean => {
  const s = typeof v === "string" ? v : typeof v === "object" && v !== null ? String((v as { vendor?: unknown }).vendor ?? "") : "";
  return s.trim().toLowerCase().split(/\s+/)[0] === "dji";
};

/** The job lead_gate reads: the contact's own employment row, else the person's job at the account (ongoing first, latest start). */
function pickJob(jobs: z.infer<typeof jobRow>[], championEmploymentId: string | null) {
  if (championEmploymentId) {
    const own = jobs.find((j) => j.id === championEmploymentId);
    if (own) return own;
  }
  return [...jobs].sort((a, b) => (a.end_date === null ? 0 : 1) - (b.end_date === null ? 0 : 1) || (b.start_date ?? "").localeCompare(a.start_date ?? ""))[0] ?? null;
}

/** A fact a dry run would add first (the event-talk step, S-local-97), for the forecast. */
export type SimulatedFact = { personId: string; accountId: string; fact: StatusFact };

export async function planContactStatuses(
  admin: Db,
  opts: { now: Date; country?: string | null; first?: readonly string[]; simulated?: readonly SimulatedFact[] },
): Promise<ContactStatusPlan> {
  const now = opts.now;
  const stored = z.array(claimRow).parse(
    await selectAll(
      (from, to) =>
        admin
          .from("claim")
          .select("id, claim_type, confidence, confidence_override, value, event_date, subject_person_id, subject_account_id")
          .in("claim_type", ["person_role", "appearance"])
          .neq("status", "archived")
          .not("subject_person_id", "is", null)
          .not("subject_account_id", "is", null)
          .order("id")
          .range(from, to),
      { cap: 100_000, what: "person facts" },
    ),
  );
  const simulated = opts.simulated ?? [];
  // Simulated facts take part through a stand-in claim row (value only; their StatusFact is used as given).
  const claims = [
    ...stored,
    ...simulated.map((s) => ({
      id: s.fact.claimId,
      claim_type: s.fact.type,
      confidence: s.fact.confidence,
      confidence_override: null,
      value: (s.fact.type === "appearance" ? { summary: s.fact.summary ?? "" } : { roleTitle: s.fact.roleTitle ?? "" }) as Record<string, unknown>,
      event_date: null,
      subject_person_id: s.personId,
      subject_account_id: s.accountId,
    })),
  ];
  if (!claims.length) return { items: [], skipped: {}, pairs: 0 };
  const simulatedById = new Map(simulated.map((s) => [s.fact.claimId, s.fact]));

  const accountIds = [...new Set(claims.map((c) => c.subject_account_id))];
  const personIds = [...new Set(claims.map((c) => c.subject_person_id))];
  const claimIds = stored.map((c) => c.id);

  const [accounts, profiles, persons, jobs, champions, evidence, blocks] = await Promise.all([
    selectIn(accountIds, (chunk, from, to) => admin.from("account").select("id, canonical_name, country_code, merged_into_id, kind").in("id", chunk).order("id").range(from, to), { what: "accounts" }),
    selectIn(accountIds, (chunk, from, to) => admin.from("account_dfr_profile").select("account_id, agency_type").in("account_id", chunk).order("account_id").range(from, to), { what: "profiles" }),
    selectIn(personIds, (chunk, from, to) => admin.from("person").select("id, full_name, merged_into_id").in("id", chunk).order("id").range(from, to), { what: "people" }),
    selectIn(personIds, (chunk, from, to) => admin.from("employment").select("id, person_id, account_id, end_date, start_date, last_verified_at, title, title_native").in("person_id", chunk).order("id").range(from, to), { what: "jobs" }),
    selectIn(personIds, (chunk, from, to) => admin.from("champion").select("id, person_id, agency_account_id, employment_id, contact_status, contact_status_origin").eq("program", "dfr").in("person_id", chunk).order("id").range(from, to), { what: "contacts" }),
    selectIn(claimIds, (chunk, from, to) => admin.from("claim_evidence").select("id, claim_id, source_item_id, quote").eq("stance", "supports").in("claim_id", chunk).order("id").range(from, to), { what: "proofs" }),
    selectIn(personIds, (chunk, from, to) => admin.from("block_list").select("id, person_id").is("undone_at", null).in("person_id", chunk).order("id").range(from, to), { what: "blocks" }),
  ]);
  // A talk fact (S-local-97) is dated by its event edition when its words state no date.
  const talks = await selectIn(claimIds, (chunk, from, to) => admin.from("event_appearance").select("id, evidence_claim_id, edition_id").in("evidence_claim_id", chunk).order("id").range(from, to), { what: "event talks" });
  const talkEditions = await selectIn([...new Set(talks.map((t) => t.edition_id))], (chunk, from, to) => admin.from("event_edition").select("id, start_date, year").in("id", chunk).order("id").range(from, to), { what: "editions" });
  const editionDayOf = new Map(talkEditions.map((e) => [e.id, e.start_date ?? (e.year ? `${e.year}-01-01` : null)]));
  const talkDay = new Map(talks.map((t) => [t.evidence_claim_id ?? "", editionDayOf.get(t.edition_id) ?? null]));
  const itemIds = [...new Set(evidence.map((e) => e.source_item_id))];
  const items = await selectIn(itemIds, (chunk, from, to) => admin.from("source_item").select("id, publish_date").in("id", chunk).order("id").range(from, to), { what: "proof pages" });
  const publish = new Map(items.map((i) => [i.id, i.publish_date]));
  const newestPage = new Map<string, string>();
  const quotes = new Map<string, string[]>();
  for (const e of evidence) {
    quotes.set(e.claim_id, [...(quotes.get(e.claim_id) ?? []), e.quote]);
    const d = publish.get(e.source_item_id);
    if (!d) continue;
    const prev = newestPage.get(e.claim_id);
    if (!prev || d > prev) newestPage.set(e.claim_id, d);
  }

  const champs = z.array(champRow).parse(champions);
  const championIds = champs.map((c) => c.id);
  const reviews = await selectIn(championIds, (chunk, from, to) => admin.from("auto_accept_item_review").select("id, ref_id").eq("kind", "contact_status").in("ref_id", chunk).order("id").range(from, to), { what: "reviews" });
  const reviewed = new Set(reviews.map((r) => r.ref_id));

  // Tracked accounts only: a vendor, integrator or other partner company is never a contact here (spot-check 19 Nov
  // 2026); private security companies are tracked accounts (S-local-102).
  const accountById = new Map(accounts.filter((a) => !a.merged_into_id && isTrackedAccountKind(a.kind)).map((a) => [a.id, a]));
  const typeOf = new Map(profiles.map((p) => [p.account_id, p.agency_type]));
  const personById = new Map(persons.filter((p) => !p.merged_into_id).map((p) => [p.id, p]));
  const blocked = new Set(blocks.map((b) => b.person_id).filter((p): p is string => !!p));
  const jobsByPair = new Map<string, z.infer<typeof jobRow>[]>();
  for (const j of z.array(jobRow).parse(jobs)) jobsByPair.set(key(j.person_id, j.account_id), [...(jobsByPair.get(key(j.person_id, j.account_id)) ?? []), j]);
  const champByPair = new Map(champs.map((c) => [key(c.person_id, c.agency_account_id), c]));
  const factsByPair = new Map<string, StatusFact[]>();
  const claimById = new Map(claims.map((c) => [c.id, c]));
  for (const c of claims) {
    const page = newestPage.get(c.id) ?? null;
    const sim = simulatedById.get(c.id);
    const f: StatusFact = sim ?? {
      claimId: c.id,
      type: c.claim_type,
      confidence: c.confidence_override ?? c.confidence ?? "",
      live: true,
      roleTitle: str(c.value?.roleTitle),
      championRole: str(c.value?.championRole),
      summary: str(c.value?.summary),
      date: c.event_date ?? talkDay.get(c.id) ?? page,
      checkDate: page ?? c.event_date,
      quotes: quotes.get(c.id) ?? [],
    };
    const k = key(c.subject_person_id, c.subject_account_id);
    factsByPair.set(k, [...(factsByPair.get(k) ?? []), f]);
  }

  const country = opts.country?.trim().toUpperCase() || null;
  const skipped: Partial<Record<StatusSkip, number>> = {};
  const out: ContactStatusPlanItem[] = [];
  let pairs = 0;
  for (const [k, facts] of factsByPair) {
    const [personId = "", accountId = ""] = k.split("|");
    const account = accountById.get(accountId);
    const person = personById.get(personId);
    if (!account || !person) continue;
    if (country && account.country_code !== country) continue;
    pairs += 1;
    const ch = champByPair.get(k) ?? null;
    const job = pickJob(jobsByPair.get(k) ?? [], ch?.employment_id ?? null);
    const statusJob: StatusJob | null = job ? { employmentId: job.id, endDate: job.end_date, lastVerifiedAt: job.last_verified_at, title: job.title ?? job.title_native } : null;
    const s = suggestContactStatus({
      facts,
      job: statusJob,
      account: { agencyType: typeOf.get(accountId) ?? null, name: account.canonical_name, countryCode: account.country_code },
      current: ch
        ? {
            status: (ch.contact_status as AnyContactStatus | null) ?? null,
            origin: (ch.contact_status_origin as "manual" | "ai" | "rule" | null) ?? null,
            reviewedByPerson: reviewed.has(ch.id),
          }
        : null,
      personBlocked: blocked.has(personId),
      now,
    });
    if (s.status === null || !job) {
      if (s.status === null) skipped[s.why] = (skipped[s.why] ?? 0) + 1;
      continue;
    }
    const basis = claimById.get(s.basisClaimId);
    out.push({
      accountId,
      accountName: account.canonical_name,
      countryCode: account.country_code,
      agencyType: typeOf.get(accountId) ?? null,
      personId,
      personName: person.full_name,
      championId: ch?.id ?? null,
      currentStatus: (ch?.contact_status as AnyContactStatus | null) ?? null,
      currentOrigin: (ch?.contact_status_origin as "manual" | "ai" | "rule" | null) ?? null,
      employmentId: job.id,
      jobTitle: job.title ?? job.title_native,
      lastVerifiedAt: job.last_verified_at,
      suggestion: s,
      basisWords: str(basis?.value?.roleTitle) ?? str(basis?.value?.summary) ?? "",
      basisConfidence: basis ? (basis.confidence_override ?? basis.confidence ?? "") : "",
      jobCheck: jobNeedsCheck(job.last_verified_at, now) ? jobCheckFact(facts, now) : null,
      jobNeedsCheck: jobNeedsCheck(job.last_verified_at, now),
      djiVerified: false,
      djiOpen: false,
    });
  }

  // MQLs first: accounts with a Verified DJI dock, then open DJI dock suggestions.
  const planned = [...new Set(out.map((i) => i.accountId))];
  const [docks, open] = await Promise.all([
    selectIn(planned, (chunk, from, to) => admin.from("claim").select("id, subject_account_id, value, confidence, confidence_override").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", chunk).order("id").range(from, to), { what: "docks" }),
    selectIn(planned, (chunk, from, to) => admin.from("research_answer").select("id, account_id, value").eq("status", "proposed").eq("question", "dock").eq("field", "vendor").in("account_id", chunk).order("id").range(from, to), { what: "open dock suggestions" }),
  ]);
  const djiVerified = new Set(docks.filter((d) => (d.confidence_override ?? d.confidence) === "verified" && isDji(d.value)).map((d) => d.subject_account_id).filter((a): a is string => !!a));
  const djiOpen = new Set(open.filter((r) => isDji(r.value)).map((r) => r.account_id).filter((a): a is string => !!a));
  for (const i of out) {
    i.djiVerified = djiVerified.has(i.accountId);
    i.djiOpen = djiOpen.has(i.accountId);
  }
  const first = new Set(opts.first ?? []);
  const band = (i: ContactStatusPlanItem) => (first.has(i.accountId) ? 0 : i.djiVerified ? 1 : i.djiOpen ? 2 : 3);
  out.sort((a, b) => band(a) - band(b) || a.accountId.localeCompare(b.accountId) || a.personId.localeCompare(b.personId));
  const rest = out.filter((i) => band(i) === 3);
  if (rest.length) {
    const head = out.filter((i) => band(i) < 3);
    const offset = Math.floor(now.getTime() / 600_000) % rest.length;
    return { items: [...head, ...rest.slice(offset), ...rest.slice(0, offset)], skipped, pairs };
  }
  return { items: out, skipped, pairs };
}
