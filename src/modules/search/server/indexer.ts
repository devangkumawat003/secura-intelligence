import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/shared/db/types";
import { beginJob } from "@/shared/jobs";
import { createAdminClient } from "@/shared/supabase/admin";
import { stripCrmLines } from "@/modules/extraction";
import { readSnapshot } from "@/modules/extraction/server";
import { accountText, chunkText, cleanText, claimText, countryFactText, eventText, personText, suggestionText, tenderText, type Built } from "../rules/chunk-text";
import { DEFAULT_INDEX_KINDS, isSearchableClaim, isSearchableSuggestion, isTransient, parseSearchParams, type SearchKind, type SearchParams } from "../rules/vocab";
import { embedConfig, embedTexts, toVector, type EmbedConfig } from "./embed";

/**
 * The search indexer (owner decision 22, S-local-50). Incremental per kind: rows changed since the kind's cursor
 * (keyset on time + id within a run), one hash per entity so unchanged rows are skipped, chunks replaced through
 * `search_chunk_replace` (service role). Derived data only: it never writes a fact. CRM pages are never indexed.
 * If the embedder is down, chunks are stored without vectors (full-text still finds them) and `embedPending` fills
 * them in later.
 */
type Db = SupabaseClient<Database>;
export const SEARCH_INDEX_JOB = "search_index";
const BATCH = 100;
/** Chunks per save call (see indexKind). */
const SAVE_CHUNKS = 40;

type Chunk = { text: string; title: string; account_id: string | null; country: string | null; language: string | null; status: string | null; published_on: string | null; source_item_id: string | null };
type Entity = { id: string; at: string; chunks: Chunk[] };
type Loaded = { entities: Entity[]; last: { at: string; id: string } | null };

/**
 * Every network step gets a time limit: a request that never answered froze a run for 30 minutes with nothing in the
 * database (13 Nov 2026). The limit's error says "timed out", which the run treats as transient and resumes from the
 * cursor. The stuck request is abandoned, not cancelled.
 */
function withTimeout<T>(p: PromiseLike<T>, ms: number, what: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    Promise.resolve(p),
    new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${what} timed out after ${Math.round(ms / 1000)} s`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const one = (b: Built, meta: Omit<Chunk, "text" | "title">): Chunk[] => (b.text.trim() ? [{ text: b.text, title: b.title, ...meta }] : []);

/** Rows after (at, id), oldest first. */
function after<T extends { or: (f: string) => T }>(q: T, col: string, cur: { at: string; id: string } | null): T {
  return cur ? q.or(`${col}.gt.${cur.at},and(${col}.eq.${cur.at},id.gt.${cur.id})`) : q;
}

async function accountsById(db: Db, ids: string[]): Promise<Map<string, { name: string; country: string | null }>> {
  const uniq = [...new Set(ids.filter(Boolean))];
  const out = new Map<string, { name: string; country: string | null }>();
  for (let i = 0; i < uniq.length; i += 200) {
    const { data } = await db.from("account").select("id, canonical_name, country_code").in("id", uniq.slice(i, i + 200));
    for (const a of data ?? []) out.set(a.id, { name: a.canonical_name, country: a.country_code });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Loaders: one batch of entities of a kind, turned into chunks.
// ---------------------------------------------------------------------------
async function loadPages(db: Db, cur: { at: string; id: string } | null, p: SearchParams, opts: IndexOptions): Promise<Loaded> {
  const { data, error } = await after(
    db.from("source_item").select("id, created_at, title, url, publisher, language, publish_date, snapshot_path, capture_kind, tier").not("capture_kind", "in", `(${CRM_KINDS.join(",")})`),
    "created_at",
    cur,
  )
    .order("created_at")
    .order("id")
    .limit(BATCH);
  if (error) throw new Error(`pages: ${error.message}`);
  const rows = data ?? [];
  const ids = rows.map((r) => r.id);
  // The account a page is about: its matched names, else its AI suggestions.
  const [mentions, answers] = ids.length
    ? await Promise.all([
        db.from("mention").select("source_item_id, resolved_account_id").in("source_item_id", ids).not("resolved_account_id", "is", null).limit(1000),
        db.from("research_answer").select("source_item_id, account_id").in("source_item_id", ids).not("account_id", "is", null).limit(1000),
      ])
    : [{ data: [] }, { data: [] }];
  const accountOf = new Map<string, string>();
  for (const m of mentions.data ?? []) if (m.source_item_id && m.resolved_account_id && !accountOf.has(m.source_item_id)) accountOf.set(m.source_item_id, m.resolved_account_id);
  for (const a of answers.data ?? []) if (a.source_item_id && a.account_id && !accountOf.has(a.source_item_id)) accountOf.set(a.source_item_id, a.account_id);
  const accounts = await accountsById(db, [...accountOf.values()]);
  // Snapshots download 10 at a time (one by one took ~2 s a page: 225 s a batch, 12 Nov 2026).
  const wanted = rows.filter((r) => {
    const accountId = accountOf.get(r.id) ?? null;
    return !opts.country || (accountId ? accounts.get(accountId)?.country : null) === opts.country;
  });
  const texts = new Map<string, string | null>();
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(10, wanted.length) }, async () => {
      while (next < wanted.length) {
        const r = wanted[next++];
        if (r) texts.set(r.id, await withTimeout(readSnapshot(db, r.snapshot_path), 60_000, "a snapshot download").catch(() => null));
      }
    }),
  );
  const entities: Entity[] = [];
  for (const r of rows) {
    const accountId = accountOf.get(r.id) ?? null;
    const acc = accountId ? accounts.get(accountId) : undefined;
    if (!texts.has(r.id)) {
      entities.push({ id: r.id, at: r.created_at, chunks: [] as Chunk[] }); // another country: keeps the cursor moving
      continue;
    }
    const text = texts.get(r.id) ?? null;
    const title = r.title ?? r.publisher ?? r.url;
    const chunks = chunkText(text ?? "", p.chunkChars, p.overlapChars).map((t) => ({
      text: t,
      title,
      account_id: accountId,
      country: acc?.country ?? null,
      language: r.language,
      status: r.tier,
      published_on: r.publish_date,
      source_item_id: r.id,
    }));
    entities.push({ id: r.id, at: r.created_at, chunks });
  }
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.created_at, id: last.id } : null };
}

async function loadAccounts(db: Db, cur: { at: string; id: string } | null, _p: SearchParams, opts: IndexOptions): Promise<Loaded> {
  let q = db.from("account").select("id, updated_at, canonical_name, native_name, country_code, region, domain, research_status").is("merged_into_id", null);
  if (opts.country) q = q.eq("country_code", opts.country);
  const { data, error } = await after(q, "updated_at", cur).order("updated_at").order("id").limit(BATCH);
  if (error) throw new Error(`accounts: ${error.message}`);
  const rows = data ?? [];
  const ids = rows.map((r) => r.id);
  const [aliases, profiles] = ids.length
    ? await Promise.all([
        db.from("account_alias").select("account_id, alias").in("account_id", ids).limit(1000),
        db.from("account_dfr_profile").select("account_id, agency_type, size_band, tier").in("account_id", ids).limit(1000),
      ])
    : [{ data: [] }, { data: [] }];
  const aliasOf = new Map<string, string[]>();
  for (const a of aliases.data ?? []) aliasOf.set(a.account_id, [...(aliasOf.get(a.account_id) ?? []), a.alias].slice(0, 15));
  const profileOf = new Map((profiles.data ?? []).map((p) => [p.account_id, p]));
  const entities = rows.map((r) => {
    const pr = profileOf.get(r.id);
    const b = accountText({ name: r.canonical_name, nativeName: r.native_name, aliases: aliasOf.get(r.id), country: r.country_code, region: r.region, domain: r.domain, agencyType: pr?.agency_type, sizeBand: pr?.size_band, tier: pr?.tier, researchStatus: r.research_status });
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: r.id, country: r.country_code, language: null, status: null, published_on: null, source_item_id: null }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

async function loadClaims(db: Db, cur: { at: string; id: string } | null): Promise<Loaded> {
  const { data, error } = await after(db.from("claim").select("id, updated_at, claim_type, value, stage, event_date, confidence, confidence_override, status, subject_account_id, subject_person_id"), "updated_at", cur)
    .order("updated_at")
    .order("id")
    .limit(BATCH);
  if (error) throw new Error(`claims: ${error.message}`);
  const rows = data ?? [];
  const ids = rows.map((r) => r.id);
  const { data: ev } = ids.length ? await db.from("claim_evidence").select("claim_id, quote, source_item_id").in("claim_id", ids).limit(1000) : { data: [] };
  const quotes = new Map<string, { quote: string; item: string | null }[]>();
  // CRM calls and notes (S-local-82) never reach the Researcher (owner decisions 8, 12): their quotes are left out.
  const crmItems = await crmItemIds(db, (ev ?? []).map((e) => e.source_item_id));
  for (const e of ev ?? []) if (!crmItems.has(e.source_item_id)) quotes.set(e.claim_id, [...(quotes.get(e.claim_id) ?? []), { quote: e.quote, item: e.source_item_id }]);
  const accounts = await accountsById(db, rows.map((r) => r.subject_account_id).filter((x): x is string => !!x));
  const personIds = rows.map((r) => r.subject_person_id).filter((x): x is string => !!x);
  const { data: people } = personIds.length ? await db.from("person").select("id, full_name").in("id", personIds) : { data: [] };
  const personName = new Map((people ?? []).map((x) => [x.id, x.full_name]));
  const entities = rows.map((r) => {
    // Archived (merged, undone, set aside) facts leave the index; REPLACE_EMPTY deletes their stored chunks.
    if (!isSearchableClaim(r.status)) return { id: r.id, at: r.updated_at, chunks: [] as Chunk[] };
    const acc = r.subject_account_id ? accounts.get(r.subject_account_id) : undefined;
    const q = quotes.get(r.id) ?? [];
    const confidence = r.confidence_override ?? r.confidence;
    const b = claimText({ claimType: r.claim_type, value: r.value, stage: r.stage, eventDate: r.event_date, confidence, accountName: acc?.name, personName: r.subject_person_id ? personName.get(r.subject_person_id) : null, quotes: q.map((x) => x.quote) });
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: r.subject_account_id, country: acc?.country ?? null, language: null, status: confidence, published_on: r.event_date, source_item_id: q[0]?.item ?? null }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

async function loadPeople(db: Db, cur: { at: string; id: string } | null): Promise<Loaded> {
  const { data, error } = await after(db.from("person").select("id, updated_at, full_name, native_name, country_code").is("merged_into_id", null), "updated_at", cur).order("updated_at").order("id").limit(BATCH);
  if (error) throw new Error(`people: ${error.message}`);
  const rows = data ?? [];
  const ids = rows.map((r) => r.id);
  const { data: jobs } = ids.length ? await db.from("employment").select("person_id, account_id, title, title_native, unit, end_date").in("person_id", ids).limit(1000) : { data: [] };
  const accounts = await accountsById(db, (jobs ?? []).map((j) => j.account_id));
  const jobsOf = new Map<string, NonNullable<typeof jobs>>();
  for (const j of jobs ?? []) jobsOf.set(j.person_id, [...(jobsOf.get(j.person_id) ?? []), j]);
  const entities = rows.map((r) => {
    const js = jobsOf.get(r.id) ?? [];
    const current = js.find((j) => !j.end_date);
    const b = personText({ name: r.full_name, nativeName: r.native_name, country: r.country_code, roles: js.map((j) => ({ title: j.title, titleNative: j.title_native, unit: j.unit, accountName: accounts.get(j.account_id)?.name, current: !j.end_date })) });
    const acc = current ? accounts.get(current.account_id) : undefined;
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: current?.account_id ?? null, country: r.country_code ?? acc?.country ?? null, language: null, status: null, published_on: null, source_item_id: null }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

async function loadEvents(db: Db, cur: { at: string; id: string } | null): Promise<Loaded> {
  const { data, error } = await after(db.from("event_edition").select("id, updated_at, series_id, edition_label, year, city, country_code, start_date, end_date, status, url"), "updated_at", cur).order("updated_at").order("id").limit(BATCH);
  if (error) throw new Error(`events: ${error.message}`);
  const rows = data ?? [];
  const sids = [...new Set(rows.map((r) => r.series_id))];
  const { data: series } = sids.length ? await db.from("event_series").select("id, name, event_type").in("id", sids) : { data: [] };
  const seriesOf = new Map((series ?? []).map((s) => [s.id, s]));
  const entities = rows.map((r) => {
    const s = seriesOf.get(r.series_id);
    const b = eventText({ seriesName: s?.name ?? "Event", label: r.edition_label, year: r.year, city: r.city, country: r.country_code, startDate: r.start_date, endDate: r.end_date, status: r.status, eventType: s?.event_type, url: r.url });
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: null, country: r.country_code, language: null, status: r.status, published_on: r.start_date, source_item_id: null }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

async function loadTenders(db: Db, cur: { at: string; id: string } | null, _p: SearchParams, opts: IndexOptions): Promise<Loaded> {
  let q = db.from("register_record").select("id, created_at, kind, register, reference, title, party_name, country, lifecycle, published_on, deadline_at, awarded_on, amount, currency, supplier_names, dock_words, source_item_id");
  if (opts.country) q = q.eq("country", opts.country);
  const { data, error } = await after(q, "created_at", cur).order("created_at").order("id").limit(BATCH);
  if (error) throw new Error(`tenders: ${error.message}`);
  const rows = data ?? [];
  const entities = rows.map((r) => {
    const b = tenderText({ kind: r.kind, register: r.register, reference: r.reference, title: r.title, partyName: r.party_name, country: r.country, lifecycle: r.lifecycle, publishedOn: r.published_on, deadlineAt: r.deadline_at, awardedOn: r.awarded_on, amount: r.amount, currency: r.currency, suppliers: r.supplier_names, dockWords: r.dock_words });
    return { id: r.id, at: r.created_at, chunks: one(b, { account_id: null, country: r.country, language: null, status: r.lifecycle, published_on: r.published_on, source_item_id: r.source_item_id }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.created_at, id: last.id } : null };
}

async function loadCountryFacts(db: Db, cur: { at: string; id: string } | null, _p: SearchParams, opts: IndexOptions): Promise<Loaded> {
  let q = db.from("country_fact").select("id, updated_at, country, section, label, fact, means_for_us, who_decides, quote, status, source_item_id");
  if (opts.country) q = q.eq("country", opts.country);
  const { data, error } = await after(q, "updated_at", cur).order("updated_at").order("id").limit(BATCH);
  if (error) throw new Error(`country facts: ${error.message}`);
  const rows = data ?? [];
  const entities = rows.map((r) => {
    if (r.status === "rejected") return { id: r.id, at: r.updated_at, chunks: [] as Chunk[] };
    const b = countryFactText({ country: r.country, section: r.section, label: r.label, fact: r.fact, meansForUs: r.means_for_us, whoDecides: r.who_decides, quote: r.quote, status: r.status });
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: null, country: r.country, language: null, status: r.status === "proposed" ? "pending_review" : r.status, published_on: null, source_item_id: r.source_item_id }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

async function loadKundlis(db: Db, cur: { at: string; id: string } | null, p: SearchParams): Promise<Loaded> {
  const { data, error } = await after(db.from("kundli_doc").select("id, created_at, account_id, version, body_md"), "created_at", cur).order("created_at").order("id").limit(BATCH);
  if (error) throw new Error(`kundlis: ${error.message}`);
  const rows = data ?? [];
  const accounts = await accountsById(db, rows.map((r) => r.account_id));
  const entities = rows.map((r) => {
    const acc = accounts.get(r.account_id);
    const title = `Kundli v${r.version}${acc ? ` · ${acc.name}` : ""}`;
    // CRM data never reaches the Researcher (owner decisions 8, 12): a Kundli's CRM section and lines are not indexed.
    const body = stripCrmLines(r.body_md).markdown;
    return { id: r.id, at: r.created_at, chunks: chunkText(body, p.chunkChars, p.overlapChars).map((t) => ({ text: t, title, account_id: r.account_id, country: acc?.country ?? null, language: null, status: "kundli", published_on: r.created_at.slice(0, 10), source_item_id: null })) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.created_at, id: last.id } : null };
}

/** Source items that are CRM records (carriers, calls, notes): never indexed, nor their quotes. */
const CRM_KINDS = ["crm", "crm_call", "crm_note"] as const;
async function crmItemIds(db: Db, ids: (string | null)[]): Promise<Set<string>> {
  const unique = [...new Set(ids.filter((x): x is string => !!x))];
  const out = new Set<string>();
  for (let i = 0; i < unique.length; i += 200) {
    const { data, error } = await db.from("source_item").select("id").in("id", unique.slice(i, i + 200)).in("capture_kind", [...CRM_KINDS]);
    if (error) throw new Error(`CRM items: ${error.message}`);
    for (const r of data ?? []) out.add(r.id);
  }
  return out;
}

async function loadSuggestions(db: Db, cur: { at: string; id: string } | null): Promise<Loaded> {
  const { data, error } = await after(db.from("research_answer").select("id, updated_at, status, question, field, value, words, words_en, account_id, person_id, source_item_id"), "updated_at", cur).order("updated_at").order("id").limit(BATCH);
  if (error) throw new Error(`suggestions: ${error.message}`);
  const rows = data ?? [];
  const accounts = await accountsById(db, rows.map((r) => r.account_id).filter((x): x is string => !!x));
  const crmItems = await crmItemIds(db, rows.map((r) => r.source_item_id));
  const entities = rows.map((r) => {
    // A suggestion read from a CRM call or note (S-local-82) is never indexed (owner decisions 8, 12).
    if (r.source_item_id && crmItems.has(r.source_item_id)) return { id: r.id, at: r.updated_at, chunks: [] as Chunk[] };
    // Only open suggestions are indexed: an accepted one became a fact (indexed as a claim), a rejected one is gone.
    if (!isSearchableSuggestion(r.status)) return { id: r.id, at: r.updated_at, chunks: [] as Chunk[] };
    const acc = r.account_id ? accounts.get(r.account_id) : undefined;
    const b = suggestionText({ question: r.question, field: r.field, value: r.value, words: r.words, wordsEn: r.words_en, accountName: acc?.name });
    return { id: r.id, at: r.updated_at, chunks: one(b, { account_id: r.account_id, country: acc?.country ?? null, language: null, status: "pending_review", published_on: null, source_item_id: r.source_item_id }) };
  });
  const last = rows.at(-1);
  return { entities, last: last ? { at: last.updated_at, id: last.id } : null };
}

const LOADERS: Record<SearchKind, (db: Db, cur: { at: string; id: string } | null, p: SearchParams, opts: IndexOptions) => Promise<Loaded>> = {
  page: loadPages,
  account: loadAccounts,
  claim: (db, cur) => loadClaims(db, cur),
  person: (db, cur) => loadPeople(db, cur),
  event: (db, cur) => loadEvents(db, cur),
  tender: loadTenders,
  country_fact: loadCountryFacts,
  kundli: (db, cur, p) => loadKundlis(db, cur, p),
  suggestion: (db, cur) => loadSuggestions(db, cur),
};

/** Kinds whose rows can be deleted from the index when they turn empty (rejected, accepted suggestion…). */
const REPLACE_EMPTY: ReadonlySet<SearchKind> = new Set(["claim", "country_fact", "suggestion"]);

// ---------------------------------------------------------------------------
// The run
// ---------------------------------------------------------------------------
export type IndexOptions = { kinds?: SearchKind[]; country?: string | null; full?: boolean; maxBatches?: number; log?: (msg: string) => void };
export type IndexResult = { outcome: "succeeded" | "failed" | "disabled" | "already_running"; indexed: number; skipped: number; chunks: number; unembedded: number; removed?: number; message: string };

export async function loadSearchParams(db: Db): Promise<SearchParams> {
  const now = new Date().toISOString();
  const { data } = await db.from("rule_version").select("params").eq("rule", "search").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  return parseSearchParams(data?.params);
}

export async function runSearchIndex(opts: IndexOptions = {}, db: Db = createAdminClient()): Promise<IndexResult> {
  const log = opts.log ?? (() => undefined);
  // Remediation plan Phase 6: beginJob (heartbeat, closed when the worker stops, S-local-83).
  const claim = await beginJob(db, SEARCH_INDEX_JOB, { staleMinutes: 120 });
  if (claim.outcome === "failed") return { outcome: "failed", indexed: 0, skipped: 0, chunks: 0, unembedded: 0, message: claim.message.replace(`Could not start ${SEARCH_INDEX_JOB}: `, "Could not start: ") };
  if (claim.outcome === "already_running") return { outcome: "already_running", indexed: 0, skipped: 0, chunks: 0, unembedded: 0, message: "Indexing is already running." };
  if (claim.outcome !== "started") return { outcome: "disabled", indexed: 0, skipped: 0, chunks: 0, unembedded: 0, message: "The search index switch is off." };
  const totals = { indexed: 0, skipped: 0, chunks: 0, unembedded: 0 };
  let removed = 0;
  try {
    const params = await loadSearchParams(db);
    const embed = embedConfig();
    const kinds = opts.kinds?.length ? opts.kinds : [...DEFAULT_INDEX_KINDS];
    for (const kind of kinds) {
      // A network drop or a timeout mid-run (12 Nov 2026: "fetch failed" after 3 h) waits and resumes from the cursor
      // saved after the last good batch, up to six times; any other error still fails the run.
      let r: Awaited<ReturnType<typeof indexKind>> | null = null;
      for (let attempt = 1; r === null; attempt++) {
        try {
          r = await indexKind(db, kind, params, embed, attempt === 1 ? opts : { ...opts, full: false }, log);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (attempt >= 6 || !isTransient(msg) || opts.country) throw err;
          log(`${kind}: ${msg}; resuming in ${30 * attempt} s (attempt ${attempt + 1} of 6)`);
          await new Promise((res) => setTimeout(res, 30_000 * attempt));
        }
      }
      totals.indexed += r.indexed;
      totals.skipped += r.skipped;
      totals.chunks += r.chunks;
      totals.unembedded += r.unembedded;
      // A full run also removes chunks whose row is gone or no longer searchable (rows the loaders cannot see).
      if (opts.full && !opts.country && kind in PRUNE) removed += await pruneStale(db, kind as keyof typeof PRUNE, log);
    }
    const message = `indexed ${totals.indexed} (${totals.chunks} chunks), unchanged ${totals.skipped}${removed ? `, ${removed} removed (gone or archived)` : ""}${totals.unembedded ? `, ${totals.unembedded} chunks waiting for embeddings` : ""}${embed ? "" : " · no embedder set (full-text only)"}`;
    await claim.finish("succeeded", { rowsIn: totals.indexed + totals.skipped, rowsOut: totals.chunks, note: message });
    return { outcome: "succeeded", ...totals, removed, message };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await claim.finish("failed", { note: message });
    return { outcome: "failed", ...totals, message };
  }
}

async function indexKind(db: Db, kind: SearchKind, params: SearchParams, embed: EmbedConfig | null, opts: IndexOptions, log: (m: string) => void) {
  const out = { indexed: 0, skipped: 0, chunks: 0, unembedded: 0 };
  const { data: state } = await db.from("search_index_state").select("cursor_at").eq("entity_kind", kind).maybeSingle();
  // Start just before the saved cursor so rows sharing its timestamp are seen again (their hash skips them).
  let cur: { at: string; id: string } | null = !opts.full && state?.cursor_at ? { at: state.cursor_at, id: "00000000-0000-0000-0000-000000000000" } : null;
  let batches = 0;
  let embedDown = false;
  for (;;) {
    const t0 = Date.now();
    const { entities, last } = await withTimeout(LOADERS[kind](db, cur, params, opts), 300_000, `reading ${kind} rows`);
    const tLoad = Date.now() - t0;
    if (!last) break;
    const ids = entities.map((e) => e.id);
    const { data: existing } = await withTimeout(db.from("search_chunk").select("entity_id, content_hash, embed_model").eq("entity_kind", kind).eq("chunk_no", 0).in("entity_id", ids), 60_000, "the unchanged check");
    const have = new Map((existing ?? []).map((e) => [e.entity_id, { hash: e.content_hash, embedded: e.embed_model !== null }]));
    const todo = entities
      .map((e) => ({ ...e, hash: sha(JSON.stringify(e.chunks)) }))
      .filter((e) => {
        if (e.chunks.length === 0 && !(REPLACE_EMPTY.has(kind) && have.has(e.id))) return false;
        const h = have.get(e.id);
        if (h && h.hash === e.hash && (h.embedded || !embed)) {
          out.skipped += 1;
          return false;
        }
        return true;
      });
    // Embed the batch's chunks in one go; on failure keep going without vectors.
    const texts = todo.flatMap((e) => e.chunks.map((c) => `${c.title}\n${c.text}`));
    let vectors: number[][] | null = null;
    if (embed && !embedDown && texts.length) {
      try {
        vectors = await withTimeout(embedTexts(embed, texts), 300_000, "embedding");
      } catch (err) {
        embedDown = true;
        log(`${kind}: embedder failed, indexing without vectors (${err instanceof Error ? err.message : String(err)})`);
      }
    }
    const tEmbed = Date.now() - t0 - tLoad;
    let v = 0;
    const items = todo.map((e) => ({
      entity_kind: kind,
      entity_id: e.id,
      chunks: e.chunks.map((c) => {
        const vec = vectors?.[v++];
        if (!vec) out.unembedded += 1;
        return { ...c, text: cleanText(c.text), title: cleanText(c.title), content_hash: e.hash, ...(vec ? { embedding: toVector(vec), embed_model: embed?.model } : {}) };
      }),
    }));
    // One round trip per slice of at most ~40 chunks: each chunk carries a 1024-number vector and an HNSW insert, and
    // 25 long PDFs in one call hit the API's request timeout (12 Nov 2026). A timed-out slice is tried once more.
    const slices: (typeof items)[] = [];
    let open: typeof items = [];
    let n = 0;
    for (const it of items) {
      if (open.length && n + it.chunks.length > SAVE_CHUNKS) {
        slices.push(open);
        open = [];
        n = 0;
      }
      open.push(it);
      n += it.chunks.length;
    }
    if (open.length) slices.push(open);
    for (const slice of slices) {
      const save = () => withTimeout(db.rpc("search_chunk_replace_many", { p_items: slice as unknown as Json }), 150_000, "saving chunks");
      let { error } = await save();
      if (error && /timeout|timed out/i.test(error.message)) ({ error } = await save());
      if (error) throw new Error(`${kind}: ${error.message}`);
      out.indexed += slice.length;
      out.chunks += slice.reduce((m, it) => m + it.chunks.length, 0);
    }
    cur = last;
    batches += 1;
    // A one-country run reads a slice only, so it never moves the shared cursor.
    if (!opts.country) await withTimeout(saveCursor(db, kind, last.at, out.indexed), 60_000, "saving the cursor");
    const tSave = Date.now() - t0 - tLoad - tEmbed;
    log(`${kind}: ${out.indexed} indexed, ${out.skipped} unchanged (to ${last.at.slice(0, 19)}) · read ${Math.round(tLoad / 1000)} s, embed ${Math.round(tEmbed / 1000)} s, save ${Math.round(tSave / 1000)} s`);
    if (entities.length < BATCH) break;
    if (opts.maxBatches && batches >= opts.maxBatches) break;
    // Let the database breathe between batches: each one writes up to ~400 vectors into the HNSW index, and a long
    // backfill without pauses preceded a 520/521 outage of the dev project (13 Nov 2026). Slower when saves are slow.
    await new Promise((res) => setTimeout(res, Math.min(30_000, Math.max(3_000, tSave / 2))));
  }
  return out;
}

/**
 * Kinds whose stored chunks are checked against their rows on a full run: a fact or suggestion that was deleted (test
 * data clean-ups) is never seen again by the loader, and one archived before the drop test was fixed (19 Nov 2026)
 * sits behind the cursor.
 */
const PRUNE = {
  claim: { table: "claim", keep: isSearchableClaim },
  suggestion: { table: "research_answer", keep: isSearchableSuggestion },
} as const;

/** Removes chunks of `kind` whose row no longer exists or is no longer searchable. Returns the entities removed. */
export async function pruneStale(db: Db, kind: keyof typeof PRUNE, log: (m: string) => void = () => undefined): Promise<number> {
  const { table, keep } = PRUNE[kind];
  const ids: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("search_chunk").select("entity_id").eq("entity_kind", kind).eq("chunk_no", 0).order("entity_id").range(from, from + 999);
    if (error) throw new Error(`${kind} chunks: ${error.message}`);
    ids.push(...(data ?? []).map((d) => d.entity_id));
    if (!data || data.length < 1000) break;
  }
  const stale: string[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const part = ids.slice(i, i + 200);
    const { data, error } = await db.from(table).select("id, status").in("id", part);
    if (error) throw new Error(`${table}: ${error.message}`);
    const status = new Map((data ?? []).map((r) => [r.id, r.status]));
    for (const id of part) if (!status.has(id) || !keep(status.get(id))) stale.push(id);
  }
  for (let i = 0; i < stale.length; i += 50) {
    const items = stale.slice(i, i + 50).map((id) => ({ entity_kind: kind, entity_id: id, chunks: [] }));
    const { error } = await db.rpc("search_chunk_replace_many", { p_items: items as unknown as Json });
    if (error) throw new Error(`${kind}: removing stale chunks: ${error.message}`);
  }
  if (stale.length) log(`${kind}: removed ${stale.length} stale entities (row gone or no longer searchable)`);
  return stale.length;
}

async function saveCursor(db: Db, kind: SearchKind, at: string, rows: number): Promise<void> {
  const { error } = await db.rpc("search_index_set_cursor", { p_entity_kind: kind, p_cursor_at: at, p_rows: rows });
  if (error) throw new Error(`cursor ${kind}: ${error.message}`);
}

/** Fills vectors for chunks stored without one (the embedder was down, or a new model). */
export async function embedPending(db: Db = createAdminClient(), opts: { limit?: number; log?: (m: string) => void } = {}): Promise<number> {
  const embed = embedConfig();
  if (!embed) return 0;
  let done = 0;
  const limit = opts.limit ?? 5000;
  while (done < limit) {
    const { data, error } = await db.from("search_chunk").select("id, title, text").is("embedding", null).order("indexed_at").limit(64);
    if (error) throw new Error(error.message);
    if (!data?.length) break;
    const vectors = await embedTexts(embed, data.map((c) => `${c.title ?? ""}\n${c.text}`));
    const rows = data.map((c, i) => ({ id: c.id, embedding: toVector(vectors[i] ?? []) }));
    // 16 vectors per call: 64 at once hit the statement timeout as the vector index grew (13 Nov 2026).
    for (let i = 0; i < rows.length; i += 16) {
      const slice = rows.slice(i, i + 16);
      let { error: se } = await db.rpc("search_chunk_set_embeddings", { p_rows: slice as unknown as Json, p_embed_model: embed.model });
      for (let attempt = 1; se && isTransient(se.message) && attempt <= 3; attempt++) {
        await new Promise((res) => setTimeout(res, 10_000 * attempt));
        ({ error: se } = await db.rpc("search_chunk_set_embeddings", { p_rows: slice as unknown as Json, p_embed_model: embed.model }));
      }
      if (se) throw new Error(se.message);
    }
    done += data.length;
    opts.log?.(`embedded ${done}`);
  }
  return done;
}
