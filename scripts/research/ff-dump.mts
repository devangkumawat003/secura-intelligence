// Read-only: FlytForce companies and contacts (work fields only), through the app's own read-only client (listing tools only).
// For deduping a lead list against FlytForce. Writes nothing to the CRM or the database.
//   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/ff-dump.mts <out.json>
import fs from "node:fs";
import { flytforceSource } from "@/modules/crm/server/flytforce-client";

const url = process.env.FLYTFORCE_MCP_URL;
const key = process.env.FLYTFORCE_API_KEY;
if (!url || !key) throw new Error("FLYTFORCE_MCP_URL and FLYTFORCE_API_KEY are needed in .env.local");
const src = flytforceSource(url, key);
const companies = await src.listCompanies();
const contacts = await src.listContacts();
fs.writeFileSync(process.argv[2] ?? "ff.json", JSON.stringify({ companies, contacts }));
console.log({ companies: companies.length, contacts: contacts.length });
