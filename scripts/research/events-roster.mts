/**
 * Events research (owner, 18 Nov 2026: "search for events per country and find if the accounts we have attend those events,
 * and who the person is"). Read-only: dumps one country's accounts (names, native name, aliases, region, agency type) and
 * the people currently employed there, so a researcher can match names on event pages to our records. Writes nothing.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/events-roster.mts <cc> <out.json>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const [cc = "", out = ""] = process.argv.slice(2);
if (!/^[a-z]{2}$/i.test(cc) || !out) throw new Error("usage: events-roster.mts <cc> <out.json>");
const CC = cc.toUpperCase();
const db = jobDb();

async function all<T>(q: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q(from, from + 999);
    if (error) throw new Error(error.message);
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

type Acc = { id: string; canonical_name: string; native_name: string | null; region: string | null; kind: string };
const accounts = await all<Acc>((a, b) =>
  db.from("account").select("id, canonical_name, native_name, region, kind").eq("country_code", CC).is("merged_into_id", null).order("canonical_name").range(a, b));
const ids = accounts.map((a) => a.id);

const aliases = new Map<string, string[]>();
const types = new Map<string, string>();
const jobs: { person: string; title: string | null; account: string; accountId: string }[] = [];
for (let i = 0; i < ids.length; i += 200) {
  const chunk = ids.slice(i, i + 200);
  const { data: al } = await db.from("account_alias").select("account_id, alias").in("account_id", chunk);
  for (const r of al ?? []) aliases.set(r.account_id, [...(aliases.get(r.account_id) ?? []), r.alias]);
  const { data: pr } = await db.from("account_dfr_profile").select("account_id, agency_type").in("account_id", chunk);
  for (const r of pr ?? []) types.set(r.account_id, r.agency_type);
  const { data: em } = await db.from("employment").select("title, account_id, person:person_id(full_name, merged_into_id)").in("account_id", chunk).is("end_date", null);
  for (const r of em ?? []) {
    const p = r.person as unknown as { full_name: string; merged_into_id: string | null } | null;
    if (!p || p.merged_into_id) continue;
    const acc = accounts.find((a) => a.id === r.account_id);
    jobs.push({ person: p.full_name, title: r.title, account: acc?.canonical_name ?? "", accountId: r.account_id });
  }
}

const roster = {
  country: CC,
  made: new Date().toISOString(),
  accounts: accounts.map((a) => ({
    id: a.id, name: a.canonical_name, native: a.native_name, region: a.region, kind: a.kind, type: types.get(a.id) ?? null,
    aliases: [...new Set((aliases.get(a.id) ?? []).filter((x) => x !== a.canonical_name))],
  })),
  people: jobs,
};
fs.writeFileSync(out, JSON.stringify(roster, null, 1));
console.log({ country: CC, accounts: roster.accounts.length, people: jobs.length, out });
process.exit(0);
