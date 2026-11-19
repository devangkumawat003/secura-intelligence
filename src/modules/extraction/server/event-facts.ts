import "server-only";
import { z } from "zod";
import type { createAdminClient } from "@/shared/supabase/admin";
import { selectAll, selectIn } from "@/shared/paging";
import { checkQuote } from "../rules/quote-check";
import { planEventFact, TALK_VERIFIED_REASON, type EventFactSkip } from "../rules/event-fact-rule";
import { readSnapshot } from "./db";
import type { SimulatedFact } from "./contact-status-plan";

/**
 * Facts from kept event talks (S-local-97; rule `rules/event-fact-rule.ts`). `planEventFacts` reads (service role)
 * and lists what the Auto-accept job would write; `writeEventFact` writes one, signed in as the Auto-accept user in
 * the account's batch, through the review screen's own path: `propose_answer` (origin import, the research row the
 * event loader kept) → `createFactFromProofWith` (create_claim → add_evidence → set_claim_date) → `decide_answer`
 * accepted. So the fact sits under Added automatically with Keep / Undo, and an undone one is never proposed again.
 * A talk fact that is only Likely gets the owner's 18 Nov thought-leadership rule as an audited override
 * (`set_confidence_override`, reason `TALK_VERIFIED_REASON`), only on a fact this write created.
 */

type Db = ReturnType<typeof createAdminClient>;

export type EventFactItem = {
  appearanceId: string;
  personId: string;
  personName: string;
  accountId: string;
  accountName: string;
  countryCode: string | null;
  role: string;
  sourceItemId: string;
  pageTier: string;
  pagePublishDate: string | null;
  words: string;
  quoteStart: number;
  quoteEnd: number;
  /** ~30 characters around the words on the saved page, so the proof is found again (R1). */
  prefix: string;
  suffix: string;
  editionDay: string;
  talk: { summary: string } | null;
  title: { roleTitle: string; phrase: string; deputy: boolean } | null;
  date: { eventDate: string; precision: "day" | "month" | "year"; words: string } | null;
  djiVerified: boolean;
  djiOpen: boolean;
};

export type EventFactPlanResult = { items: EventFactItem[]; skipped: Partial<Record<EventFactSkip | "blocked" | "decided_before", number>>; looked: number };

const appRow = z.object({
  id: z.uuid(),
  person_id: z.uuid(),
  edition_id: z.uuid(),
  role: z.string(),
  topic: z.string().nullable(),
  words: z.string().nullable(),
  source_item_id: z.uuid().nullable(),
  review_status: z.string(),
  evidence_claim_id: z.uuid().nullable(),
});

const isDji = (v: unknown): boolean => {
  const s = typeof v === "string" ? v : typeof v === "object" && v !== null ? String((v as { vendor?: unknown }).vendor ?? "") : "";
  return s.trim().toLowerCase().split(/\s+/)[0] === "dji";
};

/** The group key of an event-talk answer: one per appearance and kind, so a decided one is never proposed again. */
export const eventGroupKey = (appearanceId: string, kind: "talk" | "title") => `event:${appearanceId}:${kind}`;

export async function planEventFacts(admin: Db, opts: { now: Date; country?: string | null }): Promise<EventFactPlanResult> {
  const now = opts.now;
  const apps = z.array(appRow).parse(
    await selectAll(
      (from, to) =>
        admin
          .from("event_appearance")
          .select("id, person_id, edition_id, role, topic, words, source_item_id, review_status, evidence_claim_id")
          .eq("review_status", "kept")
          .in("role", ["speaker", "panellist"])
          .not("source_item_id", "is", null)
          .is("evidence_claim_id", null)
          .order("id")
          .range(from, to),
      { cap: 100_000, what: "event appearances" },
    ),
  );
  const skipped: EventFactPlanResult["skipped"] = {};
  const skip = (why: keyof EventFactPlanResult["skipped"]) => (skipped[why] = (skipped[why] ?? 0) + 1);
  if (!apps.length) return { items: [], skipped, looked: 0 };

  const personIds = [...new Set(apps.map((a) => a.person_id))];
  const editionIds = [...new Set(apps.map((a) => a.edition_id))];
  const itemIds = [...new Set(apps.map((a) => a.source_item_id).filter((x): x is string => !!x))];
  const [persons, jobs, editions, items, blocks, decided] = await Promise.all([
    selectIn(personIds, (c, f, t) => admin.from("person").select("id, full_name, native_name, merged_into_id").in("id", c).order("id").range(f, t), { what: "people" }),
    selectIn(personIds, (c, f, t) => admin.from("employment").select("id, person_id, account_id, start_date, end_date").in("person_id", c).order("id").range(f, t), { what: "jobs" }),
    selectIn(editionIds, (c, f, t) => admin.from("event_edition").select("id, start_date, year, edition_label, city, series_id").in("id", c).order("id").range(f, t), { what: "editions" }),
    selectIn(itemIds, (c, f, t) => admin.from("source_item").select("id, snapshot_path, tier, publish_date").in("id", c).order("id").range(f, t), { what: "pages" }),
    selectIn(personIds, (c, f, t) => admin.from("block_list").select("id, person_id").is("undone_at", null).in("person_id", c).order("id").range(f, t), { what: "blocks" }),
    selectAll((f, t) => admin.from("research_answer").select("id, group_key").like("group_key", "event:%").order("id").range(f, t), { cap: 100_000, what: "event answers" }),
  ]);
  const seriesIds = [...new Set(editions.map((e) => e.series_id).filter((x): x is string => !!x))];
  const series = await selectIn(seriesIds, (c, f, t) => admin.from("event_series").select("id, name").in("id", c).order("id").range(f, t), { what: "series" });
  const seriesName = new Map(series.map((s) => [s.id, s.name]));
  const editionById = new Map(editions.map((e) => [e.id, e]));
  const personById = new Map(persons.filter((p) => !p.merged_into_id).map((p) => [p.id, p]));
  const pageById = new Map(items.map((i) => [i.id, i]));
  const blocked = new Set(blocks.map((b) => b.person_id).filter((p): p is string => !!p));
  const done = new Set(decided.map((r) => (r.group_key ?? "").split(":")[1]).filter(Boolean));
  const jobsByPerson = new Map<string, typeof jobs>();
  for (const j of jobs) jobsByPerson.set(j.person_id, [...(jobsByPerson.get(j.person_id) ?? []), j]);
  const accountIds = [...new Set(jobs.map((j) => j.account_id))];
  const [accounts, profiles] = await Promise.all([
    selectIn(accountIds, (c, f, t) => admin.from("account").select("id, canonical_name, country_code, merged_into_id, kind").in("id", c).order("id").range(f, t), { what: "accounts" }),
    selectIn(accountIds, (c, f, t) => admin.from("account_dfr_profile").select("account_id, agency_type").in("account_id", c).order("account_id").range(f, t), { what: "profiles" }),
  ]);
  const accountById = new Map(accounts.filter((a) => !a.merged_into_id).map((a) => [a.id, a]));
  const typeOf = new Map(profiles.map((p) => [p.account_id, p.agency_type]));
  const country = opts.country?.trim().toUpperCase() || null;

  const texts = new Map<string, string | null>();
  const textOf = async (id: string) => {
    if (!texts.has(id)) texts.set(id, await readSnapshot(admin, pageById.get(id)?.snapshot_path ?? null)); // a missing snapshot reads as null (the plan skips it)
    return texts.get(id) ?? null;
  };

  const out: EventFactItem[] = [];
  for (const a of apps) {
    if (done.has(a.id)) {
      skip("decided_before");
      continue;
    }
    const person = personById.get(a.person_id);
    const edition = editionById.get(a.edition_id);
    if (!person || !edition) continue;
    if (blocked.has(a.person_id)) {
      skip("blocked");
      continue;
    }
    const personJobs = (jobsByPerson.get(a.person_id) ?? []).filter((j) => accountById.has(j.account_id));
    const current = personJobs.filter((j) => !j.end_date || Date.parse(`${j.end_date}T00:00:00Z`) > now.getTime());
    const onlyAccount = [...new Set(current.map((j) => j.account_id))];
    const acc = onlyAccount.length === 1 ? accountById.get(onlyAccount[0] ?? "") : undefined;
    if (country && acc && acc.country_code !== country) continue;
    const pageText = acc && a.source_item_id ? await textOf(a.source_item_id) : null;
    const plan = planEventFact({
      appearance: { id: a.id, role: a.role, reviewStatus: a.review_status, topic: a.topic, words: a.words, sourceItemId: a.source_item_id, evidenceClaimId: a.evidence_claim_id },
      edition: { startDate: edition.start_date, year: edition.year, label: edition.edition_label, city: edition.city, seriesName: edition.series_id ? (seriesName.get(edition.series_id) ?? null) : null },
      person: { fullName: person.full_name, nativeName: person.native_name },
      jobs: current.map((j) => ({ accountId: j.account_id, startDate: j.start_date, endDate: j.end_date })),
      account: acc ? { id: acc.id, name: acc.canonical_name, countryCode: acc.country_code, agencyType: typeOf.get(acc.id) ?? null, isAgency: acc.kind === "agency" } : null,
      pageText,
      now,
    });
    if (!plan.ok) {
      skip(plan.why);
      continue;
    }
    const account = accountById.get(plan.accountId);
    const hit = pageText && a.words ? checkQuote({ pageText, quote: a.words }) : null;
    if (!account || !a.source_item_id || !a.words || !hit?.found) continue;
    const page = pageById.get(a.source_item_id);
    out.push({
      appearanceId: a.id,
      personId: a.person_id,
      personName: person.full_name,
      accountId: account.id,
      accountName: account.canonical_name,
      countryCode: account.country_code,
      role: a.role,
      sourceItemId: a.source_item_id,
      pageTier: page?.tier ?? "strong",
      pagePublishDate: page?.publish_date ?? null,
      words: a.words,
      quoteStart: hit.start,
      quoteEnd: hit.end,
      prefix: pageText ? pageText.slice(Math.max(0, hit.start - 30), hit.start) : "",
      suffix: pageText ? pageText.slice(hit.end, hit.end + 30) : "",
      editionDay: plan.editionDay,
      talk: plan.talk,
      title: plan.title,
      date: plan.date,
      djiVerified: false,
      djiOpen: false,
    });
  }

  // MQL accounts first: a Verified DJI dock, then open DJI dock suggestions, then the rest in a rotating order.
  const planned = [...new Set(out.map((i) => i.accountId))];
  const [docks, open] = await Promise.all([
    selectIn(planned, (c, f, t) => admin.from("claim").select("id, subject_account_id, value, confidence, confidence_override").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", c).order("id").range(f, t), { what: "docks" }),
    selectIn(planned, (c, f, t) => admin.from("research_answer").select("id, account_id, value").eq("status", "proposed").eq("question", "dock").eq("field", "vendor").in("account_id", c).order("id").range(f, t), { what: "open dock suggestions" }),
  ]);
  const djiVerified = new Set(docks.filter((d) => (d.confidence_override ?? d.confidence) === "verified" && isDji(d.value)).map((d) => d.subject_account_id));
  const djiOpen = new Set(open.filter((r) => isDji(r.value)).map((r) => r.account_id));
  for (const i of out) {
    i.djiVerified = djiVerified.has(i.accountId);
    i.djiOpen = djiOpen.has(i.accountId);
  }
  const band = (i: EventFactItem) => (i.djiVerified ? 0 : i.djiOpen ? 1 : 2);
  out.sort((x, y) => band(x) - band(y) || x.accountId.localeCompare(y.accountId) || x.appearanceId.localeCompare(y.appearanceId));
  const head = out.filter((i) => band(i) < 2);
  const rest = out.filter((i) => band(i) === 2);
  const offset = rest.length ? Math.floor(now.getTime() / 600_000) % rest.length : 0;
  return { items: [...head, ...rest.slice(offset), ...rest.slice(0, offset)], skipped, looked: apps.length };
}

/** The bot's batch client, as the Auto-accept job holds it. */
type BatchDb = ReturnType<typeof createAdminClient>;

export type EventFactWrite = { kind: "talk" | "title"; ok: boolean; claimId?: string; verifiedByRule?: boolean; message?: string };

/** Write one planned event appearance's facts (talk and / or title) for its account's batch. */
export async function writeEventFact(b: BatchDb, item: EventFactItem): Promise<EventFactWrite[]> {
  const claims = await import("@/modules/claims/server");
  const results: EventFactWrite[] = [];
  let linked = false;
  const kinds: Array<"talk" | "title"> = [...(item.talk ? (["talk"] as const) : []), ...(item.title ? (["title"] as const) : [])];
  for (const kind of kinds) {
    const proposed = await b.rpc("propose_answer", {
      p_account_id: item.accountId,
      p_question: "people",
      p_field: kind === "talk" ? "proofType" : "role",
      p_value: kind === "talk" ? { proofType: "speaking", appearanceId: item.appearanceId } : { role: item.title?.roleTitle ?? "", appearanceId: item.appearanceId },
      p_words: item.words,
      p_source_item_id: item.sourceItemId,
      p_quote_start: item.quoteStart,
      p_quote_end: item.quoteEnd,
      p_origin: "import",
      p_person_id: item.personId,
      p_group_key: eventGroupKey(item.appearanceId, kind),
    });
    if (proposed.error) {
      results.push({ kind, ok: false, message: proposed.error.message });
      continue;
    }
    const answerId = proposed.data;
    if (!answerId) {
      results.push({ kind, ok: false, message: "decided before (rejected or undone)" });
      continue;
    }
    const created = await claims.createFactFromProofWith(b, {
      claimType: kind === "talk" ? "appearance" : "person_role",
      subjectAccountId: item.accountId,
      subjectPersonId: item.personId,
      stage: null,
      value: kind === "talk" ? { summary: item.talk?.summary ?? "" } : { roleTitle: item.title?.roleTitle ?? "", proofType: "speaking" },
      proof: { itemId: item.sourceItemId, quote: item.words, prefix: item.prefix, suffix: item.suffix },
      date: kind === "talk" && item.date ? { eventDate: item.date.eventDate, datePrecision: item.date.precision, words: item.date.words, itemId: item.sourceItemId } : null,
      origin: "import",
    });
    if (!created.ok) {
      results.push({ kind, ok: false, message: created.message });
      continue;
    }
    const decided = await b.rpc("decide_answer", { p_answer_id: answerId, p_status: "accepted", p_claim_id: created.claimId });
    if (decided.error) {
      results.push({ kind, ok: false, claimId: created.claimId, message: decided.error.message });
      continue;
    }
    let verifiedByRule = false;
    if (kind === "talk" && created.createdNew) {
      const { data: c, error } = await b.from("claim").select("confidence, confidence_override").eq("id", created.claimId).maybeSingle();
      if (error) throw new Error(`talk fact: ${error.message}`);
      if (c && (c.confidence_override ?? c.confidence) === "likely") {
        const o = await b.rpc("set_confidence_override", { p_claim_id: created.claimId, p_override: "verified", p_reason: TALK_VERIFIED_REASON });
        if (o.error) results.push({ kind, ok: false, claimId: created.claimId, message: `override: ${o.error.message}` });
        else verifiedByRule = true;
      }
    }
    if (!linked) {
      const l = await b.rpc("link_appearance_proof", { p_appearance_id: item.appearanceId, p_claim_id: created.claimId });
      if (!l.error) linked = true;
    }
    results.push({ kind, ok: true, claimId: created.claimId, verifiedByRule });
  }
  return results;
}

/** A page alone gives the fact its tier's label (rule 9.1): Primary → Verified, Strong → Likely, Weak → Single weak source. */
const tierLabel = (tier: string) => (tier === "primary" ? "verified" : tier === "strong" ? "likely" : "single_weak_source");

/**
 * What the planned event facts would be once written, for a dry run's contact-status forecast: a talk fact is
 * Verified (its page's Primary tier, or the thought-leadership override), a title fact carries its page's tier.
 */
export function simulatedFactsOf(items: readonly EventFactItem[]): SimulatedFact[] {
  const out: SimulatedFact[] = [];
  for (const i of items) {
    const checkDate = i.pagePublishDate ?? i.date?.eventDate ?? null;
    if (i.talk) {
      out.push({
        personId: i.personId,
        accountId: i.accountId,
        fact: { claimId: `sim:talk:${i.appearanceId}`, type: "appearance", confidence: "verified", live: true, summary: i.talk.summary, quotes: [i.words], date: i.date?.eventDate ?? i.editionDay, checkDate },
      });
    }
    if (i.title) {
      out.push({
        personId: i.personId,
        accountId: i.accountId,
        fact: { claimId: `sim:title:${i.appearanceId}`, type: "person_role", confidence: tierLabel(i.pageTier), live: true, roleTitle: i.title.roleTitle, quotes: [i.words], date: i.pagePublishDate, checkDate },
      });
    }
  }
  return out;
}
