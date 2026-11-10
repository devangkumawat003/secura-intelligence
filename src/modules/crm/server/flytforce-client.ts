import "server-only";
import type { CrmCompany, CrmContact } from "../rules/argus-map";
import {
  bestStatus,
  companyFromFlytForce,
  contactFromFlytForce,
  dealFromFlytForce,
  inboundCompanyFromLead,
  partnerFromFlytForce,
  rawFlytForceCompanySchema,
  statusFromDeals,
} from "../rules/flytforce-map";
import type { CrmStatus } from "../rules/vocab";
import type { CrmSource } from "./argus-client";
import { McpClient, withRetry } from "./mcp-client";

/**
 * FlytForce (FlytBase's sales CRM) as a CrmSource, over its MCP server.
 * Read-only: only listing tools are called (the vendor key also has write
 * tools; production must use a vendor_readonly token).
 *
 *  companies = list_companies (+ status from list_deals by company id, falling
 *              back to the deal's end-customer name) + list_partners (kind
 *              partner) + list_inbound_leads (status inbound; company fields only)
 *  contacts  = list_contacts, live record_state only
 */
const PAGE = 1000;

type DealFacts = { status: CrmStatus; pod: string | null; industry: string | null };

export function flytforceSource(url: string, key: string): CrmSource {
  const client = new McpClient(url, key, "FlytForce");
  return {
    name: "FlytForce (MCP)",
    async listCompanies() {
      const [rawDeals, rawCompanies, rawPartners, rawLeads] = await Promise.all([
        client.callAll("list_deals", { fields: "all" }, PAGE),
        client.callAll("list_companies", { fields: "all" }, PAGE),
        client.callAll("list_partners", {}, PAGE),
        withRetry(() => client.callTool("list_inbound_leads", { limit: PAGE })),
      ]);

      // What the deals say about each company (by id, else by end-customer name).
      const byId = new Map<string, { stages: string[]; pod: string | null; industry: string | null }>();
      const byName = new Map<string, { stages: string[]; pod: string | null; industry: string | null }>();
      for (const raw of rawDeals) {
        const d = dealFromFlytForce(raw);
        if (!d) continue;
        const keyId = d.companyId;
        const keyName = d.endCustomer?.trim().toLowerCase() || null;
        for (const [map, k] of [
          [byId, keyId],
          [byName, keyName],
        ] as const) {
          if (!k) continue;
          const e = map.get(k) ?? { stages: [], pod: null, industry: null };
          e.stages.push(d.stage ?? "");
          e.pod = e.pod ?? d.pod;
          e.industry = e.industry ?? d.industry;
          map.set(k, e);
        }
      }
      const factsFor = (id: string, name: string | null): DealFacts => {
        const a = byId.get(id);
        const b = name ? byName.get(name.trim().toLowerCase()) : undefined;
        if (!a && !b) return { status: "none", pod: null, industry: null };
        const status = bestStatus(statusFromDeals(a?.stages ?? []), statusFromDeals(b?.stages ?? []));
        return { status, pod: a?.pod ?? b?.pod ?? null, industry: a?.industry ?? b?.industry ?? null };
      };

      const companies: CrmCompany[] = [];
      for (const raw of rawCompanies) {
        const head = rawFlytForceCompanySchema.safeParse(raw);
        if (!head.success) continue;
        const c = companyFromFlytForce(raw, factsFor(head.data.id, head.data.name ?? null));
        if (c) companies.push(c);
      }
      const partners = rawPartners.map(partnerFromFlytForce).filter((c): c is CrmCompany => c !== null);
      const leads = rawLeads.map(inboundCompanyFromLead).filter((c): c is CrmCompany => c !== null);
      return [...companies, ...partners, ...leads];
    },
    async listContacts() {
      return (await client.callAll("list_contacts", { fields: "all" }, PAGE)).map(contactFromFlytForce).filter((c): c is CrmContact => c !== null);
    },
  };
}
