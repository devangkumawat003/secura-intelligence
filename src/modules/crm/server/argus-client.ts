import "server-only";
import { readFile } from "node:fs/promises";
import { companyFromArgus, contactFromArgus, crmFixtureSchema, type CrmCompany, type CrmContact } from "../rules/argus-map";
import { McpClient, withRetry } from "./mcp-client";

/**
 * Read-only access to one CRM. Two kinds of source:
 *  - a live MCP server (Argus: `argusSource`, FlytForce: `flytforceSource`);
 *  - a local fixture file in the normalised shape (`fixtureSource`), for
 *    dogfood and tests. Nothing here writes to a CRM.
 */
export interface CrmSource {
  readonly name: string;
  listCompanies(): Promise<CrmCompany[]>;
  listContacts(): Promise<CrmContact[]>;
}

// ---------------------------------------------------------------------------
// Argus (MCP). Tool contract the sync needs (docs/design/crm-sync.md):
//   list_accounts({ limit, offset })  → rows mapped by companyFromArgus
//   list_contacts({ limit, offset })  → rows mapped by contactFromArgus
// Step 0 finding (30 Oct 2026): Argus does not expose them yet.
// ---------------------------------------------------------------------------

export const ARGUS_ACCOUNTS_TOOL = "list_accounts";
export const ARGUS_CONTACTS_TOOL = "list_contacts";
const ARGUS_PAGE = 200;

export function argusSource(url: string, key: string): CrmSource {
  const client = new McpClient(url, key, "Argus");
  const ensureTools = async () => {
    const tools = await withRetry(() => client.listTools());
    const missing = [ARGUS_ACCOUNTS_TOOL, ARGUS_CONTACTS_TOOL].filter((t) => !tools.includes(t));
    if (missing.length > 0) {
      throw new Error(
        `Argus does not expose ${missing.join(" and ")} yet (it has ${tools.length} tools: support issues, feature requests, releases, bugs). Ask the Argus owner to add read-only account and contact listing, or dogfood on ARGUS_FIXTURE_FILE.`,
      );
    }
  };
  return {
    name: "Argus (MCP)",
    async listCompanies() {
      await ensureTools();
      return (await client.callAll(ARGUS_ACCOUNTS_TOOL, {}, ARGUS_PAGE)).map(companyFromArgus).filter((c): c is CrmCompany => c !== null);
    },
    async listContacts() {
      await ensureTools();
      return (await client.callAll(ARGUS_CONTACTS_TOOL, {}, ARGUS_PAGE)).map(contactFromArgus).filter((c): c is CrmContact => c !== null);
    },
  };
}

// ---------------------------------------------------------------------------
// Fixture file
// ---------------------------------------------------------------------------

export function fixtureSource(file: string): CrmSource {
  const load = async () => crmFixtureSchema.parse(JSON.parse(await readFile(file, "utf8")));
  return {
    name: `fixture ${file}`,
    async listCompanies() {
      return (await load()).companies;
    },
    async listContacts() {
      return (await load()).contacts;
    },
  };
}
