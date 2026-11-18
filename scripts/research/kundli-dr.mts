/**
 * Tools for writing a Kundli in Dock Radar's format (docs/reference/dock-radar-kundli), owner 4 Nov 2026.
 * The research agent calls these; every page it uses is saved as a source_item first (owner decision 16).
 *   context <accountId> <out.md>           everything we hold on the agency (accepted facts with quotes, pending suggestions, people, tenders, waivers, events, saved pages)
 *   search  <accountId> <lang> <query...>  Firecrawl web search (one run of the agency's watch feed; LinkedIn dropped)
 *   save    <accountId> <lang> <url>       open and save the page (our fetch → Firecrawl → Wayback), agency as hint; prints the saved id
 *   pdf     <accountId> <lang> <url>       a long PDF in full: download, pdftotext on every page, save at the PDF's own address
 *   page    <itemId> [maxChars]            the saved text of a page, with its address and dates
 * Run: npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/kundli-dr.mts <command> ...
 * Never accepts, links or creates anything. Saved pages wait in To do (Unread) for the reader.
 */
import fs from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { jobDb } from "@/modules/collectors/server/db";
import { firecrawlConfig, webSearch } from "@/modules/collectors/server/firecrawl";
import { openAndSave, saveRendered, type SaveContext } from "@/modules/collectors/server/save";
import { readSnapshot } from "@/modules/extraction/server/db";

const [cmd = "", ...args] = process.argv.slice(2);
const db = jobDb();
const CREDIT_LOG = "docs/research/be/kundli/_firecrawl-credits.log";
// Research script: rows are untyped JSON from several tables; typed per use below.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
const day = (s: unknown) => (s ? String(s).slice(0, 10) : "");
const pageDate = (i: Row | undefined) => (i ? (i.publish_date ? `published ${i.publish_date}` : `no publish date, saved ${day(i.fetched_at)}`) : "");

async function account(id: string): Promise<Row> {
  const { data, error } = await db.from("account").select("id, canonical_name, native_name, country_code, domain, region, parent_account_id, kind").eq("id", id).maybeSingle();
  if (error || !data) throw new Error(`unknown account ${id}`);
  return data;
}
async function watchFeed(a: Row): Promise<string> {
  const { data } = await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: `Watch: ${a.canonical_name}`, p_account_id: a.id, p_country: a.country_code ?? undefined, p_enabled: false });
  if (!data) throw new Error("no watch feed");
  return data as string;
}
async function items(ids: string[]): Promise<Map<string, Row>> {
  const out = new Map<string, Row>();
  for (let i = 0; i < ids.length; i += 150) {
    const { data } = await db.from("source_item").select("id, url, title, publish_date, fetched_at, tier, language, publisher").in("id", ids.slice(i, i + 150));
    for (const r of data ?? []) out.set(r.id, r);
  }
  return out;
}

if (cmd === "context") {
  const [id = "", out = ""] = args;
  const a = await account(id);
  const L: string[] = [];
  const { data: prof } = await db.from("v_dfr_account_profile").select("*").eq("account_id", id).maybeSingle();
  const { data: aliases } = await db.from("account_alias").select("alias").eq("account_id", id);
  const parent = a.parent_account_id ? await account(a.parent_account_id) : null;
  L.push(`# Context pack: ${a.canonical_name}`, "", `- Account id: ${a.id}`, `- Native name: ${a.native_name ?? "-"}`, `- Country: ${a.country_code} · Region: ${a.region ?? "-"} · Website: ${a.domain ?? "none on file"}`,
    `- Agency type: ${prof?.agency_type ?? "-"} · Stage in the app: ${prof?.stage ?? "none"} (dated ${prof?.stage_event_date ?? "-"}) · DJI dock proven: ${prof?.dji_dock_proven ? "yes" : "no"} · SCUBA tier: ${prof?.tier ?? "-"} (score ${prof?.score ?? "-"})`,
    `- Parent account: ${parent ? parent.canonical_name : "none on file"} · Aliases: ${(aliases ?? []).map((x) => x.alias).join("; ") || "none"}`, "");

  const { data: claims } = await db.from("claim").select("id, claim_type, stage, value, confidence, confidence_override, status, event_date, date_quote, subject_person_id").eq("subject_account_id", id).neq("status", "archived");
  const cids = (claims ?? []).map((c) => c.id);
  const { data: ev } = cids.length ? await db.from("claim_evidence").select("claim_id, source_item_id, quote, quote_translation, stance, captured_via").in("claim_id", cids) : { data: [] };
  const im = await items([...new Set((ev ?? []).map((e) => e.source_item_id))]);
  L.push(`## Accepted facts in the app (${claims?.length ?? 0})`, "Confidence: confirmed = an official page or two independent sources; likely = one credible source; unverified = weak.", "");
  for (const c of claims ?? []) {
    L.push(`### ${c.claim_type}${c.stage ? `: ${c.stage}` : ""} · ${c.confidence_override ?? c.confidence}${c.event_date ? ` · event date ${c.event_date} ("${c.date_quote ?? ""}")` : " · no event date in the words"}`, `value: ${JSON.stringify(c.value)}`);
    for (const e of (ev ?? []).filter((x) => x.claim_id === c.id)) {
      const i = im.get(e.source_item_id);
      L.push(`- [saved ${e.source_item_id}] ${i?.url ?? "?"} (${pageDate(i)}; tier ${i?.tier ?? "?"}; ${e.stance}; ${e.captured_via})`, `  > ${String(e.quote).replace(/\s+/g, " ")}${e.quote_translation ? `\n  EN: ${String(e.quote_translation).replace(/\s+/g, " ")}` : ""}`);
    }
    L.push("");
  }

  const { data: emp } = await db.from("employment").select("person_id, title, title_native, unit, seniority_level, end_date, last_verified_at").eq("account_id", id);
  const pids = [...new Set((emp ?? []).map((e) => e.person_id))];
  const { data: people } = pids.length ? await db.from("person").select("id, full_name").in("id", pids) : { data: [] };
  const { data: champs } = await db.from("champion").select("person_id, status, buying_role, champion_role").eq("agency_account_id", id);
  L.push(`## People filed at this agency (${pids.length}). Names and titles only; no emails or private details (NFR-4).`, "");
  for (const e of emp ?? []) {
    const p = (people ?? []).find((x) => x.id === e.person_id);
    const ch = (champs ?? []).find((x) => x.person_id === e.person_id);
    L.push(`- ${p?.full_name ?? "?"} — ${e.title ?? ""}${e.title_native ? ` (${e.title_native})` : ""}${e.unit ? `, ${e.unit}` : ""} · seniority ${e.seniority_level ?? "-"} · ${e.end_date ? `left ${e.end_date}` : "current"} · verified ${day(e.last_verified_at) || "never"}${ch ? ` · CHAMPION RECORD: ${ch.status}, buying role ${ch.buying_role ?? "-"}` : ""}`);
  }
  L.push("");

  const { data: ans } = await db.from("research_answer").select("question, field, value, words, status, source_item_id, verifier_verdict").eq("account_id", id).eq("status", "proposed").limit(300);
  const am = await items([...new Set((ans ?? []).map((x) => x.source_item_id))]);
  L.push(`## AI suggestions still Pending review (${ans?.length ?? 0}) — NOT facts; check the page before using`, "");
  for (const r of ans ?? []) { const i = am.get(r.source_item_id); L.push(`- ${r.question}/${r.field} = ${JSON.stringify(r.value)} [saved ${r.source_item_id}] ${i?.url ?? ""} (${pageDate(i)}) second reader: ${r.verifier_verdict ?? "-"}`, `  > ${String(r.words).replace(/\s+/g, " ").slice(0, 400)}`); }
  L.push("");

  const { data: tenders } = await db.from("v_tender_list").select("title, title_en, amount, lifecycle, published_on, awarded_on, supplier_names, dock_words, url, reference").eq("account_id", id);
  L.push(`## Tenders linked to this agency (${tenders?.length ?? 0})`, ...(tenders ?? []).map((t) => `- ${t.reference ?? ""} ${t.title_en ?? t.title} · ${t.lifecycle} · published ${t.published_on ?? "-"} · awarded ${t.awarded_on ?? "-"} to ${(t.supplier_names ?? []).join(", ") || "-"} · ${t.amount ?? "-"} · dock words ${(Array.isArray(t.dock_words) ? t.dock_words : []).join(", ") || "-"} · ${t.url}`), "");
  const { data: waivers } = await db.from("v_waiver_list").select("title, issued_on, reference, url").eq("account_id", id);
  L.push(`## Waivers and camera permissions linked (${waivers?.length ?? 0})`, ...(waivers ?? []).map((w) => `- ${w.title} · issued ${w.issued_on ?? "-"} · ${w.reference ?? ""} · ${w.url}`), "");
  const { data: pres } = await db.from("event_presence").select("edition_id, role, words, source_item_id").eq("account_id", id);
  L.push(`## Event presence (${pres?.length ?? 0})`, ...(pres ?? []).map((p) => `- edition ${p.edition_id} · ${p.role} · "${String(p.words ?? "").slice(0, 200)}" [saved ${p.source_item_id}]`), "");

  const { data: hits } = await db.from("feed_hit").select("source_item_id").eq("account_hint_id", id).limit(1000);
  const { data: ment } = await db.from("mention").select("source_item_id").eq("resolved_account_id", id).limit(1000);
  const known = [...new Set([...(hits ?? []), ...(ment ?? [])].map((h) => h.source_item_id).filter(Boolean))] as string[];
  const km = await items(known);
  L.push(`## Saved pages already linked to this agency (${km.size}). Read any with: page <id>`, ...[...km.values()].sort((x, y) => String(y.publish_date ?? "").localeCompare(String(x.publish_date ?? ""))).map((i) => `- [saved ${i.id}] ${i.title ?? "(no title)"} · ${i.url} · ${pageDate(i)} · tier ${i.tier}`), "");
  const { data: kd } = await db.from("kundli_doc").select("version, created_at, body_md").eq("account_id", id).order("version", { ascending: false }).limit(1);
  if (kd?.[0]) L.push(`## The app's own Kundli v${kd[0].version} (${day(kd[0].created_at)}), for reference only`, kd[0].body_md, "");
  fs.writeFileSync(out, L.join("\n"));
  console.log(`wrote ${out}: ${claims?.length ?? 0} facts, ${pids.length} people, ${ans?.length ?? 0} pending, ${km.size} saved pages`);
} else if (cmd === "search") {
  const [id = "", lang = "en", ...q] = args;
  const query = q.join(" ");
  const a = await account(id);
  const fc = firecrawlConfig();
  if (!fc) throw new Error("Firecrawl is not configured");
  const feedId = await watchFeed(a);
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feedId });
  const runId = begin.data?.[0]?.run_id;
  let error: string | undefined; let n = 0;
  try {
    const r = await webSearch(fc, { query, lang, country: a.country_code, limit: 10 });
    fs.appendFileSync(CREDIT_LOG, `${new Date().toISOString()} search ${r.credits} ${a.canonical_name} | ${query}\n`);
    const res = r.results.filter((x) => !/linkedin\.com/i.test(x.url));
    n = res.length;
    console.log(`${n} results (${r.credits} credits) for: ${query}`);
    for (const x of res) console.log(`- ${x.url}\n  ${x.title ?? ""}\n  ${(x.description ?? "").replace(/\s+/g, " ").slice(0, 300)}`);
  } catch (e) { error = e instanceof Error ? e.message : String(e); console.log(`SEARCH FAILED: ${error}`); }
  if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: error ? "failed" : "succeeded", p_rows_in: n, p_rows_out: 0, p_error: error, p_strikes: 0, p_last_reasons: [] });
} else if (cmd === "save") {
  const [id = "", lang = "en", url = ""] = args;
  if (/linkedin\.com/i.test(url)) { console.log("REFUSED: LinkedIn is collected by hand by the owner only."); process.exit(0); }
  const a = await account(id);
  const feedId = await watchFeed(a);
  const ctx: SaveContext = { db, feedId, runId: null, accountHintId: a.id, accountHintName: a.canonical_name, language: lang, country: a.country_code, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: false };
  const o = await openAndSave(ctx, url).catch((e) => ({ kind: "failed" as const, reason: String(e) }));
  fs.appendFileSync(CREDIT_LOG, `${new Date().toISOString()} save ${o.kind} ${a.canonical_name} | ${url}\n`);
  if ("itemId" in o) {
    const i = (await items([o.itemId])).get(o.itemId);
    console.log(`${o.kind.toUpperCase()} [saved ${o.itemId}] ${i?.url ?? url} (${pageDate(i)}) title: ${i?.title ?? "-"}${o.kind === "saved" && !o.readable ? " — WARNING: saved but little readable text" : ""}`);
  } else console.log(`${o.kind.toUpperCase()}: ${"reason" in o ? o.reason : ""}`);
} else if (cmd === "pdf") {
  // Owner, 10 Nov 2026: no compromise on official sources. Firecrawl reads at most 40 PDF pages; this reads them all.
  const [id = "", lang = "en", url = ""] = args;
  const a = await account(id);
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 SecuraIntelligence research" } });
  if (!res.ok) { console.log(`FAILED: HTTP ${res.status}`); process.exit(0); }
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 4).toString() !== "%PDF") { console.log("FAILED: not a PDF (try save)"); process.exit(0); }
  const f = `${os.tmpdir()}/kundli-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.pdf`;
  fs.writeFileSync(f, buf);
  let raw = "";
  try { raw = execFileSync("pdftotext", ["-layout", f, "-"], { maxBuffer: 256 * 1024 * 1024 }).toString(); } finally { fs.rmSync(f, { force: true }); }
  const text = raw.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 200) { console.log("FAILED: no text in the PDF (scanned?)"); process.exit(0); }
  const pages = (raw.match(/\f/g) ?? []).length + 1;
  const host = new URL(url).hostname.replace(/^www\./, "");
  const first = text.split("\n").map((l) => l.trim()).find((l) => l.length > 12) ?? host;
  const feedId = await watchFeed(a);
  const ctx: SaveContext = { db, feedId, runId: null, accountHintId: a.id, accountHintName: a.canonical_name, language: lang, country: a.country_code, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: false };
  const o = await saveRendered(ctx, { url, title: `${first.slice(0, 200)} (PDF, all ${pages} pages)`, publisher: host, publishDate: null, language: lang, text });
  fs.appendFileSync(CREDIT_LOG, `${new Date().toISOString()} pdf ${o.kind} ${a.canonical_name} | ${url}\n`);
  console.log("itemId" in o ? `${o.kind.toUpperCase()} [saved ${o.itemId}] ${url} (${pages} pages, ${text.length} chars)` : `${o.kind.toUpperCase()}: ${"reason" in o ? o.reason : ""}`);
} else if (cmd === "page") {
  const [itemId = "", max = "20000"] = args;
  const { data: i } = await db.from("source_item").select("id, url, title, publish_date, fetched_at, tier, language, snapshot_path, capture_kind").eq("id", itemId).maybeSingle();
  if (!i) { console.log("no such saved page"); process.exit(0); }
  const text = await readSnapshot(db, i.snapshot_path);
  console.log(`[saved ${i.id}] ${i.url}\ntitle: ${i.title ?? "-"} · ${pageDate(i)} · tier ${i.tier} · lang ${i.language ?? "-"} · ${i.capture_kind ?? "web"}\n---`);
  console.log((text ?? "(no saved text)").slice(0, Number(max)));
} else {
  console.log("usage: context|search|save|page (see the header)");
}
