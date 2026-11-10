/** Save a register file (CSV or POST answer) as pasted text, same path as save-pasted.mts. Args: cc slug title url textfile [primary] */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { jobDb } from "@/modules/collectors/server/db";
const [cc = "", slug = "", title = "", url = "", file = "", primary = ""] = process.argv.slice(2);
const password = `${createHash("sha256").update(`secura-p3-db-tests:approver`).digest("hex").slice(0, 24)}Aa1!`;
const user = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await user.auth.signInWithPassword({ email: `p3-test-approver@flytbase.com`, password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = user;
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const db = jobDb();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
const text = `${title}\n${url}\n\n${fs.readFileSync(file, "utf8")}`;
const r = await saveTextSource({ kind: "pasted_text", text, capturedFrom: url, title, tier: primary ? "primary" : "strong", isPrimaryPublisher: !!primary });
if (!r.ok) { console.log(`FAILED: ${r.message}`); process.exit(1); }
if (feed) await db.rpc("record_feed_hit", { p_feed_id: feed.id, p_source_item_id: r.itemId, p_word_sort: "maybe" });
console.log(`${r.created ? "SAVED" : "same text already saved"} · ${text.length} chars · ${title} [${r.itemId}]`);
