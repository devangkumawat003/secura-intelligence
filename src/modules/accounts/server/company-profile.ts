import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/**
 * S-local-109 (owner, 20 Nov 2026): what the About this company card shows on an SSP account, from its accepted facts
 * (company_revenue, service_offered, client_served; never archived, never Sources disagree) and v_ssp_competitors.
 */
export type CompanyProfile = {
  segment: "dfr" | "ssp" | null;
  revenue: { claimId: string; amount: number; currency: string; fiscalYear: number; basis: string | null; scope: string } | null;
  services: Array<{ service: string; claimId: string }>;
  drone: Record<"drones" | "docked_drones" | "autonomous_drones", string | null>;
  customers: Array<{ claimId: string; name: string; sector: string; droneService: boolean }>;
  competitors: Array<{ accountId: string; name: string; reason: string; isDji: boolean; claimId: string }>;
};

const claimRow = z.object({ id: z.uuid(), claim_type: z.string(), value: z.record(z.string(), z.unknown()).nullable(), confidence: z.string(), confidence_override: z.string().nullable(), updated_at: z.string() });

export async function getCompanyProfile(accountId: string): Promise<CompanyProfile> {
  await requireUser();
  const supabase = await createClient();
  const [acc, facts, comp] = await Promise.all([
    supabase.from("account").select("segment").eq("id", accountId).maybeSingle(),
    supabase
      .from("claim")
      .select("id, claim_type, value, confidence, confidence_override, updated_at")
      .eq("subject_account_id", accountId)
      .in("claim_type", ["company_revenue", "service_offered", "client_served"])
      .neq("status", "archived")
      .order("updated_at", { ascending: false })
      .limit(500),
    supabase.from("v_ssp_competitors").select("competitor_account_id, competitor_name, reason, is_dji, proof_claim_id, strength").eq("account_id", accountId).order("strength", { ascending: false }).order("competitor_name").limit(50),
  ]);
  if (acc.error) throw new Error(`Could not load the account: ${acc.error.message}`);
  if (facts.error) throw new Error(`Could not load the company facts: ${facts.error.message}`);
  if (comp.error) throw new Error(`Could not load the competitors: ${comp.error.message}`);
  const rows = z.array(claimRow).parse(facts.data ?? []).filter((c) => (c.confidence_override ?? c.confidence) !== "sources_disagree");
  const str = (v: unknown) => (typeof v === "string" ? v : null);

  const rev = rows
    .filter((c) => c.claim_type === "company_revenue")
    .map((c) => ({ c, year: Number(c.value?.fiscal_year ?? 0) }))
    .sort((a, b) => b.year - a.year)[0];
  const services = new Map<string, string>();
  for (const c of rows) if (c.claim_type === "service_offered" && str(c.value?.service) && !services.has(str(c.value?.service)!)) services.set(str(c.value?.service)!, c.id); // checked just before
  const customers = new Map<string, CompanyProfile["customers"][number]>();
  for (const c of rows) {
    const name = c.claim_type === "client_served" ? str(c.value?.client_name) : null;
    if (!name || customers.has(name.toLowerCase())) continue;
    customers.set(name.toLowerCase(), { claimId: c.id, name, sector: str(c.value?.sector) ?? "other", droneService: c.value?.drone_service === true });
  }
  const seen = new Set<string>();
  const competitors: CompanyProfile["competitors"] = [];
  for (const r of comp.data ?? []) {
    if (!r.competitor_account_id || seen.has(r.competitor_account_id)) continue;
    seen.add(r.competitor_account_id);
    competitors.push({ accountId: r.competitor_account_id, name: r.competitor_name ?? "", reason: r.reason ?? "drones", isDji: r.is_dji ?? false, claimId: r.proof_claim_id ?? "" });
  }
  const seg = acc.data?.segment;
  return {
    segment: seg === "dfr" || seg === "ssp" ? seg : null,
    revenue: rev
      ? { claimId: rev.c.id, amount: Number(rev.c.value?.amount ?? 0), currency: str(rev.c.value?.currency) ?? "", fiscalYear: rev.year, basis: str(rev.c.value?.basis), scope: str(rev.c.value?.scope) ?? "company" }
      : null,
    services: [...services.entries()].map(([service, claimId]) => ({ service, claimId })),
    drone: { drones: services.get("drones") ?? null, docked_drones: services.get("docked_drones") ?? null, autonomous_drones: services.get("autonomous_drones") ?? null },
    customers: [...customers.values()],
    competitors,
  };
}
