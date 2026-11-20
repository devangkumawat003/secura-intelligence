/**
 * Contacts list and record (rule 9.6, S-local-33, boards V7_Contacts /
 * V7_Contact): pure helpers. Client-safe. Screen words come from
 * `V7_CONTACT_WORDS` in `@/shared/ui/words`.
 */
import { V7_CONTACT_WORDS } from "@/shared/ui/words";
import { CONTACT_STATUSES, isContactStatus, type ContactEmailState, type ContactStatus } from "./vocab";

/** Status word; null is "Not checked yet". */
export function contactStatusWord(status: ContactStatus | null | undefined): string {
  return status ? V7_CONTACT_WORDS.status[status] : V7_CONTACT_WORDS.statusNotSet;
}

export function emailStateWord(state: ContactEmailState): string {
  return V7_CONTACT_WORDS.email[state];
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** "Role last confirmed": "Sep 2026" from employment `last_verified_at`, else "Not dated". */
export function roleLastConfirmedWord(iso: string | null | undefined): string {
  if (!iso) return V7_CONTACT_WORDS.notDated;
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return Number.isNaN(d.getTime()) ? V7_CONTACT_WORDS.notDated : `${MONTHS[d.getUTCMonth()] ?? ""} ${d.getUTCFullYear()}`;
}

/** Quick views of the Contacts list (board V7_Contacts). */
export const CONTACT_VIEWS = ["tier12", "champions", "decision_makers", "all"] as const;
export type ContactView = (typeof CONTACT_VIEWS)[number];
export const isContactView = (v: string): v is ContactView => (CONTACT_VIEWS as readonly string[]).includes(v);

/** The `status` filter accepts a status or "none" (Not checked yet). */
export type ContactStatusFilter = ContactStatus | "none" | "";
export function parseStatusFilter(v: string): ContactStatusFilter {
  if (v === "none") return "none";
  return isContactStatus(v) ? v : "";
}
export const STATUS_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  ...CONTACT_STATUSES.map((s) => ({ value: s, label: V7_CONTACT_WORDS.status[s] })),
  { value: "none", label: V7_CONTACT_WORDS.statusNotSet },
];

/** Search text made safe for a PostgREST `or(...ilike...)` filter: letters, digits, spaces, dashes, dots, apostrophes. */
export function safeSearch(q: string): string {
  return q
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s.'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

/**
 * Rows used to count the quick views: one per person at an account, or (S-local-95) one per
 * (status, tier) group with its row count `n` from contact_list_summary().
 */
export type ContactCountRow = { contactStatus: ContactStatus | null; tier: number | null; n?: number };

export function countContactViews(rows: ContactCountRow[]): Record<ContactView, number> {
  const out: Record<ContactView, number> = { tier12: 0, champions: 0, decision_makers: 0, all: 0 };
  for (const r of rows) {
    const n = r.n ?? 1;
    out.all += n;
    if (r.tier === 1 || r.tier === 2) out.tier12 += n;
    if (r.contactStatus === "champion") out.champions += n;
    if (r.contactStatus === "decision_maker") out.decision_makers += n;
  }
  return out;
}

/** "Decision maker, proposed by AI. No email or phone yet" (board status line). */
export function contactStatusLine(input: {
  status: ContactStatus | null;
  origin: "manual" | "ai" | "rule" | null;
  aiProposed: ContactStatus | null;
  emailState: ContactEmailState;
  former: boolean;
}): string {
  const parts: string[] = [];
  if (input.status) parts.push(V7_CONTACT_WORDS.status[input.status]);
  else if (input.aiProposed) parts.push(`${V7_CONTACT_WORDS.status[input.aiProposed]}, ${V7_CONTACT_WORDS.proposedByAiInline}`);
  else parts.push(V7_CONTACT_WORDS.statusNotSet);
  if (input.former) parts.push(V7_CONTACT_WORDS.former);
  const head = parts.join(", ");
  return input.emailState === "not_found" ? `${head}. No email or phone yet` : head;
}

/** CSV of the selected contact rows (bulk Export). Professional fields only (NFR-4). */
export type ContactCsvRow = { name: string; title: string; account: string; status: string; email: string; roleLastConfirmed: string; whereToMeet: string };
export function contactsCsv(rows: ContactCsvRow[]): string {
  const cols = V7_CONTACT_WORDS.columns;
  const head = [cols.name, cols.title, cols.account, cols.status, cols.email, cols.roleLastConfirmed, cols.whereToMeet];
  const cell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const lines = [head, ...rows.map((r) => [r.name, r.title, r.account, r.status, r.email, r.roleLastConfirmed, r.whereToMeet])];
  return lines.map((l) => l.map(cell).join(",")).join("\n");
}
