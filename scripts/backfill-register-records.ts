/**
 * S-local-20 backfill: every saved TED notice without a register record gets
 * one, parsed by code from the register itself (the notice is fetched again by
 * its publication number; the saved page is not changed). Idempotent: run it
 * again and nothing new is written.
 *
 * Usage: npx tsx --env-file=.env.local scripts/backfill-register-records.ts [--dry]
 */
import { createClient } from "@supabase/supabase-js";
import { TED_FIELDS, TED_SEARCH_URL, tedNoticeToPage } from "../src/modules/collectors/rules/ted";
import type { Database } from "../src/shared/db/types";

const dry = process.argv.includes("--dry");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are needed");
const db = createClient<Database>(url, key, { auth: { persistSession: false } });

const NUMBER = /\/notice\/-\/detail\/(\d+-\d{4})/;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const { data: items, error } = await db.from("source_item").select("id, url").like("url", "https://ted.europa.eu/%/notice/-/detail/%").limit(5000);
  if (error) throw new Error(error.message);
  const ids = (items ?? []).map((i) => i.id);
  const have = new Set<string>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db.from("register_record").select("source_item_id").in("source_item_id", ids.slice(i, i + 200));
    for (const r of data ?? []) have.add(r.source_item_id);
  }
  const todo = (items ?? []).filter((i) => !have.has(i.id));
  // The feed that found it, when one did (the newest hit).
  const feedOf = new Map<string, string>();
  for (let i = 0; i < todo.length; i += 200) {
    const { data } = await db.from("feed_hit").select("source_item_id, feed_id").in("source_item_id", todo.slice(i, i + 200).map((t) => t.id));
    for (const h of data ?? []) feedOf.set(h.source_item_id, h.feed_id);
  }
  console.log(`${items?.length ?? 0} TED notices saved, ${todo.length} without a record${dry ? " (dry run)" : ""}`);
  let written = 0;
  let skipped = 0;
  for (const item of todo) {
    const num = NUMBER.exec(item.url)?.[1];
    if (!num) {
      skipped += 1;
      continue;
    }
    const res = await fetch(TED_SEARCH_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: `publication-number=${num}`, fields: [...TED_FIELDS], limit: 1, scope: "ALL" }) });
    if (!res.ok) throw new Error(`TED answered HTTP ${res.status} for ${num}`);
    const json = (await res.json()) as { notices?: unknown[] };
    const page = tedNoticeToPage(json.notices?.[0]);
    if (!page?.record) {
      console.log(`- ${num}: no buyer on the notice, no record`);
      skipped += 1;
      continue;
    }
    if (!dry) {
      const { error: e } = await db.rpc("record_register_item", {
        p_source_item_id: item.id,
        p_feed_id: feedOf.get(item.id) ?? (null as unknown as string),
        p_kind: page.record.kind,
        p_register: page.record.register,
        p_fields: page.record.fields,
        p_parsed_by: "code",
      });
      if (e) throw new Error(`${num}: ${e.message}`);
    }
    written += 1;
    await sleep(300);
  }
  console.log(`${dry ? "would write" : "wrote"} ${written}, skipped ${skipped}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
