/** Read-only: every partner (name, aliases, type, priority) for the exhibitor checks of the top-100 events research (owner, 19 Nov 2026). */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const [out = "partners-roster.json"] = process.argv.slice(2);
const db = jobDb();
const { data: p, error } = await db.from("partner").select("id, partner_type, is_priority, account:account_id(id, canonical_name, domain, country_code)").limit(1000);
if (error) throw error;
const ids = (p ?? []).map((r: any) => r.account?.id).filter(Boolean);
const { data: al } = await db.from("account_alias").select("account_id, alias").in("account_id", ids);
const rows = (p ?? []).map((r: any) => ({ name: r.account?.canonical_name, aliases: (al ?? []).filter((a) => a.account_id === r.account?.id).map((a) => a.alias), type: r.partner_type, priority: r.is_priority, domain: r.account?.domain, country: r.account?.country_code }))
  .filter((r) => r.name && !/^(flytbase|unassigned)/i.test(r.name)).sort((a, b) => Number(b.priority) - Number(a.priority) || a.name.localeCompare(b.name));
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
console.log(rows.length, "partners;", rows.filter((r) => r.priority).map((r) => r.name).join(", "));
process.exit(0);
