import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { missingOf, readLeadStandings, type LeadStanding } from "@/modules/leads/server";
import type { LeadMissingPart } from "@/modules/leads";
import type { Database } from "@/shared/db/types";
import { selectAll } from "@/shared/paging";
import { latestSignalOn, priorityFor, RECENCY_KINDS, type PriorityLevel, type PriorityParams, type RecencyRow } from "../rules/priority";

/**
 * The one place Account priority is worked out (owner decision 14, S-local-77), for the Priority accounts list
 * (person's client, RLS) and the `detect_changes` job (service client) alike:
 *  - the 9.12 parts from `v_lead_standing` (leads module), never a profile shortcut;
 *  - the newest buying signal by when it happened (`latestSignalOn`), read from `v_account_timeline` over the
 *    medium window up to now, every page of it.
 */
type Db = SupabaseClient<Database>;

const recencyRow = z.object({
  account_id: z.uuid(),
  kind: z.string(),
  origin: z.string(),
  happened_on: z.string().nullable(),
  published_on: z.string().nullable(),
  issued_on: z.string().nullable(),
});

/** Newest buying signal (yyyy-mm-dd) per account, among rows dated within [since, now]. */
export async function latestSignalsByAccount(db: Db, sinceIso: string, now: Date): Promise<Map<string, string>> {
  const rows = z.array(recencyRow).parse(
    await selectAll(
      (from, to) =>
        db
          .from("v_account_timeline")
          .select("account_id, kind, origin, happened_on:detail->>happenedOn, published_on:detail->>publishedOn, issued_on:detail->>issuedOn")
          .in("kind", [...RECENCY_KINDS])
          .gte("occurred_at", sinceIso)
          .lte("occurred_at", now.toISOString())
          .order("occurred_at", { ascending: false })
          .order("account_id")
          .order("ref_id")
          .range(from, to),
      { what: "buying signals", cap: 500_000 },
    ),
  );
  const byAccount = new Map<string, RecencyRow[]>();
  for (const r of rows) {
    const list = byAccount.get(r.account_id) ?? [];
    list.push({ kind: r.kind, origin: r.origin, happenedOn: r.happened_on, publishedOn: r.published_on, issuedOn: r.issued_on });
    byAccount.set(r.account_id, list);
  }
  const out = new Map<string, string>();
  for (const [id, list] of byAccount) {
    const latest = latestSignalOn(list, now);
    if (latest) out.set(id, latest);
  }
  return out;
}

export type AccountPriority = { accountId: string; level: PriorityLevel; standing: LeadStanding | null; missing: LeadMissingPart[]; latestSignalOn: string | null };

/**
 * Priority for every account that can be above Low: every account with a 9.12 standing plus every account with a
 * buying signal in the medium window. Any other account is Low (no good tier, no recent signal). An open lead
 * (MQL) is High.
 */
export async function accountPriorities(db: Db, params: PriorityParams, now: Date): Promise<Map<string, AccountPriority>> {
  const since = new Date(now.getTime() - params.mediumSignalDays * 86_400_000).toISOString();
  const [standings, latest] = await Promise.all([readLeadStandings(db), latestSignalsByAccount(db, since, now)]);
  const out = new Map<string, AccountPriority>();
  for (const id of new Set([...standings.keys(), ...latest.keys()])) {
    const standing = standings.get(id) ?? null;
    const missing = standing?.openLeadId ? [] : missingOf(standings, id);
    const latestOn = latest.get(id) ?? null;
    const level = standing?.openLeadId ? "high" : priorityFor({ tier: standing?.tier ?? null, missing, latestSignalAt: latestOn }, params, now);
    out.set(id, { accountId: id, level, standing, missing, latestSignalOn: latestOn });
  }
  return out;
}
