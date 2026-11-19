import "server-only";
import { z } from "zod";
import { CLAIM_TYPES, factSentence, type ClaimType, type DfrStage, type DatePrecision } from "@/modules/claims";
import type { Db } from "../db";

/**
 * Accepted facts as the AI text steps see them (V7-10). A claim exists only
 * once a person accepted it; archived claims and claims whose sources
 * disagree are left out (never a basis for words). Read-only.
 */
export type AcceptedFact = {
  id: string;
  claimType: string;
  accountId: string | null;
  personId: string | null;
  personName: string | null;
  /** One plain line: the fact sentence, how sure, and its best quote. */
  line: string;
  /** Known date (stated, else seen), ISO day. */
  knownDate: string | null;
  /** What changes the cached text: id + updated_at + confidence. */
  stamp: string;
};

const EVIDENCE_WORD: Record<string, string> = { verified: "Verified", likely: "Likely", single_weak_source: "Single weak source" };
const USABLE = ["verified", "likely", "single_weak_source"];

const claimRow = z.object({
  id: z.uuid(),
  claim_type: z.string(),
  subject_account_id: z.uuid().nullable(),
  subject_person_id: z.uuid().nullable(),
  value: z.unknown(),
  stage: z.string().nullable(),
  confidence: z.string(),
  confidence_override: z.string().nullable(),
  updated_at: z.string(),
  claim_evidence: z.array(z.object({ quote: z.string(), quote_translation: z.string().nullable(), stance: z.string(), source_item_id: z.uuid().nullable().optional() })),
});

const COLUMNS = "id, claim_type, subject_account_id, subject_person_id, value, stage, confidence, confidence_override, updated_at, claim_evidence(quote, quote_translation, stance, source_item_id)";

function short(s: string, n: number): string {
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

async function toFacts(db: Db, rows: z.infer<typeof claimRow>[], accountNames: Map<string, string>): Promise<AcceptedFact[]> {
  const usable = rows.filter((r) => USABLE.includes(r.confidence_override ?? r.confidence));
  if (usable.length === 0) return [];
  const ids = usable.map((r) => r.id);
  const personIds = [...new Set(usable.map((r) => r.subject_person_id).filter((x): x is string => !!x))];
  // CRM calls and notes (S-local-82): the page reader may read them, but their quotes never go into another prompt.
  const evidenceItems = [...new Set(usable.flatMap((r) => r.claim_evidence.map((e) => e.source_item_id).filter((x): x is string => !!x)))];
  const [dates, people, crm] = await Promise.all([
    db.from("v_claim_dates").select("claim_id, known_date, event_date").in("claim_id", ids),
    personIds.length ? db.from("person").select("id, full_name").in("id", personIds) : Promise.resolve({ data: [], error: null }),
    evidenceItems.length ? db.from("source_item").select("id").in("id", evidenceItems.slice(0, 1000)).in("capture_kind", ["crm", "crm_call", "crm_note"]) : Promise.resolve({ data: [], error: null }),
  ]);
  if (crm.error) throw new Error(`CRM items: ${crm.error.message}`);
  const crmItems = new Set((crm.data ?? []).map((c) => c.id));
  if (dates.error) throw new Error(`fact dates: ${dates.error.message}`);
  if (people.error) throw new Error(`people: ${people.error.message}`);
  const known = new Map((dates.data ?? []).map((d) => [d.claim_id ?? "", d.known_date]));
  const stated = new Set((dates.data ?? []).filter((d) => d.event_date).map((d) => d.claim_id ?? ""));
  const names = new Map((people.data ?? []).map((p) => [p.id, p.full_name]));
  return usable.map((r) => {
    const conf = r.confidence_override ?? r.confidence;
    const personName = r.subject_person_id ? (names.get(r.subject_person_id) ?? null) : null;
    const value = z.record(z.string(), z.unknown()).catch({}).parse(r.value ?? {});
    const isType = (CLAIM_TYPES as readonly string[]).includes(r.claim_type);
    const accountName = r.subject_account_id ? (accountNames.get(r.subject_account_id) ?? null) : null;
    const sentence = isType
      ? factSentence({
          claimType: r.claim_type as ClaimType,
          // A person's fact reads about the person ("Jane Doe is head of drones at …").
          accountName: r.claim_type === "person_role" || r.claim_type === "appearance" ? null : accountName,
          personName,
          stage: (r.stage as DfrStage | null) ?? null,
          eventDate: null,
          datePrecision: null as DatePrecision | null,
          value,
        })
      : `${accountName ?? personName ?? "This organisation"}: a ${r.claim_type.replace(/_/g, " ")} fact.`;
    const ev = r.claim_evidence.find((e) => e.stance === "supports" && !(e.source_item_id && crmItems.has(e.source_item_id)));
    const quote = ev ? short(ev.quote_translation ?? ev.quote, 240) : null;
    const who = personName && !sentence.includes(personName) ? ` (about ${personName})` : "";
    const atWhere = accountName && (r.claim_type === "person_role" || r.claim_type === "appearance") ? ` At ${accountName}.` : "";
    const k = known.get(r.id) ?? null;
    // S-local-12: a date is "stated" only with the page's own words; otherwise it is when a page was seen.
    const dateWord = k ? (stated.has(r.id) ? ` Date stated in the source: ${k.slice(0, 10)}.` : ` Date: only seen on a page from ${k.slice(0, 10)} (not when it happened).`) : " No date.";
    return {
      id: r.id,
      claimType: r.claim_type,
      accountId: r.subject_account_id,
      personId: r.subject_person_id,
      personName,
      line: `${sentence.replace(/\s+/g, " ").trim()}${who}${atWhere}${dateWord} Evidence: ${EVIDENCE_WORD[conf] ?? conf}.${quote ? ` Quote: "${quote}"` : ""}`,
      knownDate: k,
      stamp: `${r.id}:${r.updated_at}:${conf}`,
    };
  });
}

/** Newest first by known date (undated last), capped. */
function newestFirst(facts: AcceptedFact[], cap: number): AcceptedFact[] {
  return [...facts].sort((a, b) => (b.knownDate ?? "").localeCompare(a.knownDate ?? "") || a.id.localeCompare(b.id)).slice(0, cap);
}

async function accountNameMap(db: Db, ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await db.from("account").select("id, canonical_name").in("id", ids);
  if (error) throw new Error(`accounts: ${error.message}`);
  return new Map((data ?? []).map((a) => [a.id, a.canonical_name]));
}

/** Accepted facts about an account (its people's role facts included). */
export async function accountFacts(db: Db, accountId: string, cap = 40): Promise<AcceptedFact[]> {
  const { data, error } = await db.from("claim").select(COLUMNS).eq("subject_account_id", accountId).neq("status", "archived").limit(300);
  if (error) throw new Error(`facts: ${error.message}`);
  const rows = z.array(claimRow).parse(data);
  return newestFirst(await toFacts(db, rows, await accountNameMap(db, [accountId])), cap);
}

/** Accepted facts about a person (any account). */
export async function personFacts(db: Db, personId: string, cap = 25): Promise<AcceptedFact[]> {
  const { data, error } = await db.from("claim").select(COLUMNS).eq("subject_person_id", personId).neq("status", "archived").limit(200);
  if (error) throw new Error(`facts: ${error.message}`);
  const rows = z.array(claimRow).parse(data);
  const accts = [...new Set(rows.map((r) => r.subject_account_id).filter((x): x is string => !!x))];
  return newestFirst(await toFacts(db, rows, await accountNameMap(db, accts)), cap);
}

/** Accepted facts by id (a signal's own fact). */
export async function factsById(db: Db, ids: string[]): Promise<AcceptedFact[]> {
  if (ids.length === 0) return [];
  const { data, error } = await db.from("claim").select(COLUMNS).in("id", ids).neq("status", "archived");
  if (error) throw new Error(`facts: ${error.message}`);
  const rows = z.array(claimRow).parse(data);
  const accts = [...new Set(rows.map((r) => r.subject_account_id).filter((x): x is string => !!x))];
  return toFacts(db, rows, await accountNameMap(db, accts));
}

/** Which of these claim ids are still live (not archived) — a cached text citing a gone fact is not shown. */
export async function liveClaimIds(db: Db, ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const { data, error } = await db.from("claim").select("id").in("id", ids).neq("status", "archived");
  if (error) throw new Error(`facts: ${error.message}`);
  return new Set((data ?? []).map((r) => r.id));
}
