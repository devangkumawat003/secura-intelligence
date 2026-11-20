/** READ-ONLY dump of every AI research_answer (any status) with its page, and the people named, for the classifier. */
import fs from "node:fs";
import { loadEnv, serviceClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib";
const db = serviceClient(loadEnv());
const out = process.argv[2] ?? "rows-all.json";
const rows: unknown[] = [];
for (let f = 0; ; f += 1000) {
  let data: unknown[] | null = null;
  for (let a = 0; a < 4; a++) {
    const r = await db
      .from("research_answer")
      .select("id, account_id, mention_id, person_id, question, field, value, words, status, decided_by, decided_at, reason, reason_note, verifier_verdict, verifier_reason, source_item_id, group_key, created_at, claim_id, source_item(url, title, tier, capture_kind, origin_item_id, publish_date, language)")
      .eq("origin", "ai")
      .order("id")
      .range(f, f + 999);
    if (!r.error) { data = r.data; break; }
    await new Promise((x) => setTimeout(x, 2000));
  }
  if (!data) throw new Error("read failed");
  rows.push(...data);
  if (data.length < 1000) break;
}
const personIds = [...new Set((rows as { person_id: string | null }[]).map((r) => r.person_id).filter((x): x is string => !!x))];
const people: Record<string, string> = {};
for (let i = 0; i < personIds.length; i += 200) {
  const { data } = await db.from("person").select("id, full_name").in("id", personIds.slice(i, i + 200));
  for (const p of data ?? []) people[p.id] = p.full_name;
}
const users: Record<string, string> = {};
for (const u of (await db.from("app_user").select("id, email")).data ?? []) users[u.id] = u.email;
fs.writeFileSync(out, JSON.stringify({ rows, people, users }));
console.error(`rows ${rows.length}, people ${Object.keys(people).length}`);
