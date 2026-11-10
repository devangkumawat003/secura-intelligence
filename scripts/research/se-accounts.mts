/** Read-only: SE accounts by kind of name, and children without a parent among the new segment rows. */
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const all: { id: string; canonical_name: string; native_name: string | null; parent_account_id: string | null }[] = [];
for (let o = 0; ; o += 1000) {
  const { data, error } = await db.from("account").select("id, canonical_name, native_name, parent_account_id").eq("country_code", "SE").is("merged_into_id", null).range(o, o + 999);
  if (error) throw error;
  all.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
console.log("SE accounts:", all.length);
const byName = new Map(all.map((a) => [a.id, a.native_name ?? a.canonical_name]));
for (const n of ["Hemvärnet", "Militärpolisbataljon 1", "Stockholm Arlanda Airport", "Kiruna Airport", "Polisregion Syd"]) {
  const a = all.find((x) => (x.native_name ?? x.canonical_name) === n);
  console.log(n, "→", a ? (a.parent_account_id ? byName.get(a.parent_account_id) : "NO PARENT") : "missing");
}
for (const a of all) if (process.argv[2] && (a.native_name ?? a.canonical_name).includes(process.argv[2])) console.log(a.id, a.native_name ?? a.canonical_name);
