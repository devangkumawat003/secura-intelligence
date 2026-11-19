/**
 * Account and Contact History in screen words (remediation plan Phase 5 item 6, owner-approved 19 Nov 2026).
 * `audit_log` stores field names and raw values (`claim_type`, `dock_deployment`, ids); the History tables show
 * the app's existing words instead (Salesforce Field History: Field, Original value, New value). Pure.
 */
import { CONFIDENCE_WORDS, V7_CONTACT_WORDS, V7_SIGNAL_WORDS } from "@/shared/ui/words";
import { CLAIM_TYPE_LABELS } from "../ui/labels";

/** Audit field and value-object keys → the word the screens already use. */
export const HISTORY_FIELD_WORDS: Readonly<Record<string, string>> = {
  tier: "Tier",
  fit_override: "Tier (set by hand)",
  confidence: "Evidence",
  confidence_override: "Evidence (set by hand)",
  contact_status: "Status",
  status: "Status",
  stage: "Stage",
  stage_scope: "Dock or drone stage",
  scope: "Dock or drone stage",
  claim_type: "Fact type",
  type: "Type",
  kind: "Type",
  event_date: "Event date",
  date: "Date",
  precision: "Date precision",
  words: "Quote",
  value: "Value",
  fields: "Fields",
  vendor: "Maker",
  model: "Model",
  count: "How many",
  site: "Where",
  split_to: "Split into",
  split_from: "Split from",
  merged_into: "Merged into",
  set_parent: "Parent account",
  parent: "Parent account",
  correct_fields: "Corrected fields",
  canonical_name: "Name",
  native_name: "Name in its own language",
  name: "Name",
  full_name: "Name",
  title: "Title",
  domain: "Website",
  warm_paths: "Warm introductions",
  set_way_in: "Warm introduction",
  triage: "Follow-up",
  owner: "Owner",
  owner_user_id: "Owner",
  due_date: "Due date",
  next_action: "Next step",
  next_step: "Next step",
  created: "Created",
  best_match: "Closest match",
  added: "Added",
  seen: "Seen",
  gone: "No longer found",
};

/** Keys that only hold ids or internal counters: never shown. */
const HIDDEN_KEYS = new Set(["account", "account_id", "person", "person_id", "claim", "pages", "evidence", "import_row", "mention", "best_score", "parked_moved"]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STAGES = V7_SIGNAL_WORDS.stages;
const CONTACT_STATUS = V7_CONTACT_WORDS.status as Readonly<Record<string, string>>;
const OTHER_VALUES: Readonly<Record<string, string>> = {
  // Legacy confidence names (before V7) and the claim follow-up states.
  confirmed: "Verified",
  unverified: "Single weak source",
  contradicted: "Sources disagree",
  new: "Not checked yet",
  reviewed: "Checked",
  archived: "Set aside",
  candidate: "Possible champion",
  engaged: "In touch",
  lost: "No longer a champion",
  dock: "Dock stage",
  drone: "Drone stage",
  agency: "Agency",
  year: "Year",
  month: "Month",
  day: "Day",
};

const sentence = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

/** A field name in screen words; an unknown name as plain words, never with underscores. */
export function historyFieldWord(field: string | null): string {
  if (!field) return "Record";
  return HISTORY_FIELD_WORDS[field] ?? sentence(field.replace(/_/g, " "));
}

/** A stored code (`dock_deployment`, `sources_disagree`, `decision_maker`) in screen words; other text as is. */
export function historyValueWord(v: string): string {
  return (
    CLAIM_TYPE_LABELS[v] ??
    (CONFIDENCE_WORDS as Readonly<Record<string, { label: string }>>)[v]?.label ??
    STAGES[v] ??
    CONTACT_STATUS[v] ??
    OTHER_VALUES[v] ??
    v
  );
}

/** A jsonb audit value as plain text: user ids become names, other ids and internal counters are left out. */
export function historyValue(v: unknown, names: ReadonlyMap<string, string>): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "string") return names.get(v) ?? (UUID.test(v) ? "Another record" : historyValueWord(v));
  if (typeof v === "number") return v.toLocaleString("en-GB");
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (Array.isArray(v)) return v.map((x) => historyValue(x, names)).join(", ") || "—";
  if (typeof v === "object") {
    const entries = Object.entries(v as Record<string, unknown>).filter(
      ([k, x]) => !HIDDEN_KEYS.has(k) && x !== null && x !== "" && !(typeof x === "string" && UUID.test(x) && !names.has(x)),
    );
    if (entries.length === 0) return "—";
    if (entries.length === 1) return historyValue(entries[0]?.[1], names);
    return entries.map(([k, x]) => `${historyFieldWord(k)}: ${historyValue(x, names)}`).join("; ").slice(0, 240);
  }
  return "—";
}
