// Read-only: our accounts (non-partner) and partners at each edition loaded by batch rest (v_event_accounts, v_event_partners).
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const rows = fs.readFileSync(process.argv[2]!, "utf8").trim().split("\n").map((l) => l.split("\t"));
for (const [id, label] of rows) {
  const { data: acc, error } = await db.from("v_event_accounts").select("*").eq("edition_id", id!).limit(500);
  const { data: par, error: e2 } = await db.from("v_event_partners").select("*").eq("edition_id", id!).limit(500);
  const names = (r: any) => r.account_name ?? r.canonical_name ?? r.partner_name ?? r.name ?? JSON.stringify(r).slice(0, 80);
  console.log(`${label}\taccounts ${acc?.length ?? error?.message}: ${(acc ?? []).map(names).join("; ")}\tpartners ${par?.length ?? e2?.message}: ${[...new Set((par ?? []).map(names))].join("; ")}`);
}
process.exit(0);
