// Read-only: event series whose name matches a pattern, with editions (batch rest, 18 Nov 2026).
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
for (const p of process.argv.slice(2)) {
  const { data } = await db.from("event_series").select("id, name, usual_country_code, event_edition(year, edition_label, start_date, city)").ilike("name", `%${p}%`).limit(20);
  for (const s of data ?? []) console.log(`[${p}] ${s.name} | ${s.usual_country_code} | ${s.id} | ${JSON.stringify((s as any).event_edition)}`);
}
process.exit(0);
