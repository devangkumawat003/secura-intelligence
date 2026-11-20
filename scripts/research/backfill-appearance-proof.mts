/**
 * S-local-63 backfill (owner, 18 Nov 2026): proof on each existing event appearance, and Pending review for research rows.
 * Dry run by default; --write applies it (only after the owner has read the dry run).
 *
 * For each appearance with no page:
 *   - the saved pages already naming the person (person mentions linked to them) and the edition (event mentions
 *     linked to it);
 *   - one page names both → that page and the words around the person's name (quote-checked);
 *   - they are on two pages → the person's page and its words, with "(event on another page)" added to the topic
 *     (event_appearance has no notes column; S-local-63 adds none);
 *   - no page names the person → left as it is and counted.
 * Written through add_appearance (same person, edition and role + page + words + pending): it fills the page and the
 * words and, for rows the delegated approver wrote (research rows), sets Pending review. Rows a person added keep
 * their status. Presences the delegated approver wrote are set Pending review through add_event_presence.
 * An undone row is never touched (the RPCs return it unchanged).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/backfill-appearance-proof.mts [--write] [--limit N]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const flags = process.argv.slice(2);
const WRITE = flags.includes("--write");
const LIMIT = Number(flags[flags.indexOf("--limit") + 1]) || Infinity;
const RESEARCH_EMAIL = "p3-test-approver@flytbase.com";
const TWO_PAGE_NOTE = "(event on another page)";

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { data: auth, error: signErr } = await db.auth.signInWithPassword({ email: RESEARCH_EMAIL, password });
if (signErr) throw signErr;
const researchUser = auth.user.id;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { readSnapshot } = await import("@/modules/extraction/server");
const { checkQuote } = await import("@/modules/extraction");
const { wordsAroundName } = await import("@/modules/events");

type Row = Record<string, unknown>;
async function readAll<T extends Row>(what: string, page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error) throw new Error(`${what}: ${error.message}`);
    out.push(...(data ?? []));
    if ((data ?? []).length < 1000) return out;
  }
}
async function inChunks<T extends Row>(what: string, ids: string[], q: (chunk: string[], from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 150) {
    const chunk = ids.slice(i, i + 150);
    out.push(...(await readAll(what, (f, t) => q(chunk, f, t))));
  }
  return out;
}

type App = { id: string; person_id: string; edition_id: string; role: string; topic: string | null; source_item_id: string | null; review_status: string; created_by: string | null };
type Mention = { source_item_id: string | null; raw_text: string; text_prefix: string | null; text_suffix: string | null; resolved_person_id?: string | null; resolved_edition_id?: string | null; created_at: string };

const apps = await readAll<App>("appearances", (f, t) =>
  db.from("event_appearance").select("id, person_id, edition_id, role, topic, source_item_id, review_status, created_by").order("id").range(f, t),
);
const todo = apps.filter((a) => !a.source_item_id && a.review_status !== "undone").slice(0, LIMIT);
const people = [...new Set(todo.map((a) => a.person_id))];
const editions = [...new Set(todo.map((a) => a.edition_id))];
const LIVE = ["linked", "created", "auto_linked"];
const personMentions = await inChunks<Mention>("person mentions", people, (c, f, t) =>
  db.from("mention").select("source_item_id, raw_text, text_prefix, text_suffix, resolved_person_id, created_at").eq("entity_kind", "person").in("resolution", LIVE).in("resolved_person_id", c).order("id").range(f, t),
);
const eventMentions = await inChunks<Mention>("event mentions", editions, (c, f, t) =>
  db.from("mention").select("source_item_id, raw_text, text_prefix, text_suffix, resolved_edition_id, created_at").eq("entity_kind", "event").in("resolution", LIVE).in("resolved_edition_id", c).order("id").range(f, t),
);
const byPerson = new Map<string, Mention[]>();
for (const m of personMentions) if (m.source_item_id && m.resolved_person_id) byPerson.set(m.resolved_person_id, [...(byPerson.get(m.resolved_person_id) ?? []), m]);
const editionPages = new Map<string, Set<string>>();
for (const m of eventMentions) if (m.source_item_id && m.resolved_edition_id) editionPages.set(m.resolved_edition_id, (editionPages.get(m.resolved_edition_id) ?? new Set()).add(m.source_item_id));

const snapshots = new Map<string, string | null>();
async function textOf(id: string): Promise<string | null> {
  if (snapshots.has(id)) return snapshots.get(id) ?? null;
  const { data: it } = await db.from("source_item").select("snapshot_path").eq("id", id).single();
  const t = (await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? null;
  snapshots.set(id, t);
  return t;
}

/** The words around the person's name on the page of this mention, quote-checked; null when not found. */
async function wordsOn(m: Mention): Promise<string | null> {
  if (!m.source_item_id) return null;
  const t = await textOf(m.source_item_id);
  if (!t) return null;
  const hit = checkQuote({ pageText: t, quote: m.raw_text, prefix: m.text_prefix ?? undefined, suffix: m.text_suffix ?? undefined });
  if (!hit.found) return null;
  const w = wordsAroundName(t, hit.start, hit.end);
  return w && checkQuote({ pageText: t, quote: w }).found ? w : null;
}

type Plan = { app: App; kind: "one_page" | "two_pages"; item: string; words: string } | { app: App; kind: "no_page" | "words_not_found" };
async function plan(a: App): Promise<Plan> {
  const ms = (byPerson.get(a.person_id) ?? []).sort((x, y) => y.created_at.localeCompare(x.created_at));
  if (ms.length === 0) return { app: a, kind: "no_page" };
  const evPages = editionPages.get(a.edition_id) ?? new Set<string>();
  const ordered = [...ms.filter((m) => evPages.has(m.source_item_id ?? "")), ...ms.filter((m) => !evPages.has(m.source_item_id ?? ""))];
  for (const m of ordered) {
    const words = await wordsOn(m);
    if (words && m.source_item_id) return { app: a, kind: evPages.has(m.source_item_id) ? "one_page" : "two_pages", item: m.source_item_id, words };
  }
  return { app: a, kind: "words_not_found" };
}

// Plan every appearance, six at a time (snapshot reads are the slow part).
const plans: Plan[] = [];
for (let i = 0; i < todo.length; i += 6) plans.push(...(await Promise.all(todo.slice(i, i + 6).map(plan))));

const presences = await readAll<{ id: string; account_id: string; edition_id: string; role: string; source_item_id: string; words: string; review_status: string }>("presences", (f, t) =>
  db.from("event_presence").select("id, account_id, edition_id, role, source_item_id, words, review_status").eq("created_by", researchUser).eq("review_status", "kept").order("id").range(f, t),
);

const isResearch = (a: App) => a.created_by === researchUser && a.review_status === "kept";
const count = (k: Plan["kind"], research?: boolean) => plans.filter((p) => p.kind === k && (research === undefined || isResearch(p.app) === research)).length;
const lines: string[] = [];
lines.push(`${WRITE ? "WRITE" : "DRY RUN"} S-local-63 backfill · ${apps.length} appearances in all, ${todo.length} without a page`);
lines.push(`  one page names the person and the event: ${count("one_page")} (research rows → Pending review: ${count("one_page", true)})`);
lines.push(`  two pages (person's page, topic gets "${TWO_PAGE_NOTE}"): ${count("two_pages")} (research rows → Pending review: ${count("two_pages", true)})`);
lines.push(`  no saved page names the person: ${count("no_page")} (research rows: ${count("no_page", true)}; left as they are)`);
lines.push(`  a page names the person but the words were not found again: ${count("words_not_found")} (left as they are)`);
lines.push(`  research presences (kept today) → Pending review: ${presences.length}`);
lines.push(`  appearances already pending: ${apps.filter((a) => a.review_status === "pending").length}, undone: ${apps.filter((a) => a.review_status === "undone").length}`);
lines.push("\nSamples:");
for (const k of ["one_page", "two_pages"] as const) for (const p of plans.filter((x) => x.kind === k).slice(0, 5)) if ("words" in p) lines.push(`  ${k} ${p.app.id.slice(0, 8)} ${p.app.role} · page ${p.item.slice(0, 8)} · "${p.words.slice(0, 110)}"`);
for (const p of plans.filter((x) => x.kind === "no_page" || x.kind === "words_not_found").slice(0, 10)) lines.push(`  ${p.kind} ${p.app.id} person ${p.app.person_id} edition ${p.app.edition_id}`);

if (WRITE) {
  let ok = 0, failed = 0;
  for (const p of plans) {
    if (!("words" in p)) continue;
    const topic = p.kind === "two_pages" ? [p.app.topic, TWO_PAGE_NOTE].filter(Boolean).join(" ") : (p.app.topic ?? undefined);
    const { error } = await db.rpc("add_appearance", {
      p_person_id: p.app.person_id, p_edition_id: p.app.edition_id, p_role: p.app.role, p_topic: topic,
      p_source_item_id: p.item, p_words: p.words, p_review_status: isResearch(p.app) && !["speaker", "panellist"].includes(p.app.role) ? "pending" : "kept", // owner, 19 Nov 2026: speakers are kept
    });
    if (error) { failed++; lines.push(`  FAIL appearance ${p.app.id}: ${error.message}`); } else ok++;
  }
  let pOk = 0, pFailed = 0;
  for (const r of presences) {
    const { error } = await db.rpc("add_event_presence", { p_account_id: r.account_id, p_edition_id: r.edition_id, p_role: r.role, p_source_item_id: r.source_item_id, p_words: r.words, p_review_status: "pending" });
    if (error) { pFailed++; lines.push(`  FAIL presence ${r.id}: ${error.message}`); } else pOk++;
  }
  lines.push(`\nWritten: appearances ${ok} (failed ${failed}), presences ${pOk} (failed ${pFailed})`);
}

console.log(lines.join("\n"));
process.exit(0);
