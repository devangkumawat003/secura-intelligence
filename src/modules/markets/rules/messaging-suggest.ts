/**
 * Messaging matrix (V7-5c, S-local-39 `messaging_cell`): code suggests one
 * outreach playbook per country x segment from data only, never AI. A person
 * confirms the suggestion or picks a playbook by hand (board V7_Messaging:
 * "Code suggests each cell from accepted facts that match a playbook trigger;
 * marketing confirms it").
 *
 * A playbook's trigger is its Fits view (a saved Accounts view): the view's
 * `country` and `agencyType` filters say which cells it fits. A cell has
 * evidence when at least one account of that segment in that country holds a
 * dock fact. No evidence → no suggestion ("No evidence yet").
 */
import type { MarketSegment } from "./vocab";
import { SEGMENT_WORDS } from "./vocab";

const POLICE_TYPES = new Set(["police_local", "police_national", "military_police"]);

/** Agency type (accounts module, FR-UNIV-2) → matrix column. Unknown types fall under Other public bodies. */
export function segmentOfAgencyType(type: string | null | undefined): MarketSegment {
  if (type && POLICE_TYPES.has(type)) return "police";
  if (type === "fire") return "fire";
  return "other";
}

export type PlaybookFit = { country: string | null; segment: MarketSegment | null };

/** Read a saved Accounts view's filters as a fit. A view with neither a country nor an agency type fits no cell. */
export function fitFromViewFilters(filters: Record<string, unknown> | null | undefined): PlaybookFit | null {
  if (!filters) return null;
  const c = typeof filters.country === "string" ? filters.country.trim().toUpperCase() : "";
  const t = typeof filters.agencyType === "string" ? filters.agencyType.trim() : "";
  const country = /^[A-Z]{2}$/.test(c) ? c : null;
  const segment = t ? segmentOfAgencyType(t) : null;
  if (!country && !segment) return null;
  return { country, segment };
}

export type SuggestPlaybook = {
  id: string;
  name: string;
  status: "draft" | "ready";
  fit: PlaybookFit | null;
  fitsViewName: string | null;
};

export type SuggestCell = {
  country: string;
  countryName: string;
  segment: MarketSegment;
  /** Accounts of this segment in this country with a dock fact. */
  dockAccounts: number;
};

export type MessagingSuggestion = { playbookId: string; playbookName: string; reason: string };

const fitsCell = (fit: PlaybookFit, cell: SuggestCell) =>
  (fit.country === null || fit.country === cell.country) && (fit.segment === null || fit.segment === cell.segment);

const specificity = (fit: PlaybookFit) => Number(fit.country !== null) + Number(fit.segment !== null);

/**
 * The suggested playbook for one cell, or null. Ranking: the playbook whose
 * Fits view names both the country and the segment beats one naming only
 * one of them; then Ready before Draft; then by name (deterministic).
 */
export function suggestMessagingPlaybook(cell: SuggestCell, playbooks: readonly SuggestPlaybook[]): MessagingSuggestion | null {
  if (cell.dockAccounts <= 0) return null;
  const candidates = playbooks
    .filter((p): p is SuggestPlaybook & { fit: PlaybookFit } => p.fit !== null && fitsCell(p.fit, cell))
    .sort(
      (a, b) =>
        specificity(b.fit) - specificity(a.fit) ||
        Number(b.status === "ready") - Number(a.status === "ready") ||
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id),
    );
  const best = candidates[0];
  if (!best) return null;
  const view = best.fitsViewName ? `Fits view “${best.fitsViewName}”` : "Fits view";
  const covers = [best.fit.segment ? SEGMENT_WORDS[best.fit.segment] : null, best.fit.country ? cell.countryName : null].filter(Boolean).join(" in ");
  const n = cell.dockAccounts;
  const reason = `Suggested because its ${view} covers ${covers}, and ${n} ${n === 1 ? "account" : "accounts"} of this type in ${cell.countryName} ${n === 1 ? "has" : "have"} a dock fact.`;
  return { playbookId: best.id, playbookName: best.name, reason };
}
