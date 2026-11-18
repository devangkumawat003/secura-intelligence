/**
 * Events research (owner, 3 Nov 2026): save a public page whose list content our reader drops (JavaScript lists,
 * filter-heavy agendas) as a **pasted text** source (owner decision 9): the page's visible text, with the address it came
 * from. Same path as Add source › Pasted text (`saveTextSource`), signed in as the delegated test approver. The page is
 * also filed as a hit of the research feed so the source register counts it. Nothing else is written.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/save-pasted.mts <cc> <slug> <url> [<url> …]
 * FEED_TEXT=<file.json>: the page is a JavaScript template whose words come from the publisher's own data feed (e.g.
 *   landespolizei.li press releases). The file holds [{url, title, text}] built from that feed; each is saved as the
 *   publisher's own words (Primary) at its page address, without fetching the template. Liechtenstein, 6 Nov 2026.
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { jobDb } from "@/modules/collectors/server/db";
const [cc = "be", slug = "events", ...urls] = process.argv.slice(2);
const role = "approver";
const password = `${createHash("sha256").update(`secura-p3-db-tests:${role}`).digest("hex").slice(0, 24)}Aa1!`;
const user = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await user.auth.signInWithPassword({ email: `p3-test-${role}@flytbase.com`, password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = user;
const { saveTextSource } = await import("@/modules/evidence/server/capture/sources");
const db = jobDb();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
// Named HTML entities: the usual ones plus every accented Latin letter (&uuml; was left undecoded, 18 Nov 2026).
const MARKS: Record<string, string> = { grave: "\u0300", acute: "\u0301", circ: "\u0302", tilde: "\u0303", uml: "\u0308", ring: "\u030A", cedil: "\u0327", caron: "\u030C" };
const NAMED: Record<string, string> = { nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", szlig: "ß", oslash: "ø", Oslash: "Ø", aelig: "æ", AElig: "Æ", eth: "ð", ETH: "Ð", thorn: "þ", THORN: "Þ", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", hellip: "…", lsaquo: "‹", rsaquo: "›", euro: "€", deg: "°", middot: "·", bull: "•", laquo: "«", raquo: "»", copy: "©", reg: "®", trade: "™" };
const named = (e: string): string | undefined => {
  if (NAMED[e] !== undefined) return NAMED[e];
  const m = /^([A-Za-z])(grave|acute|circ|tilde|uml|ring|cedil|caron)$/.exec(e);
  return m && m[1] && m[2] ? (m[1] + MARKS[m[2]]).normalize("NFC") : undefined;
};
const decode = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[A-Za-z]+);/gi, (all, e: string) => {
  if (e[0] === "#") { const n = e[1]?.toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return Number.isFinite(n) ? String.fromCodePoint(n) : all; }
  return named(e) ?? all;
});
import fs from "node:fs";
const feedText = process.env.FEED_TEXT ? (JSON.parse(fs.readFileSync(process.env.FEED_TEXT, "utf8")) as { url: string; title: string; text: string }[]) : null;
for (const ft of feedText ?? []) {
  const text = `${ft.title}\n${ft.url}\n\n${ft.text}`;
  const r = await saveTextSource({ kind: "pasted_text", text, capturedFrom: ft.url, title: `${ft.title} (text from the publisher's data feed)`, tier: "primary", isPrimaryPublisher: true });
  if (!r.ok) { console.log(`- ${ft.url}\n  FAILED: ${r.message}`); continue; }
  if (feed) await db.rpc("record_feed_hit", { p_feed_id: feed.id, p_source_item_id: r.itemId, p_word_sort: "maybe" });
  console.log(`- ${ft.url}\n  ${r.created ? "SAVED" : "same text already saved"} · ${text.length} chars · ${ft.title} [${r.itemId}]`);
}
for (const url of feedText ? [] : urls) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; SecuraResearch/1.0)" } });
  if (!res.ok) { console.log(`- ${url}\n  FAILED: HTTP ${res.status}`); continue; }
  const html = await res.text();
  const title = decode(/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? url);
  const lines = decode(html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, "").replace(/<[^>]+>/g, "\n")).split("\n").map((l) => l.trim()).filter(Boolean)
    .filter((l) => !/^(Created with Sketch\.|Created by potrace.*|icons8-.*|Mask|Meer info|Plus d'infos|More info|Toevoegen aan mijn programma|Ajouter à mon programme|Add to my programme)$/i.test(l))
    .filter((l) => !/cookie/i.test(l));
  const text = `${title}\n${url}\n\n${lines.join("\n")}`;
  const r = await saveTextSource({ kind: "pasted_text", text, capturedFrom: url, title: `${title} (text of the organiser's page)`, tier: "strong", isPrimaryPublisher: false });
  if (!r.ok) { console.log(`- ${url}\n  FAILED: ${r.message}`); continue; }
  if (feed) await db.rpc("record_feed_hit", { p_feed_id: feed.id, p_source_item_id: r.itemId, p_word_sort: "maybe" });
  console.log(`- ${url}\n  ${r.created ? "SAVED" : "same text already saved"} · ${text.length} chars · ${title} [${r.itemId}]`);
}
