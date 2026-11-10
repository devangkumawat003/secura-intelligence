// Read-only: id, url, title, date and tier of every saved page, for the Europe report sources list.
//   npx tsx --env-file=.env.local scripts/research/source-index.mts <out.json>
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const out: unknown[] = [];
for (let f = 0; ; f += 1000) {
  const { data, error } = await db.from("source_item").select("id, url, title, publish_date, tier, publisher").range(f, f + 999);
  if (error) throw error;
  out.push(...(data ?? []));
  if ((data ?? []).length < 1000) break;
}
fs.writeFileSync(process.argv[2]!, JSON.stringify(out));
console.log(out.length);
