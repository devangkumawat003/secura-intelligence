/** Read-only: SE accounts with AI suggestions waiting (status proposed), with counts; plus parked (no account) count. */
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const cc = (process.argv[2] ?? "SE").toUpperCase();
const { data: accts } = await db.from("account").select("id, native_name, canonical_name").eq("country_code", cc).is("merged_into_id", null).range(0, 1999);
const ids = (accts ?? []).map((a) => a.id);
const counts = new Map<string, number>();
for (let i = 0; i < ids.length; i += 150) {
  const { data, error } = await db.from("research_answer").select("account_id").eq("status", "proposed").in("account_id", ids.slice(i, i + 150));
  if (error) throw error;
  (data ?? []).forEach((r) => r.account_id && counts.set(r.account_id, (counts.get(r.account_id) ?? 0) + 1));
}
for (const a of accts ?? []) if (counts.get(a.id)) console.log(a.id, counts.get(a.id), a.native_name ?? a.canonical_name);
