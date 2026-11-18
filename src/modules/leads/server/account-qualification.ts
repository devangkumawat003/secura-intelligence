import "server-only";
import { cache } from "react";
import { z } from "zod";
import { CRM_SYSTEMS, type CrmSystem } from "@/modules/crm";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { getAccountLead } from "./queries";

// Account record › Lead qualification card (remediation plan Phase 1 item 4): the rule 9.12 standing from
// `getAccountLead` (unchanged), plus which suppression row blocks the agency and, for a CRM row, which CRM record.
// CRM names and statuses are shown to signed-in users on this card only; they never go into an AI prompt.

const SUPPRESSION_REASONS = ["customer", "open_deal", "do_not_contact", "opt_out", "other_crm"] as const;
export type AccountSuppressionReason = (typeof SUPPRESSION_REASONS)[number];

/** One unexpired agency-level suppression row (9.9) and, when a CRM sync wrote it, the CRM record behind it. */
export type AccountSuppression = {
  reason: AccountSuppressionReason;
  crm: { system: CrmSystem; name: string | null; status: string | null } | null;
};

const suppressionRow = z.object({ reason: z.enum(SUPPRESSION_REASONS), source: z.string().nullable() });
const crmRow = z.object({ crm_system: z.string(), crm_name: z.string(), crm_status: z.string() });

/** The CRM status that made the sync write each suppression reason (crm/server/sync: live → customer, open_deal → open_deal). */
const STATUS_FOR_REASON: Partial<Record<AccountSuppressionReason, string>> = { customer: "live", open_deal: "open_deal" };

const crmSystemOf = (source: string | null): CrmSystem | null => {
  const m = source?.match(/^crm:(.+)$/);
  const sys = m?.[1];
  return sys && (CRM_SYSTEMS as readonly string[]).includes(sys) ? (sys as CrmSystem) : null;
};

/** Unexpired agency-level suppression rows of one account (`suppression`, same filter as `v_suppression_effective`). */
export const getAccountSuppression = cache(async (accountId: string): Promise<AccountSuppression[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppression")
    .select("reason, source")
    .eq("account_id", accountId)
    .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
    .limit(20);
  if (error) throw new Error(`Could not load suppression rows: ${error.message}`);
  const rows = z.array(suppressionRow).parse(data ?? []);
  if (rows.length === 0) return [];
  const systems = [...new Set(rows.map((r) => crmSystemOf(r.source)).filter((s): s is CrmSystem => s !== null))];
  const links = systems.length
    ? await supabase.from("crm_link").select("crm_system, crm_name, crm_status").eq("account_id", accountId).is("gone_at", null).in("crm_system", systems).limit(50)
    : { data: [], error: null };
  if (links.error) throw new Error(`Could not load CRM records: ${links.error.message}`);
  const crm = z.array(crmRow).parse(links.data ?? []);
  const seen = new Set<string>();
  return rows
    .map((r) => {
      const system = crmSystemOf(r.source);
      if (!system) return { reason: r.reason, crm: null };
      const mine = crm.filter((c) => c.crm_system === system);
      const want = STATUS_FOR_REASON[r.reason];
      const rec = (want ? mine.find((c) => c.crm_status === want) : undefined) ?? mine[0] ?? null;
      return { reason: r.reason, crm: { system, name: rec?.crm_name ?? null, status: rec?.crm_status ?? null } };
    })
    .filter((s) => {
      const k = `${s.reason}|${s.crm?.system ?? ""}|${s.crm?.name ?? ""}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
});

/** Everything the Lead qualification card needs for one account. */
export const getAccountQualification = cache(async (accountId: string) => {
  const user = await requireUser();
  const [{ lead, standing }, suppression] = await Promise.all([getAccountLead(accountId), getAccountSuppression(accountId)]);
  return { lead, standing, suppression, canQualify: user.tokenRole === "approver" || user.tokenRole === "admin" };
});
