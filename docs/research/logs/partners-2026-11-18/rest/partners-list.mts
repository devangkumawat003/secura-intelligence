import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const { data, error } = await db.from("partner").select("*, account:account!partner_account_id_fkey(canonical_name, country_code)").limit(1000);
console.log(error?.message, data?.length);
for (const r of (data ?? []) as any[]) console.log(r.account?.canonical_name, "\t", r.account?.country_code, "\t", JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k]) => !["account","id","account_id","created_at","updated_at"].includes(k)))).slice(0,150));
process.exit(0);
