import { z } from "zod";

/**
 * The nightly data checks (S-local-65, remediation plan Phase 2 item 1). Each check is one question that should
 * have no answer; what it finds is listed in the Review queue › Data quality. `sql` checks run in the database
 * (`run_data_check`); `ts` checks run in the job because their word list or rule lives only in TS (one definition):
 * dock words (`@/shared/dock-words`, claims `dockWordsIn`), dock makers (`@/shared/dock-models`, claims
 * `KNOWN_DOCK_VENDORS`), future words (claims `futureIntentPhrases`) and the radar's band rule (collectors `radarDueLists`).
 * Keys and nodes must match the `data_check` rows and CHECK in the migration.
 */
export const DATA_CHECK_NODES = ["contacts", "crm", "checks", "writefact", "confidence", "queue", "due", "registers", "addsource", "names", "verifier", "screens"] as const;
export type DataCheckNode = (typeof DATA_CHECK_NODES)[number];

export const DATA_CHECKS = [
  { key: "lead_contact_unverified", node: "contacts", computedIn: "sql" },
  { key: "crm_unmatched", node: "crm", computedIn: "sql" },
  { key: "crm_not_suppressed", node: "crm", computedIn: "sql" },
  { key: "dock_no_dock_word", node: "checks", computedIn: "ts" },
  { key: "dock_maker_unknown", node: "checks", computedIn: "ts" },
  { key: "future_words_only", node: "checks", computedIn: "ts" },
  { key: "fact_undated_no_key", node: "writefact", computedIn: "sql" },
  { key: "fact_duplicate", node: "writefact", computedIn: "sql" },
  { key: "fact_pages_year_apart", node: "writefact", computedIn: "sql" },
  { key: "verified_same_content", node: "confidence", computedIn: "sql" },
  { key: "boilerplate_quote", node: "confidence", computedIn: "sql" },
  { key: "tender_unread", node: "queue", computedIn: "sql" },
  { key: "watch_overdue", node: "due", computedIn: "ts" },
  { key: "register_no_hits", node: "registers", computedIn: "sql" },
  { key: "own_page_below_primary", node: "addsource", computedIn: "sql" },
  { key: "same_content_urls", node: "addsource", computedIn: "sql" },
  { key: "name_low_similarity", node: "names", computedIn: "sql" },
  { key: "accepted_unchecked", node: "verifier", computedIn: "sql" },
  { key: "ai_run_stuck", node: "queue", computedIn: "sql" },
  { key: "test_data", node: "screens", computedIn: "sql" },
] as const satisfies ReadonlyArray<{ key: string; node: DataCheckNode; computedIn: "sql" | "ts" }>;

export type DataCheckKey = (typeof DATA_CHECKS)[number]["key"];
export const DATA_CHECK_KEYS: readonly DataCheckKey[] = DATA_CHECKS.map((c) => c.key);
export const SQL_CHECK_KEYS: readonly DataCheckKey[] = DATA_CHECKS.filter((c) => c.computedIn === "sql").map((c) => c.key);
export const isDataCheckKey = (k: string): k is DataCheckKey => (DATA_CHECK_KEYS as readonly string[]).includes(k);

/** What a check found: one row of its sample (the same shape from SQL and TS). */
export const HIT_KINDS = ["account", "fact", "page", "feed", "name", "suggestion", "crm", "run"] as const;
export type HitKind = (typeof HIT_KINDS)[number];
export const dataCheckHitSchema = z.object({
  kind: z.enum(HIT_KINDS),
  id: z.string(),
  account_id: z.string().nullable(),
  label: z.string().nullable(),
  detail: z.string().nullable(),
});
export type DataCheckHit = z.infer<typeof dataCheckHitSchema>;

/** Parses a stored sample, dropping rows that do not fit (never throws on old or odd rows). */
export function parseSample(raw: unknown): DataCheckHit[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    const p = dataCheckHitSchema.safeParse(r);
    return p.success ? [p.data] : [];
  });
}

/** The screen a hit opens: the fact, the page, the account (else null when the row has no screen). */
export function hitHref(h: DataCheckHit): string | null {
  switch (h.kind) {
    case "account":
      return `/accounts/${h.id}`;
    case "fact":
      return `/claims/${h.id}`;
    case "page":
      return `/pages/${h.id}`;
    case "feed":
      return `/research/feeds/${h.id}`;
    case "suggestion":
      return h.account_id ? `/accounts/${h.account_id}/review` : null;
    case "name":
    case "crm":
    case "run":
      return h.account_id ? `/accounts/${h.account_id}` : null;
  }
}

/** The SAMPLE size the database keeps (CHECK on data_check.sample). */
export const MAX_SAMPLE = 50;

/** Sorts hits like run_data_check (label, then id) and keeps the first `n`. */
export function takeSample(hits: readonly DataCheckHit[], n: number = MAX_SAMPLE): DataCheckHit[] {
  return [...hits].sort((a, b) => (a.label ?? "￿").localeCompare(b.label ?? "￿") || a.id.localeCompare(b.id)).slice(0, Math.min(n, MAX_SAMPLE));
}

export const dataCheckParamsSchema = z.object({
  sampleRows: z.number().int().min(1).max(MAX_SAMPLE).default(MAX_SAMPLE),
  overdueFactor: z.number().min(1).default(2),
  neverRunDays: z.number().min(0).default(2),
});
export type DataCheckParams = z.infer<typeof dataCheckParamsSchema>;
export const DEFAULT_DATA_CHECK_PARAMS: DataCheckParams = { sampleRows: MAX_SAMPLE, overdueFactor: 2, neverRunDays: 2 };
export function parseDataCheckParams(raw: unknown): DataCheckParams {
  const r = dataCheckParamsSchema.safeParse(raw ?? {});
  return r.success ? r.data : DEFAULT_DATA_CHECK_PARAMS;
}
