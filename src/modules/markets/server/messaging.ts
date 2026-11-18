import "server-only";
import { cache } from "react";
import { getSavedView } from "@/modules/admin/server";
import { createClient } from "@/shared/supabase/server";
import { fitFromViewFilters, segmentOfAgencyType, suggestMessagingPlaybook, type MessagingSuggestion, type SuggestPlaybook } from "../rules/messaging-suggest";
import { MARKET_SEGMENTS, type MarketSegment } from "../rules/vocab";

// Messaging matrix reads (V7-5c, S-local-39 `messaging_cell`). RLS applies.
// A cell shows the confirmed playbook, else the code suggestion (never AI),
// else "Not set yet" / "No evidence yet".

const MAX = 1000;
const fail = (what: string, message: string): never => {
  throw new Error(`Could not load ${what}: ${message}`);
};

export type MessagingPlaybook = { id: string; name: string; status: "draft" | "ready" };

export type MessagingCellView = {
  country: string;
  segment: MarketSegment;
  dockAccounts: number;
  /** The cell a person set (confirmed or picked by hand); null when the playbook was archived. */
  confirmed: { playbook: MessagingPlaybook; byName: string | null; at: string; byHand: boolean; reason: string | null; note: string | null } | null;
  suggestion: MessagingSuggestion | null;
};

export type MessagingMatrix = {
  playbooks: MessagingPlaybook[];
  cells: Map<string, MessagingCellView>;
};

export const cellKey = (country: string, segment: MarketSegment) => `${country}:${segment}`;

/** Outreach playbooks (not archived) with their Fits view read as a fit. */
const getSuggestPlaybooks = cache(async (): Promise<SuggestPlaybook[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("outreach_playbook").select("id, name, status, fits_view_id").is("archived_at", null).order("name").limit(500);
  if (error) fail("playbooks", error.message);
  const rows = data ?? [];
  const views = new Map<string, { name: string; filters: Record<string, unknown> } | null>();
  await Promise.all(
    [...new Set(rows.map((r) => r.fits_view_id).filter((x): x is string => !!x))].map(async (id) => {
      const v = await getSavedView(id).catch(() => null);
      views.set(id, v && !v.archived && v.page === "accounts" ? { name: v.name, filters: v.filters } : null);
    }),
  );
  return rows.map((r) => {
    const v = r.fits_view_id ? (views.get(r.fits_view_id) ?? null) : null;
    return { id: r.id, name: r.name, status: r.status === "ready" ? "ready" : "draft", fit: v ? fitFromViewFilters(v.filters) : null, fitsViewName: v?.name ?? null };
  });
});

/** Accounts (not merged) holding a dock fact, counted per country and segment. */
async function getDockAccountsBySegment(countries: readonly string[]): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (countries.length === 0) return out;
  const supabase = await createClient();
  const accountCountry = new Map<string, string>();
  for (let from = 0; from < 20000; from += MAX) {
    const { data, error } = await supabase
      .from("claim")
      .select("id, subject_account_id, account:subject_account_id!inner(country_code, merged_into_id)")
      .eq("claim_type", "dock_deployment")
      .neq("status", "archived")
      .in("account.country_code", [...countries])
      .is("account.merged_into_id", null)
      .order("id")
      .range(from, from + MAX - 1);
    if (error) fail("dock facts", error.message);
    for (const c of data ?? []) if (c.subject_account_id && c.account?.country_code) accountCountry.set(c.subject_account_id, c.account.country_code);
    if ((data ?? []).length < MAX) break;
  }
  const ids = [...accountCountry.keys()];
  const types = new Map<string, string | null>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase.from("account_dfr_profile").select("account_id, agency_type").in("account_id", ids.slice(i, i + 200));
    if (error) fail("agency types", error.message);
    for (const p of data ?? []) types.set(p.account_id, p.agency_type);
  }
  for (const [id, cc] of accountCountry) {
    const k = cellKey(cc, segmentOfAgencyType(types.get(id) ?? null));
    out.set(k, (out.get(k) ?? 0) + 1);
  }
  return out;
}

/** The matrix for the given countries (code + name). */
export async function getMessagingMatrix(countries: ReadonlyArray<{ code: string; name: string }>): Promise<MessagingMatrix> {
  const codes = countries.map((c) => c.code);
  const supabase = await createClient();
  const [playbooks, docks, cellRes] = await Promise.all([
    getSuggestPlaybooks(),
    getDockAccountsBySegment(codes),
    codes.length
      ? supabase
          .from("messaging_cell")
          .select("country, segment, playbook_id, suggested_by, suggestion_reason, confirmed_by, confirmed_at, note")
          .in("country", codes)
          .limit(MAX)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (cellRes.error) fail("messaging cells", cellRes.error.message);
  const stored = cellRes.data ?? [];
  const byId = new Map(playbooks.map((p) => [p.id, { id: p.id, name: p.name, status: p.status }]));
  const people = new Set(stored.map((r) => r.confirmed_by).filter((x): x is string => !!x));
  const names = new Map<string, string>();
  if (people.size) {
    const { data } = await supabase.from("app_user").select("id, display_name, email").in("id", [...people]);
    for (const u of data ?? []) names.set(u.id, u.display_name ?? u.email ?? "a person");
  }
  const storedBy = new Map(stored.map((r) => [`${r.country}:${r.segment}`, r]));
  const cells = new Map<string, MessagingCellView>();
  for (const c of countries) {
    for (const segment of MARKET_SEGMENTS) {
      const key = cellKey(c.code, segment);
      const dockAccounts = docks.get(key) ?? 0;
      const row = storedBy.get(key);
      const pb = row?.playbook_id ? byId.get(row.playbook_id) : undefined;
      const confirmed =
        row && pb && row.confirmed_at
          ? {
              playbook: pb,
              byName: row.confirmed_by ? (names.get(row.confirmed_by) ?? null) : null,
              at: row.confirmed_at,
              byHand: row.suggested_by !== "code",
              reason: row.suggestion_reason,
              note: row.note,
            }
          : null;
      cells.set(key, {
        country: c.code,
        segment,
        dockAccounts,
        confirmed,
        suggestion: suggestMessagingPlaybook({ country: c.code, countryName: c.name, segment, dockAccounts }, playbooks),
      });
    }
  }
  return { playbooks: playbooks.map((p) => ({ id: p.id, name: p.name, status: p.status })), cells };
}

/** The confirmed playbook for one country and segment (outreach wizard: "Recommended for this audience"). */
export async function getConfirmedMessagingPlaybookId(country: string, segment: MarketSegment): Promise<string | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messaging_cell")
    .select("playbook_id, confirmed_at")
    .eq("country", country)
    .eq("segment", segment)
    .maybeSingle();
  if (error) fail("messaging cell", error.message);
  return data?.confirmed_at ? (data.playbook_id ?? null) : null;
}

/** The current code suggestion for one cell (the Confirm action re-checks it server-side). */
export async function getMessagingSuggestion(country: { code: string; name: string }, segment: MarketSegment): Promise<MessagingSuggestion | null> {
  const m = await getMessagingMatrix([country]);
  return m.cells.get(cellKey(country.code, segment))?.suggestion ?? null;
}
