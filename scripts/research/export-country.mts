// Read-only export of one country's study from the database (owner decisions 16, 17): every AI suggestion on a page any
// of the country's research sources saved, with its agency (linked account or parked name), page and words. For the report.
//   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/export-country.mts <cc> <out.json>
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const cc = (process.argv[2] ?? "").toLowerCase();
if (!/^[a-z]{2}$/.test(cc) || !process.argv[3]) throw new Error("usage: export-country.mts <cc> <out.json>");
const CC = cc.toUpperCase();
const all = async <T,>(q: (f: number, t: number) => PromiseLike<{ data: T[] | null; error: unknown }>) => { const out: T[] = []; for (let f = 0; ; f += 1000) { const { data, error } = await q(f, f + 999); if (error) throw error; out.push(...(data ?? [])); if ((data ?? []).length < 1000) break; } return out; };
const feeds = await all<{ id: string; name: string; source_url: string | null; kind: string }>((f, t) => db.from("feed").select("id, name, source_url, kind").or(`source_url.like.research:${cc}:%,country.eq.${CC}`).range(f, t));
const fids = feeds.map((x) => x.id);
const hits: { feed_id: string; source_item_id: string; account_hint_id: string | null }[] = [];
for (let i = 0; i < fids.length; i += 50) hits.push(...(await all<{ feed_id: string; source_item_id: string; account_hint_id: string | null }>((f, t) => db.from("feed_hit").select("feed_id, source_item_id, account_hint_id").in("feed_id", fids.slice(i, i + 50)).range(f, t))));
const items = [...new Set(hits.map((h) => h.source_item_id))];
const ans: Record<string, unknown>[] = []; const srcs: Record<string, unknown>[] = [];
for (let i = 0; i < items.length; i += 200) {
  const ids = items.slice(i, i + 200);
  ans.push(...(await all<Record<string, unknown>>((f, t) => db.from("research_answer").select("id, question, field, value, words, words_en, status, account_id, mention_id, source_item_id, created_at").in("source_item_id", ids).range(f, t))));
  srcs.push(...(await all<Record<string, unknown>>((f, t) => db.from("source_item").select("id, url, title, publish_date, fetched_at, tier").in("id", ids).range(f, t))));
}
const mids = [...new Set(ans.map((a) => a.mention_id).filter(Boolean))] as string[];
const ments: Record<string, unknown>[] = [];
for (let i = 0; i < mids.length; i += 200) ments.push(...(await all<Record<string, unknown>>((f, t) => db.from("mention").select("id, raw_text, normalised_text, resolved_account_id").in("id", mids.slice(i, i + 200)).range(f, t))));
const accs = await all<Record<string, unknown>>((f, t) => db.from("account").select("id, canonical_name, native_name, country_code").eq("country_code", CC).is("merged_into_id", null).range(f, t));
fs.writeFileSync(process.argv[3]!, JSON.stringify({ feeds, hits, answers: ans, sources: srcs, mentions: ments, accounts: accs }));
console.log({ feeds: feeds.length, pages: items.length, answers: ans.length, mentions: ments.length, accounts: accs.length });
