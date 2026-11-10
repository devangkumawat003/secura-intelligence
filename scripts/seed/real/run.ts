/**
 * Real seed (owner request, 30 Oct 2026; rebuilt truthfully 31 Oct 2026, P6d
 * 1.6): loads the agencies in real-data.json through the app's OWN server
 * actions, in the order a person would click: block → save page → mark the
 * name → match it → mark the people → match them. Then every fact is loaded
 * as a **proposal** (`propose_answer`, origin import) with the exact words on
 * the saved page, so it waits on the agency review screen until a person
 * accepts it. No fact, champion, event or score is written by the seed.
 *
 * Only the session (seed-bot instead of a browser cookie) and page refreshes
 * are swapped (scripts/seed/real/register.mjs); every check, Zod schema,
 * quote check and plain-word error is the app's. A failing step is reported,
 * never hidden.
 *
 * Usage: npm run seed:real            (removes the old example data first)
 *        npm run seed:real:remove     (removes what this seed created)
 */
import fs from "node:fs";
import path from "node:path";
import type { Json } from "@/shared/db/types";
import { checkQuote } from "@/modules/extraction";
import { AGENCIES } from "./real-data";
import type { AgencySeed, SeedAnswer, SeedPage } from "./seed-schema";
import { loadEnv, readManifest, removeExample, seedUserClient, serviceClient, type Db } from "../lib";

export const REAL_MANIFEST = path.join(import.meta.dirname, ".real-manifest.json");

type Manifest = {
  items: string[];
  accounts: Record<string, string>;
  persons: Record<string, string>;
  answers: string[];
  claims: string[];
  champions: string[];
  blocks: string[];
};

const manifest: Manifest = { items: [], accounts: {}, persons: {}, answers: [], claims: [], champions: [], blocks: [] };
const problems: string[] = [];
const note = (agency: string, what: string) => {
  problems.push(`${agency}: ${what}`);
  console.log(`   ! ${what}`);
};

// The app's actions, loaded after sign-in (they import the swapped client).
type Actions = Awaited<ReturnType<typeof loadActions>>;
async function loadActions() {
  const pages = await import("@/modules/evidence/server/pages/actions");
  const pageQueries = await import("@/modules/evidence/server/pages/queries");
  const resolve = await import("@/modules/evidence/server/resolve/actions");
  const blocking = await import("@/modules/blocking/server/actions");
  return { pages, pageQueries, resolve, blocking };
}

const pageIds = new Map<string, string>();
const pageTexts = new Map<string, string>();

/** To do › Add a page: "A web page" + "Who published this?". */
async function savePage(a: Actions, page: SeedPage, agency: string): Promise<string | null> {
  const known = pageIds.get(page.url);
  if (known) return known;
  const fd = new FormData();
  fd.set("kind", "web");
  fd.set("url", page.url);
  fd.set("publisher", page.publisher);
  // A slow or flaky site gets four tries with growing pauses, as a person would click Save again.
  let res = await a.pages.savePage(null, fd);
  for (let attempt = 1; !res.ok && /longer than|took too long|timed out|fetch failed|hang up|ECONNRESET|could not fetch|could not be stored/i.test(res.message) && attempt < 4; attempt++) {
    await new Promise((r) => setTimeout(r, 8_000 * attempt));
    res = await a.pages.savePage(null, fd);
  }
  if (!res.ok) {
    note(agency, `page not saved (${page.url}): ${res.message}`);
    return null;
  }
  pageIds.set(page.url, res.itemId);
  manifest.items.push(res.itemId);
  return res.itemId;
}

/** The saved text, read the way the page viewer reads it. */
async function savedText(a: Actions, itemId: string): Promise<string | null> {
  const cached = pageTexts.get(itemId);
  if (cached !== undefined) return cached;
  const lookup = await a.pageQueries.getSavedPage(itemId);
  if (lookup.status !== "ok") return null;
  const snap = await a.pageQueries.getSnapshotText(lookup.page);
  if (snap.status !== "ok") return null;
  pageTexts.set(itemId, snap.text);
  return snap.text;
}

/** Selecting text on the page: the exact span, its offsets, and ~30 characters either side. */
async function select(a: Actions, url: string, text: string, agency: string) {
  const itemId = pageIds.get(url);
  if (!itemId) {
    note(agency, `"${text.slice(0, 40)}…": its page was not saved`);
    return null;
  }
  const pageText = await savedText(a, itemId);
  if (pageText === null) {
    note(agency, `"${text.slice(0, 40)}…": the saved text could not be read`);
    return null;
  }
  const hit = checkQuote({ pageText, quote: text });
  if (!hit.found) {
    note(agency, `not on the page, skipped: "${text.slice(0, 70)}…"`);
    return null;
  }
  return {
    itemId,
    start: hit.start,
    end: hit.end,
    quote: pageText.slice(hit.start, hit.end),
    prefix: pageText.slice(Math.max(0, hit.start - 30), hit.start),
    suffix: pageText.slice(hit.end, hit.end + 30),
  };
}

/** Selecting a name → "What is this?" → organisation / person. */
async function markName(a: Actions, db: Db, url: string, text: string, kind: "account" | "person", agency: string, country?: string) {
  const sel = await select(a, url, text, agency);
  if (!sel) return null;
  const res = await a.pages.addMention({
    itemId: sel.itemId,
    kind,
    rawText: sel.quote,
    prefix: sel.prefix,
    suffix: sel.suffix,
    context: country && kind === "account" ? { country } : {},
  });
  if (!res.ok) {
    note(agency, `name "${text}" not marked: ${res.message}`);
    return null;
  }
  const { data } = await db
    .from("mention")
    .select("id, resolution, resolved_account_id, resolved_person_id")
    .eq("id", res.mentionId)
    .single();
  return { mentionId: res.mentionId, message: res.message, row: data };
}

/** To do › Match names: "Yes, same" or "No, it's new". */
async function matchOrganisation(a: Actions, db: Db, ag: AgencySeed): Promise<string | null> {
  const m = await markName(a, db, ag.namePage, ag.nameAsWritten, "account", ag.canonicalName, ag.country);
  if (!m?.row) return null;
  if (m.row.resolved_account_id) return m.row.resolved_account_id;
  // A blocked name never reaches Match names, so nobody can add it: stop here, like the screen.
  if (m.row.resolution === "dismissed") {
    console.log(`   ${m.message}`);
    return null;
  }
  const input = {
    mentionId: m.mentionId,
    kind: ag.kind,
    canonicalName: ag.canonicalName,
    nativeName: ag.nativeName ?? undefined,
    country: ag.country,
    agencyType: ag.agencyType ?? undefined,
  };
  let res = await a.resolve.createOrganisationAction(input);
  if (!res.ok && res.code === "strong_match") {
    res = await a.resolve.createOrganisationAction({ ...input, reason: "A different organisation with a similar name (checked by hand)." });
  }
  if (!res.ok) {
    note(ag.canonicalName, `organisation not added: ${res.message}`);
    return null;
  }
  const { data } = await db.from("mention").select("resolved_account_id").eq("id", m.mentionId).single();
  return data?.resolved_account_id ?? null;
}

async function matchPerson(a: Actions, db: Db, p: AgencySeed["people"][number], accountId: string, ag: AgencySeed): Promise<string | null> {
  const m = await markName(a, db, p.namePage, p.name, "person", ag.canonicalName);
  if (!m?.row) return null;
  if (m.row.resolved_person_id) return m.row.resolved_person_id;
  const res = await a.resolve.createPersonAction({
    mentionId: m.mentionId,
    fullName: p.name,
    country: ag.country,
    employment: { accountId, title: p.title, verifiedNow: true },
  });
  if (!res.ok) {
    note(ag.canonicalName, `person ${p.name} not added: ${res.message}`);
    return null;
  }
  const { data } = await db.from("mention").select("resolved_person_id").eq("id", m.mentionId).single();
  return data?.resolved_person_id ?? null;
}

/** One proposed field for the agency review screen (origin import). */
async function propose(a: Actions, db: Db, ans: SeedAnswer, accountId: string, people: Map<string, string>, ag: AgencySeed): Promise<string | null> {
  const sel = await select(a, ans.url, ans.words, ag.canonicalName);
  if (!sel) return null;
  let personId: string | null = null;
  if (ans.question === "people") {
    personId = ans.person ? (people.get(ans.person) ?? null) : null;
    if (!personId) {
      note(ag.canonicalName, `${ans.field} for "${ans.person ?? "?"}": person not matched, skipped`);
      return null;
    }
  }
  const value: Json = ans.value;
  const { data, error } = await db.rpc("propose_answer", {
    p_account_id: accountId,
    p_question: ans.question,
    p_field: ans.field,
    p_value: value,
    p_words: sel.quote,
    p_source_item_id: sel.itemId,
    p_quote_start: sel.start,
    p_quote_end: sel.end,
    p_origin: "import",
    p_person_id: personId ?? undefined,
    p_group_key: `${ag.key}:${ans.group}`,
  });
  if (error) {
    note(ag.canonicalName, `${ans.question}.${ans.field} not proposed: ${error.message}`);
    return null;
  }
  if (data) manifest.answers.push(data);
  return data ?? null;
}

async function seedAgency(a: Actions, db: Db, ag: AgencySeed) {
  console.log(`\n▸ ${ag.canonicalName}`);
  if (ag.block) {
    const target =
      ag.block.target === "website"
        ? { kind: "website" as const, url: ag.pages[0]?.url ?? "" }
        : { kind: "name_spelling" as const, entityKind: "account" as const, text: ag.nameAsWritten };
    const res = await a.blocking.blockAction({ target, strength: ag.block.strength, reason: ag.block.reason, note: ag.block.note });
    if (!res.ok) note(ag.canonicalName, `not blocked: ${res.message}`);
    else console.log(`   ${res.message}`);
  }
  for (const p of [...ag.pages, ...ag.unreadPages]) await savePage(a, p, ag.canonicalName);

  const accountId = await matchOrganisation(a, db, ag);
  if (!accountId) {
    if (ag.block?.strength === "never") console.log("   name set to Never: dropped silently, as designed");
    return;
  }
  manifest.accounts[ag.key] = accountId;

  const people = new Map<string, string>();
  for (const p of ag.people) {
    const personId = await matchPerson(a, db, p, accountId, ag);
    if (!personId) continue;
    people.set(p.name, personId);
    manifest.persons[`${ag.key}:${p.name}`] = personId;
  }

  let proposed = 0;
  for (const ans of ag.answers) if (await propose(a, db, ans, accountId, people, ag)) proposed++;
  console.log(`   ${proposed} of ${ag.answers.length} answers proposed for review`);

  for (const n of ag.openNames) await markName(a, db, n.url, n.text, n.kind, ag.canonicalName, ag.country);
}

async function main() {
  const env = loadEnv();
  const service = serviceClient(env);
  const { client } = await seedUserClient(env, service);
  (globalThis as { __SEED_CLIENT__?: Db }).__SEED_CLIENT__ = client;

  if (fs.existsSync(REAL_MANIFEST)) {
    console.log("Real data is already loaded. Run `npm run seed:real:remove` first.");
    return;
  }
  console.log("Removing the old invented example data…");
  await removeExample(service, readManifest());

  const a = await loadActions();
  try {
    for (const ag of AGENCIES) await seedAgency(a, client, ag);
  } finally {
    const { data: blocks } = await client.from("block_list").select("id").is("undone_at", null);
    manifest.blocks = (blocks ?? []).map((b) => b.id);
    fs.writeFileSync(REAL_MANIFEST, JSON.stringify(manifest, null, 1));
  }

  // What it looks like now: every agency waits on its review screen.
  const ids = Object.values(manifest.accounts);
  const { data: rows } = await client
    .from("v_review_queue")
    .select("canonical_name, open_answers, lead_answers")
    .in("account_id", ids)
    .order("canonical_name");
  console.log("\nAgencies with answers to review:");
  console.table(rows);
  const { data: counts } = await client.rpc("nav_counts");
  console.log("To do:", counts);
  console.log(problems.length ? `\n${problems.length} step(s) did not go through:\n- ${problems.join("\n- ")}` : "\nEvery step went through.");
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
