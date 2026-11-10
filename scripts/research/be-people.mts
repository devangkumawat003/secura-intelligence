// Read-only (COUNTRY=no for Norway; default be): export every person employed at an account in the country (name, title, account) for event matching.
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const { data: acc } = await db.from("account").select("id, canonical_name").eq("country_code", (process.env.COUNTRY ?? "be").toUpperCase()).is("merged_into_id", null);
const accName = new Map((acc ?? []).map((a) => [a.id, a.canonical_name]));
const ids = [...accName.keys()]; const emp: { person_id: string; account_id: string; title: string | null; title_native: string | null }[] = [];
for (let i = 0; i < ids.length; i += 100) { const { data } = await db.from("employment").select("person_id, account_id, title, title_native").in("account_id", ids.slice(i, i + 100)).is("end_date", null); emp.push(...(data ?? [])); }
const pids = [...new Set(emp.map((e) => e.person_id))]; const ppl: { id: string; full_name: string }[] = [];
for (let i = 0; i < pids.length; i += 100) { const { data } = await db.from("person").select("id, full_name").in("id", pids.slice(i, i + 100)).is("merged_into_id", null); ppl.push(...(data ?? [])); }
const rows = ppl.map((p) => { const e = emp.filter((x) => x.person_id === p.id); return { id: p.id, name: p.full_name, title: e.map((x) => x.title_native ?? x.title).filter(Boolean).join("; "), account: e.map((x) => accName.get(x.account_id)).join("; ") }; });
fs.writeFileSync(`docs/research/logs/${(process.env.COUNTRY ?? "be").toLowerCase()}-people.json`, JSON.stringify(rows, null, 1));
console.log(rows.length);
