/**
 * Call notes from Dock Radar's database (Circleback meeting summaries, "MKT Insights") for our accounts. Owner, 22 Nov
 * 2026: they count like FlytForce call records, as Primary sources (one note alone makes a fact Verified). Saved as
 * pasted text at Primary (`saveTextSource`, same path as Add source › Pasted text), with contact details scrubbed
 * (crm `scrubContactDetails`: e-mails, phones, links, attendee lines), filed as a hit of `research:<cc>:dock-radar`
 * with the account as hint, then read by the app's reader (readPageWithAiAction), which only proposes.
 * Scope as for FlytForce calls: agency facts and job roles only; the reader's closed vocabulary keeps it there.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-dock-radar-notes.mts <notes.json> [--write]
 * notes.json: [{account_id, account, cc, source, title, occurred_at, raw}]
 */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { jobDb } from "@/modules/collectors/server/db";
import { scrubContactDetails } from "@/modules/crm";

type Note = { account_id: string; account: string; cc: string; source: string; title: string; occurred_at: string | null; raw: string };
const [file = "", ...flags] = process.argv.slice(2);
const WRITE = flags.includes("--write");
const notes: Note[] = JSON.parse(fs.readFileSync(file, "utf8"));
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const user = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await user.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = user;
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const { readPageWithAiAction } = await import("@/modules/extraction/server/actions");
const db = jobDb();

const feedIds = new Map<string, string>();
async function feedFor(cc: string): Promise<string> {
  const key = cc.toLowerCase();
  const have = feedIds.get(key);
  if (have) return have;
  const src = `research:${key}:dock-radar`;
  const found = await db.from("feed").select("id").eq("source_url", src).maybeSingle();
  if (found.error) throw found.error;
  let feed = found.data;
  if (!feed) {
    const made = await db.rpc("create_feed", {
      p_kind: "topic", p_lane: "news", p_name: `Research ${cc.toUpperCase()} · dock-radar`, p_country: key === "xx" ? undefined : cc.toUpperCase(), p_enabled: true,
      p_source_url: src, p_cadence_days: 90, p_budget_run: 200, p_budget_month: 2000,
      p_note: "Pages Dock Radar's database cites for our accounts (owner, 22 Nov 2026). Saved once by hand. [tier:strong]",
    });
    if (made.error || !made.data) throw new Error(`create_feed: ${made.error?.message ?? "no id"}`);
    feed = { id: made.data as string };
  }
  feedIds.set(key, feed.id);
  return feed.id;
}

let signedAt = Date.now();
const tally: Record<string, number> = {};
for (const n of notes) {
  const day = n.occurred_at ? n.occurred_at.slice(0, 10) : "undated";
  const body = scrubContactDetails(n.raw).trim();
  const text = `${n.title}\nCircleback meeting notes, ${day} (FlytBase call; via Dock Radar's database). Contact details removed.\n\n${body}`;
  if (!WRITE) { console.log(`- ${n.account} · ${n.title} · ${day} · ${text.length} chars`); continue; }
  if (Date.now() - signedAt > 40 * 60 * 1000) { const { error } = await user.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password }); if (error) throw error; signedAt = Date.now(); }
  const s = await saveTextSource({ kind: "pasted_text", text, capturedFrom: `Circleback meeting notes, ${day} (via Dock Radar)`, title: `${n.title} (Circleback meeting notes, ${day})`, tier: "primary", isPrimaryPublisher: false });
  if (!s.ok) { console.log(`- ${n.account} · ${n.title}\n  FAILED: ${s.message}`); tally.failed = (tally.failed ?? 0) + 1; continue; }
  const hit = await db.rpc("record_feed_hit", { p_feed_id: await feedFor(n.cc), p_source_item_id: s.itemId, p_account_hint_id: n.account_id, p_word_sort: "maybe" });
  if (hit.error) console.log(`  feed hit not recorded: ${hit.error.message}`);
  const { data: item, error: itemErr } = await db.from("source_item").select("tier").eq("id", s.itemId).single();
  if (itemErr) throw itemErr;
  const r = s.created ? await readPageWithAiAction({ itemId: s.itemId }) : { ok: true, message: "already saved" };
  tally[s.created ? "saved" : "known"] = (tally[s.created ? "saved" : "known"] ?? 0) + 1;
  console.log(`- ${n.account} · ${n.title} · ${day}\n  ${s.created ? "SAVED" : "same text already saved"} [${s.itemId}] tier ${item?.tier} · ${r.ok ? "read" : "NOT READ"}: ${r.message.slice(0, 140)}`);
}
console.log(tally);
process.exit(0);
