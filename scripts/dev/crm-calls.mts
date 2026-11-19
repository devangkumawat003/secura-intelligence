/**
 * Runs the FlytForce calls and notes sync once (owner decision 19 Nov 2026, S-local-82), the same code as the radar
 * worker's crmcalls lane. Read-only on FlytForce; never reads emails.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/crm-calls.mts [--company <FlytForce company id> ...] [--full]
 */
import { runCrmRecordsSync } from "@/modules/crm/server";

const companies: string[] = [];
for (let i = 2; i < process.argv.length; i++) if (process.argv[i] === "--company" && process.argv[i + 1]) companies.push(process.argv[++i] as string);
const full = process.argv.includes("--full");
const r = await runCrmRecordsSync({ trigger: "job", ...(companies.length ? { companyIds: companies } : {}), full, log: (m) => console.log(m) });
console.log(r.outcome, "·", r.message);
if ("counts" in r && r.counts) for (const it of r.counts.items) console.log(`${it.created ? "new " : "same"} ${it.itemId} · ${it.account} · ${it.type} · ${it.title}`);
process.exit(r.outcome === "failed" ? 1 : 0);
