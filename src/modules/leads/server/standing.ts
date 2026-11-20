import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/shared/db/types";
import { MAX_ROWS, inChunks, selectIn } from "@/shared/paging";
import { LEAD_STATES, NOT_LISTED_MISSING, type LeadState } from "../rules/board-column";
import type { LeadMissingPart } from "../rules/qualification";
import { LEAD_STATUSES } from "../rules/vocab";

/**
 * The one reader of rule 9.12 standings outside the Leads page (S-local-77): `v_lead_standing`, the same body as
 * `v_lead_board`, for every account with any 9.12 part. Priority accounts, the Signals next step, the
 * `detect_changes` job and the Dashboard counts read the parts from here; an account not listed misses every part
 * (`NOT_LISTED_MISSING`). Works with the person's client (RLS) or the job's service client.
 */
type Db = SupabaseClient<Database>;

const MISSING = ["confirmed_dji_dock", "dji_dock_not_live", "dji_dock_too_old", "approachable_champion", "tier"] as const;
const standingRow = z.object({
  account_id: z.uuid(),
  tier: z.number().int().nullable(),
  missing: z.array(z.enum(MISSING)),
  lead_id: z.uuid().nullable(),
  lead_status: z.enum(LEAD_STATUSES).nullable(),
  lead_state: z.enum(LEAD_STATES).nullable(),
});
const COLUMNS = "account_id, tier, missing, lead_id, lead_status, lead_state";

export type LeadStanding = {
  accountId: string;
  /** Effective tier (Fit + Intent, a hand-set tier wins); null = not scored. */
  tier: number | null;
  missing: LeadMissingPart[];
  /** The open lead (MQL), if any. */
  openLeadId: string | null;
  state: LeadState | null;
};

function toStanding(r: z.infer<typeof standingRow>): LeadStanding {
  const open = r.lead_id && r.lead_status && r.lead_status !== "disqualified" ? r.lead_id : null;
  return { accountId: r.account_id, tier: r.tier, missing: r.missing, openLeadId: open, state: r.lead_state };
}

/** Standings by account: every listed account when `accountIds` is left out, else only those (150 ids a request). */
export async function readLeadStandings(db: Db, accountIds?: readonly string[]): Promise<Map<string, LeadStanding>> {
  const rows: unknown[] = [];
  if (accountIds === undefined) {
    // Every page of the view, four requests at a time (each page re-runs the view, ~0.6 s; about 3,000 rows today).
    for (let first = 0; ; first += 4 * MAX_ROWS) {
      const pages = await Promise.all(
        [0, 1, 2, 3].map(async (k) => {
          const from = first + k * MAX_ROWS;
          const { data, error } = await db.from("v_lead_standing").select(COLUMNS).order("account_id").range(from, from + MAX_ROWS - 1);
          if (error) throw new Error(`Could not load lead standings: ${error.message}`);
          return data ?? [];
        }),
      );
      for (const p of pages) rows.push(...p);
      if (pages.some((p) => p.length < MAX_ROWS)) break;
    }
  } else {
    // 150 ids a request, four chunks at a time (S-local-95: was one chunk after another).
    rows.push(...(await selectIn(accountIds, (part, from, to) => db.from("v_lead_standing").select(COLUMNS).in("account_id", part).order("account_id").range(from, to), { what: "lead standings" })));
  }
  return new Map(z.array(standingRow).parse(rows).map((r) => [r.account_id, toStanding(r)]));
}

/** What an account still misses for 9.12: its standing's parts, else every part. */
export function missingOf(standings: ReadonlyMap<string, LeadStanding>, accountId: string): LeadMissingPart[] {
  return [...(standings.get(accountId)?.missing ?? NOT_LISTED_MISSING)];
}

/** Open leads (MQL) that have a Champion Brief, by lead id (for the next best action). */
export async function leadsWithBrief(db: Db, leadIds: readonly string[]): Promise<Set<string>> {
  // 150 ids a request, four at a time (S-local-95). One row per lead id, so a chunk never passes 1,000 rows.
  const rows = await inChunks(leadIds, async (part) => {
    const { data, error } = await db.from("lead").select("id, brief_id").in("id", part);
    if (error) throw new Error(`Could not load the lead briefs: ${error.message}`);
    return data ?? [];
  });
  return new Set(rows.flatMap((l) => (l.brief_id ? [l.id] : [])));
}
