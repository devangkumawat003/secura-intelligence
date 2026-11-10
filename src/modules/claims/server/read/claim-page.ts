import { unstable_rethrow } from "next/navigation";
import "server-only";
import { cache } from "react";
import { z } from "zod";
import { getCurrentAppUser, listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { CLAIM_TYPE_SPECS } from "../../rules/claim-types";
import { computeConfidence, DEFAULT_CONFIDENCE_PARAMS, type EvidenceInput } from "../../rules/confidence";
import { factSentence } from "../../rules/fact-words";
import { factWhen } from "../../rules/fact-when";
import {
  CLAIM_TYPES,
  CONFIDENCE_LABELS,
  DATE_PRECISIONS,
  DFR_STAGES,
  SOURCE_TIERS,
  STANCES,
  tierRank,
  type ClaimType,
} from "../../rules/vocab";
import { formatDate } from "./format";
import {
  CLAIM_STATUSES,
  type ClaimPageResult,
  type ClaimSummary,
  type EvidenceItem,
  type OriginGroup,
  type PageRef,
  type TeamMember,
} from "./types";

// Read side of the claim page (P5; FR-SIG-2..5, rules 9.1–9.4). Checks the
// session first and Zod-parses every row.

export const typeLabel = (t: ClaimType) => CLAIM_TYPE_SPECS[t].label;

const claimRowSchema = z.object({
  id: z.uuid(),
  claim_type: z.enum(CLAIM_TYPES),
  program: z.string(),
  subject_account_id: z.uuid().nullable(),
  subject_person_id: z.uuid().nullable(),
  value: z.unknown(),
  stage: z.enum(DFR_STAGES).nullable(),
  event_date: z.string().nullable(),
  date_precision: z.enum(DATE_PRECISIONS).nullable(),
  claim_key: z.string().nullable(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  confidence_rule_version: z.uuid().nullable(),
  disputed: z.boolean(),
  status: z.enum(CLAIM_STATUSES),
  owner_user_id: z.uuid().nullable(),
  next_action: z.string().nullable(),
  due_date: z.string().nullable(),
  created_at: z.string(),
  date_quote: z.string().nullable(),
  date_source_item_id: z.uuid().nullable(),
  locked_fields: z.array(z.string()).catch([]),
});
const CLAIM_COLUMNS =
  "id, claim_type, program, subject_account_id, subject_person_id, value, stage, event_date, date_precision, claim_key, confidence, confidence_override, confidence_rule_version, disputed, status, owner_user_id, next_action, due_date, created_at, date_quote, date_source_item_id, locked_fields";

const seenSchema = z.object({ seen_date: z.string().nullable(), seen_from_publish_date: z.boolean().nullable() });
const auditSchema = z.object({ actor_user_id: z.uuid().nullable(), reason: z.string().nullable(), at: z.string(), field: z.string().nullable() });

const itemSchema = z.object({
  id: z.uuid(),
  url: z.string(),
  title: z.string().nullable(),
  tier: z.enum(SOURCE_TIERS),
  origin_item_id: z.uuid().nullable(),
  derivation: z.enum(["copy", "translation", "summary"]).nullable(),
  publisher: z.string().nullable(),
  publish_date: z.string().nullable(),
  fetched_at: z.string(),
});

const evidenceRowSchema = z.object({
  id: z.uuid(),
  stance: z.enum(STANCES),
  quote: z.string(),
  quote_prefix: z.string().nullable(),
  quote_suffix: z.string().nullable(),
  quote_translation: z.string().nullable(),
  captured_via: z.enum(["manual", "ai_extract"]),
  captured_by: z.uuid().nullable(),
  created_at: z.string(),
  source_item: itemSchema,
});

const pageRef = (i: { id: string; title: string | null; url: string }): PageRef => ({
  id: i.id,
  title: i.title?.trim() || i.url,
  url: i.url,
});

/** Value fields for display: primitives only, camelCase keys turned into words. */
function valueFields(value: unknown): { fields: { key: string; value: string }[]; mergedInto: string | null } {
  const record = z.record(z.string(), z.unknown()).catch({}).parse(value ?? {});
  const mergedInto = z.uuid().safeParse(record.merged_into);
  const fields = Object.entries(record)
    .filter(([k, v]) => k !== "merged_into" && v !== null && v !== "" && ["string", "number", "boolean"].includes(typeof v))
    .map(([k, v]) => ({
      key: k.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase()),
      value: String(v),
    }));
  return { fields, mergedInto: mergedInto.success ? mergedInto.data : null };
}

function groupOrigins(rows: z.infer<typeof evidenceRowSchema>[], roots: Map<string, PageRef>): OriginGroup[] {
  const groups = new Map<string, OriginGroup>();
  for (const e of rows) {
    const item = e.source_item;
    const originId = item.origin_item_id ?? item.id;
    const g = groups.get(originId) ?? {
      originId,
      tier: item.tier,
      root: item.origin_item_id ? (roots.get(item.origin_item_id) ?? null) : pageRef(item),
      pages: [],
      quoteCount: 0,
    };
    if (tierRank(item.tier) > tierRank(g.tier)) g.tier = item.tier;
    if (!g.pages.some((p) => p.id === item.id)) g.pages.push(pageRef(item));
    g.quoteCount += 1;
    groups.set(originId, g);
  }
  return [...groups.values()].sort((a, b) => tierRank(b.tier) - tierRank(a.tier));
}

export const loadTeam = cache(async (): Promise<{ team: TeamMember[]; names: Map<string, string> }> => {
  try {
    const users = await listAppUsers();
    const team = users.filter((u) => u.active).map((u) => ({ id: u.id, name: u.display_name ?? u.email }));
    return { team, names: new Map(users.map((u) => [u.id, u.display_name ?? u.email])) };
  } catch (err) {
    unstable_rethrow(err); // let Next's redirect / request-time signals through
    // Names are decoration; the page still works.
    console.error("claims: could not load the team", err);
    return { team: [], names: new Map() };
  }
});

/** Everything the claim page shows. */
export const getClaimPage = cache(async (id: string): Promise<ClaimPageResult> => {
  const session = await requireUser();
  if (!z.uuid().safeParse(id).success) return { status: "not_found" };
  const supabase = await createClient();

  const { data, error } = await supabase.from("claim").select(CLAIM_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw new Error(`Could not load the claim: ${error.message}`);
  if (!data) return { status: "not_found" };
  const c = claimRowSchema.parse(data);

  const [evRes, accRes, personRes, ruleRes, dupRes, me, team, auditRes, seenRes, lockRes] = await Promise.all([
    supabase
      .from("claim_evidence")
      .select(
        "id, stance, quote, quote_prefix, quote_suffix, quote_translation, captured_via, captured_by, created_at, source_item(id, url, title, tier, origin_item_id, derivation, publisher, publish_date, fetched_at)",
      )
      .eq("claim_id", id)
      .order("created_at")
      .limit(500),
    c.subject_account_id
      ? supabase.from("account").select("id, canonical_name").eq("id", c.subject_account_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    c.subject_person_id
      ? supabase.from("person").select("id, full_name").eq("id", c.subject_person_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    c.confidence_rule_version
      ? supabase.from("rule_version").select("rule, version, valid_from, params").eq("id", c.confidence_rule_version).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    c.claim_key
      ? supabase
          .from("claim")
          .select("id, claim_type, value, stage, event_date, date_precision, confidence, confidence_override, disputed, status, claim_evidence(count)")
          .eq("claim_key", c.claim_key)
          .neq("id", id)
          .neq("status", "archived")
          .order("created_at")
          .limit(20)
      : Promise.resolve({ data: [], error: null }),
    getCurrentAppUser(),
    loadTeam(),
    c.confidence_override
      ? supabase
          .from("audit_log")
          .select("actor_user_id, reason, at")
          .eq("entity_table", "claim")
          .eq("entity_id", id)
          .eq("field", "confidence_override")
          .order("at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    supabase.from("v_claim_dates").select("seen_date, seen_from_publish_date").eq("claim_id", id).maybeSingle(),
    c.locked_fields.length > 0
      ? supabase
          .from("audit_log")
          .select("actor_user_id, reason, at, field")
          .eq("entity_table", "claim")
          .eq("entity_id", id)
          .in("field", ["fields", "event_date"])
          .eq("actor_source", "ui")
          .order("at", { ascending: false })
          .limit(20)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (seenRes.error) throw new Error(`Could not load when this fact was seen: ${seenRes.error.message}`);
  const seen = seenRes.data ? seenSchema.parse(seenRes.data) : null;
  // "Set by hand by X": decoration only; a viewer without audit access sees no line.
  const lockAudit = lockRes.error ? [] : z.array(auditSchema).catch([]).parse(lockRes.data ?? []);
  if (evRes.error) throw new Error(`Could not load evidence: ${evRes.error.message}`);
  if (accRes.error) throw new Error(`Could not load the account: ${accRes.error.message}`);
  if (personRes.error) throw new Error(`Could not load the person: ${personRes.error.message}`);
  if (ruleRes.error) throw new Error(`Could not load the rule version: ${ruleRes.error.message}`);
  if (dupRes.error) throw new Error(`Could not load possible duplicates: ${dupRes.error.message}`);

  const evidenceRows = z.array(evidenceRowSchema).parse(evRes.data);

  // "Set by hand by X on date": decoration only; a viewer without audit access sees no line.
  const audit = auditRes.error
    ? null
    : z
        .object({ actor_user_id: z.uuid().nullable(), reason: z.string().nullable(), at: z.string() })
        .nullable()
        .catch(null)
        .parse(auditRes.data);

  // Root originals of copies, for "copy of …" and origin groups.
  const rootIds = [...new Set(evidenceRows.flatMap((e) => (e.source_item.origin_item_id ? [e.source_item.origin_item_id] : [])))];
  const roots = new Map<string, PageRef>();
  if (rootIds.length > 0) {
    const { data: rootData, error: rootError } = await supabase.from("source_item").select("id, url, title").in("id", rootIds);
    if (rootError) throw new Error(`Could not load original pages: ${rootError.message}`);
    for (const r of z.array(z.object({ id: z.uuid(), url: z.string(), title: z.string().nullable() })).parse(rootData)) {
      roots.set(r.id, pageRef(r));
    }
  }

  const evidence: EvidenceItem[] = evidenceRows.map((e) => ({
    id: e.id,
    stance: e.stance,
    quote: e.quote,
    prefix: e.quote_prefix,
    suffix: e.quote_suffix,
    translation: e.quote_translation,
    origin: e.captured_via === "ai_extract" ? "ai" : "manual",
    capturedBy: e.captured_by ? (team.names.get(e.captured_by) ?? null) : null,
    capturedDate: formatDate(e.created_at),
    page: {
      ...pageRef(e.source_item),
      tier: e.source_item.tier,
      publishDate: formatDate(e.source_item.publish_date),
    },
    copyOf: e.source_item.origin_item_id
      ? (roots.get(e.source_item.origin_item_id) ?? { id: e.source_item.origin_item_id, title: "the original page", url: "" })
      : null,
    derivation: e.source_item.derivation,
  }));

  const rule = ruleRes.data
    ? z
        .object({ rule: z.string(), version: z.number().int(), valid_from: z.string().nullable(), params: z.unknown() })
        .parse(ruleRes.data)
    : null;
  const strongOriginsToConfirm =
    z.object({ strongOriginsToConfirm: z.number().int().positive() }).safeParse(rule?.params).data?.strongOriginsToConfirm ??
    DEFAULT_CONFIDENCE_PARAMS.strongOriginsToConfirm;

  const inputs: EvidenceInput[] = evidenceRows.map((e) => ({
    sourceItemId: e.source_item.id,
    originItemId: e.source_item.origin_item_id,
    tier: e.source_item.tier,
    stance: e.stance,
    quote: e.quote,
  }));
  const result = computeConfidence(inputs, { strongOriginsToConfirm });

  const dupRows = z
    .array(
      z.object({
        id: z.uuid(),
        claim_type: z.enum(CLAIM_TYPES),
        value: z.unknown(),
        stage: z.enum(DFR_STAGES).nullable(),
        event_date: z.string().nullable(),
        date_precision: z.enum(DATE_PRECISIONS).nullable(),
        confidence: z.enum(CONFIDENCE_LABELS),
        confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
        disputed: z.boolean(),
        status: z.enum(CLAIM_STATUSES),
        claim_evidence: z.array(z.object({ count: z.number() })),
      }),
    )
    .parse(dupRes.data ?? []);
  const account = accRes.data ? z.object({ id: z.uuid(), canonical_name: z.string() }).parse(accRes.data) : null;
  const person = personRes.data ? z.object({ id: z.uuid(), full_name: z.string() }).parse(personRes.data) : null;
  // The sentence carries no date: "when" is shown on its own line with factWhen.
  const sentenceOf = (r: { claim_type: ClaimType; value: unknown; stage: (typeof DFR_STAGES)[number] | null }) =>
    factSentence({
      claimType: r.claim_type,
      accountName: account?.canonical_name ?? null,
      personName: person?.full_name ?? null,
      stage: r.stage,
      eventDate: null,
      datePrecision: null,
      value: z.record(z.string(), z.unknown()).catch({}).parse(r.value ?? {}),
    });
  const duplicates: ClaimSummary[] = dupRows.map((d) => ({
    id: d.id,
    sentence: sentenceOf(d),
    claimType: d.claim_type,
    typeLabel: typeLabel(d.claim_type),
    stage: d.stage,
    eventDate: formatDate(d.event_date, d.date_precision),
    confidence: d.confidence_override ?? d.confidence,
    computedConfidence: d.confidence,
    isManual: d.confidence_override !== null,
    disputed: d.disputed,
    evidenceCount: d.claim_evidence[0]?.count ?? 0,
    status: d.status,
  }));

  const { fields, mergedInto } = valueFields(c.value);
  const setBy = (field: string) => {
    const row = lockAudit.find((a) => a.field === field);
    return row
      ? { who: row.actor_user_id ? (team.names.get(row.actor_user_id) ?? "a teammate") : null, when: formatDate(row.at), reason: row.reason }
      : null;
  };
  const proofPages = [...new Map(evidenceRows.filter((e) => e.stance === "supports").map((e) => [e.source_item.id, pageRef(e.source_item)])).values()];
  const datePage = c.date_source_item_id ? evidenceRows.find((e) => e.source_item.id === c.date_source_item_id)?.source_item : undefined;
  const sentence = sentenceOf(c);
  const role = me.user?.role ?? me.tokenRole ?? "member";

  return {
    status: "found",
    team: team.team,
    viewer: { id: session.id, canOverride: role === "approver" || role === "admin", roleLabel: role },
    claim: {
      id: c.id,
      sentence,
      claimType: c.claim_type,
      typeLabel: typeLabel(c.claim_type),
      program: c.program,
      claimKey: c.claim_key,
      stage: c.stage,
      eventDate: formatDate(c.event_date, c.date_precision),
      datePrecision: c.date_precision,
      eventDateIso: c.event_date,
      when: factWhen({
        eventDate: c.event_date,
        datePrecision: c.date_precision,
        seenDate: seen?.seen_date ?? null,
        seenFromPublishDate: seen?.seen_from_publish_date ?? false,
        kind: c.claim_type === "stage" ? "stage" : "other",
      }),
      dateWords:
        c.date_quote && c.date_source_item_id
          ? { words: c.date_quote, page: datePage ? pageRef(datePage) : { id: c.date_source_item_id, title: "the page", url: "" } }
          : null,
      valueRaw: z.record(z.string(), z.unknown()).catch({}).parse(c.value ?? {}),
      lockedFields: c.locked_fields,
      setByHand: {
        fields: c.locked_fields.some((f) => f === "value" || f === "stage") ? setBy("fields") : null,
        date: c.locked_fields.includes("event_date") ? setBy("event_date") : null,
      },
      proofPages,
      dueDateIso: c.due_date,
      dueDate: formatDate(c.due_date),
      confidence: c.confidence_override ?? c.confidence,
      computedConfidence: c.confidence,
      override: c.confidence_override,
      overrideSetBy: audit
        ? {
            who: audit.actor_user_id ? (team.names.get(audit.actor_user_id) ?? "a teammate") : null,
            when: formatDate(audit.at),
            reason: audit.reason,
          }
        : null,
      disputed: c.disputed,
      status: c.status,
      ownerId: c.owner_user_id,
      ownerName: c.owner_user_id ? (team.names.get(c.owner_user_id) ?? "Owner set") : null,
      nextAction: c.next_action,
      createdDate: formatDate(c.created_at),
      account: account ? { id: account.id, name: account.canonical_name } : null,
      person: person ? { id: person.id, name: person.full_name } : null,
      valueFields: fields,
      mergedIntoId: mergedInto,
      evidence,
      duplicates,
      why: {
        computed: result.label,
        disputed: result.disputed,
        supportingOrigins: result.supportingOrigins,
        bestSupportingTier: result.bestSupportingTier,
        bestContradictingTier: result.bestContradictingTier,
        supporting: groupOrigins(evidenceRows.filter((e) => e.stance === "supports"), roots),
        contradicting: groupOrigins(evidenceRows.filter((e) => e.stance === "contradicts"), roots),
        strongOriginsToConfirm,
        ruleVersion: rule ? { rule: rule.rule, version: rule.version, validFrom: formatDate(rule.valid_from) } : null,
      },
    },
  };
});

