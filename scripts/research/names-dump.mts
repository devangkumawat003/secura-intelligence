/**
 * Match review helper (read-only): every agency name waiting in one country, with the best account matches and where
 * the name was read, so a person (or a delegated reviewer) can write the link map for link-names.mts.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/names-dump.mts <cc>
 *   ACCOUNTS=<file of account ids> SINCE=<ISO time>: only names read on pages saved for those accounts since then (a Kundli run).
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

const CC = (process.argv[2] ?? "").toUpperCase();
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

type Pending = { raw_text: string; name_en: string | null; agency_type: string | null; domain: string | null; mention_ids: string[]; mentions: number; parked: number; parked_questions: string | null };
const pending: Pending[] = [];
for (let o = 0; ; o += 1000) {
  const { data, error } = await db.from("v_pending_names").select("raw_text, name_en, agency_type, domain, mention_ids, mentions, parked, parked_questions").eq("country", CC).range(o, o + 999);
  if (error) throw error;
  pending.push(...((data ?? []) as Pending[]));
  if ((data ?? []).length < 1000) break;
}
const { data: accs } = await db.from("account").select("id, canonical_name, native_name, kind, domain").eq("country_code", CC).is("merged_into_id", null).limit(5000);
const byId = new Map((accs ?? []).map((a) => [a.id, a]));
const flat = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

if (process.env.ACCOUNTS && process.env.SINCE) {
  const { readFileSync } = await import("node:fs");
  const accIds = readFileSync(process.env.ACCOUNTS, "utf8").split(/\s+/).filter((x) => /^[0-9a-f-]{36}$/.test(x));
  const items = new Set<string>();
  const { data: hits } = await db.from("feed_hit").select("source_item_id").in("account_hint_id", accIds).gte("found_at", process.env.SINCE).limit(5000);
  (hits ?? []).forEach((h) => items.add(h.source_item_id));
  const mids = new Set<string>(); const list = [...items];
  for (let i = 0; i < list.length; i += 100) { const { data } = await db.from("mention").select("id").in("source_item_id", list.slice(i, i + 100)).limit(5000); (data ?? []).forEach((m) => mids.add(m.id)); }
  const keep = pending.filter((p) => p.mention_ids.some((m) => mids.has(m)));
  pending.length = 0; pending.push(...keep);
}
pending.sort((a, b) => b.parked - a.parked);
console.log(`${CC}: ${pending.length} names waiting, ${accs?.length ?? 0} accounts in the country`);
for (const p of pending) {
  const seen = new Map<string, number>();
  for (const q of [p.raw_text, p.name_en].filter(Boolean) as string[]) {
    const { data } = await db.rpc("top_account_matches", { p_name: q, p_country_code: CC, p_limit: 3 });
    for (const m of data ?? []) seen.set(m.account_id, Math.max(seen.get(m.account_id) ?? 0, m.score));
  }
  console.log(`\n=== NAME "${flat(p.raw_text)}" · EN: ${p.name_en ?? "-"} · type: ${p.agency_type ?? "-"} · domain: ${p.domain ?? "-"} · ${p.mentions} mentions · ${p.parked} parked (${p.parked_questions ?? "-"})`);
  const missing = [...seen.keys()].filter((id) => !byId.has(id));
  if (missing.length) {
    const { data: more } = await db.from("account").select("id, canonical_name, native_name, kind, domain, country_code, merged_into_id").in("id", missing);
    for (const a of more ?? []) byId.set(a.id, a);
  }
  for (const [id, score] of [...seen].sort((a, b) => b[1] - a[1])) {
    const a = byId.get(id) as { canonical_name: string; native_name: string | null; kind: string | null; domain?: string | null; country_code?: string | null; merged_into_id?: string | null } | undefined;
    console.log(`   candidate ${Math.round(score * 100)}%: ${a?.canonical_name ?? "?"} | native: ${a?.native_name ?? "-"} | ${a?.kind ?? "-"} | ${a?.domain ?? "-"} | ${a?.country_code ?? CC}${a?.merged_into_id ? " | MERGED" : ""} | ${id}`);
  }
  const { data: ms } = await db.from("mention").select("text_prefix, raw_text, text_suffix, source_item(title, url)").in("id", p.mention_ids.slice(0, 3));
  for (const m of ms ?? []) {
    const si = m.source_item as { title: string | null; url: string } | null;
    console.log(`   seen: "…${flat(m.text_prefix).slice(-160)} [[${flat(m.raw_text)}]] ${flat(m.text_suffix).slice(0, 160)}…" · ${flat(si?.title).slice(0, 90)} · ${si?.url ?? "?"}`);
  }
}
