import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";

/**
 * One loader for every `rule_version` rule (remediation plan Phase 6, 19 Nov 2026).
 *
 * Why: loaders fell back to their defaults in silence when the live row did not parse (radar, pre-read, freshness,
 * ai_budget), so a typo in a rule row changed the app's behaviour with no word; the scoring loader shallow-merged a
 * partial row over its defaults, so a row with half of `signalPoints` scored with `undefined` → NaN.
 *
 * `loadRuleParams(db, rule, schema, { defaults })`:
 * - reads the live row (program, valid_from ≤ now < valid_to, highest version), and fails on a read error;
 * - deep-merges the row over the defaults (objects key by key; arrays and scalars replaced), so a row may leave out
 *   what it does not change;
 * - parses the result with the FULL schema and throws `RuleParamsError` naming the rule, the version and the fields
 *   when it does not parse. Never a silent fallback.
 * - No live row: the defaults (`missing: "defaults"`, the default), `null` (`missing: "null"`: the rule is off until
 *   its row exists, e.g. pre-read) or an error (`missing: "throw"`).
 */
export class RuleParamsError extends Error {
  constructor(
    readonly rule: string,
    readonly version: number | null,
    message: string,
  ) {
    super(message);
    this.name = "RuleParamsError";
  }
}

type PlainObject = Record<string, unknown>;
const isPlain = (v: unknown): v is PlainObject => !!v && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;

/** `override` over `base`: plain objects merge key by key (recursively); arrays, scalars and null replace. */
export function deepMerge<T>(base: T, override: unknown): T {
  if (override === undefined) return base;
  if (!isPlain(base) || !isPlain(override)) return override as T;
  const out: PlainObject = { ...base };
  for (const [k, v] of Object.entries(override)) out[k] = k in base ? deepMerge(base[k], v) : v;
  return out as T;
}

/** The merged params, parsed with the full schema; throws RuleParamsError on a bad row. */
export function parseRuleParams<S extends z.ZodType>(rule: string, schema: S, raw: unknown, defaults: z.input<S> | z.output<S>, version: number | null = null): z.output<S> {
  if (raw !== null && raw !== undefined && !isPlain(raw)) throw new RuleParamsError(rule, version, `rule_version '${rule}'${version !== null ? ` v${version}` : ""}: params must be an object.`);
  const parsed = schema.safeParse(deepMerge(defaults, raw ?? {}));
  if (parsed.success) return parsed.data;
  const fields = parsed.error.issues.slice(0, 5).map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
  throw new RuleParamsError(rule, version, `rule_version '${rule}'${version !== null ? ` v${version}` : ""} has bad params (${fields}). Fix the row; nothing falls back to defaults.`);
}

// The loader takes any supabase-js client (typed or not): rule_version's columns are read by name.
type AnyDb = Pick<SupabaseClient, "from">;

export type LoadedRule<T> = { params: T; ruleVersionId: string | null; version: number | null };

export async function loadRuleParams<S extends z.ZodType>(
  db: AnyDb,
  rule: string,
  schema: S,
  opts: { defaults: z.input<S> | z.output<S>; program?: string; missing?: "defaults" | "throw"; now?: Date },
): Promise<LoadedRule<z.output<S>>>;
export async function loadRuleParams<S extends z.ZodType>(
  db: AnyDb,
  rule: string,
  schema: S,
  opts: { defaults: z.input<S> | z.output<S>; program?: string; missing: "null"; now?: Date },
): Promise<LoadedRule<z.output<S>> | null>;
export async function loadRuleParams<S extends z.ZodType>(
  db: AnyDb,
  rule: string,
  schema: S,
  opts: { defaults: z.input<S> | z.output<S>; program?: string; missing?: "defaults" | "throw" | "null"; now?: Date },
): Promise<LoadedRule<z.output<S>> | null> {
  const now = (opts.now ?? new Date()).toISOString();
  const { data, error } = await db
    .from("rule_version")
    .select("id, version, params")
    .eq("rule", rule)
    .eq("program", opts.program ?? "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new RuleParamsError(rule, null, `rule_version '${rule}' could not be read: ${error.message}`);
  const row = data as { id: string; version: number; params: unknown } | null;
  if (!row) {
    if (opts.missing === "null") return null;
    if (opts.missing === "throw") throw new RuleParamsError(rule, null, `No live rule_version '${rule}'.`);
    return { params: parseRuleParams(rule, schema, undefined, opts.defaults), ruleVersionId: null, version: null };
  }
  return { params: parseRuleParams(rule, schema, row.params, opts.defaults, row.version), ruleVersionId: row.id, version: row.version };
}
