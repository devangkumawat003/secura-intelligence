/**
 * Delegated review of one country's AI suggestions through the app's own review screen code (owner, 3 Nov 2026:
 * "moved thru the app pipeline of review and accept"), signed in as the delegated test approver, so the audit shows
 * that user. Groups are built exactly as on the account's Review page (loadOpenAnswers + groupAnswers).
 *   list   <cc>                                  accounts with suggestions waiting, most first
 *   show   <accountId>                           every waiting fact: question, values, words, English, page, ids
 *   accept <accountId> <answerId,answerId…> ['{"field":"value"}']   accept one fact (acceptAnswerGroupAction)
 *   acceptwho <accountId> <ids> <edits JSON or ''> <full name as on the page | personId>   a people fact with no person yet (acceptWithPersonAction)
 * Rejections stay with a person (delegated-review rules).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/review.mts <cmd> …
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

const [cmd = "", a1 = "", a2 = "", a3 = ""] = process.argv.slice(2);
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
await import("@/modules/accounts/server");
const { loadOpenAnswers } = await import("@/modules/accounts/server/review");
const { groupAnswers } = await import("@/modules/accounts/rules/answers");
const { acceptAnswerGroupAction, acceptWithPersonAction } = await import("@/modules/accounts/server/review-actions");

if (cmd === "list") {
  const { data: accs } = await db.from("account").select("id, canonical_name, native_name").eq("country_code", a1.toUpperCase()).is("merged_into_id", null).limit(5000);
  const ids = (accs ?? []).map((a) => a.id); const per = new Map<string, number>();
  for (let i = 0; i < ids.length; i += 150) {
    const { data } = await db.from("research_answer").select("account_id").in("account_id", ids.slice(i, i + 150)).eq("status", "proposed").limit(10000);
    for (const r of data ?? []) if (r.account_id) per.set(r.account_id, (per.get(r.account_id) ?? 0) + 1);
  }
  for (const a of (accs ?? []).filter((x) => per.has(x.id)).sort((x, y) => per.get(y.id)! - per.get(x.id)!)) console.log(`${String(per.get(a.id)).padStart(4)} ${a.id} ${a.canonical_name} | ${a.native_name}`);
} else if (cmd === "show") {
  const { data: acc } = await db.from("account").select("canonical_name, native_name").eq("id", a1).single();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the seed client stands in for the app's server client
  const answers = await loadOpenAnswers(db as any, a1);
  const groups = groupAnswers(answers);
  console.log(`${acc?.canonical_name} | ${acc?.native_name} · ${groups.length} facts waiting`);
  groups.forEach((g, i) => {
    const ids = [...g.answers.map((x) => x.id), ...(g.date ? [g.date.id] : [])];
    console.log(`\n#${i + 1} ${g.question}${g.moneyKind ? `/${g.moneyKind}` : ""} · second reader: ${g.verdict ?? "-"} · ${JSON.stringify(g.fields)}`);
    console.log(`   page: ${g.page?.title ?? "?"} · ${g.page?.url ?? "?"} · published ${g.page?.seenDate ?? "?"} · [${g.sourceItemId}]`);
    for (const x of [...g.answers, ...(g.date ? [g.date] : [])]) {
      console.log(`   - ${x.field} = ${JSON.stringify(x.value)} · words: "${x.words.replace(/\s+/g, " ").slice(0, 400)}"${x.wordsEnglish ? `\n     EN: "${x.wordsEnglish.replace(/\s+/g, " ").slice(0, 300)}"` : ""}${x.verifierNote ? `\n     second reader: ${x.verifierNote.slice(0, 200)}` : ""}`);
    }
    console.log(`   ids: ${ids.join(",")}`);
  });
} else if (cmd === "dump") {
  // dump <cc> [sinceISO]: every waiting fact of every account in the country, as `show` prints it.
  // With sinceISO, only accounts that have a suggestion created after it (earlier passes already left the rest).
  const { data: accs } = await db.from("account").select("id, canonical_name, native_name").eq("country_code", a1.toUpperCase()).is("merged_into_id", null).limit(5000);
  const ids = (accs ?? []).map((a) => a.id); const fresh = new Set<string>();
  for (let i = 0; i < ids.length; i += 150) {
    let q = db.from("research_answer").select("account_id").in("account_id", ids.slice(i, i + 150)).eq("status", "proposed").limit(10000);
    if (a2) q = q.gt("created_at", a2);
    const { data } = await q;
    for (const r of data ?? []) if (r.account_id) fresh.add(r.account_id);
  }
  for (const acc of (accs ?? []).filter((x) => fresh.has(x.id))) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the seed client stands in for the app's server client
    const groups = groupAnswers(await loadOpenAnswers(db as any, acc.id));
    console.log(`\n========== ACCOUNT ${acc.id} · ${acc.canonical_name} | ${acc.native_name} · ${groups.length} facts waiting`);
    groups.forEach((g, i) => {
      const gids = [...g.answers.map((x) => x.id), ...(g.date ? [g.date.id] : [])];
      const newest = [...g.answers, ...(g.date ? [g.date] : [])].some((x) => !a2 || ((x as { createdAt?: string }).createdAt ?? "9") > a2);
      console.log(`\n#${i + 1} ${g.question}${g.moneyKind ? `/${g.moneyKind}` : ""} · second reader: ${g.verdict ?? "-"} · ${JSON.stringify(g.fields)}${a2 && !newest ? " · (old)" : ""}`);
      console.log(`   page: ${g.page?.title ?? "?"} · ${g.page?.url ?? "?"} · published ${g.page?.seenDate ?? "?"} · [${g.sourceItemId}]`);
      for (const x of [...g.answers, ...(g.date ? [g.date] : [])]) {
        console.log(`   - ${x.field} = ${JSON.stringify(x.value)} · words: "${x.words.replace(/\s+/g, " ").slice(0, 600)}"${x.wordsEnglish ? `\n     EN: "${x.wordsEnglish.replace(/\s+/g, " ").slice(0, 400)}"` : ""}${x.verifierNote ? `\n     second reader: ${x.verifierNote.slice(0, 200)}` : ""}`);
      }
      console.log(`   ids: ${gids.join(",")}${g.date ? `  (date row: ${g.date.id})` : ""}`);
    });
  }
} else if (cmd === "people") {
  // people <name>: people we already have whose name looks like this, with their current jobs (for "Choose someone we already have").
  const { data } = await db.from("person").select("id, full_name, native_name, country_code, employment(account_id, title, end_date, account:account_id(canonical_name))").is("merged_into_id", null).ilike("full_name", `%${a1.trim().split(/\s+/).join("%")}%`).limit(20);
  for (const p of data ?? []) {
    const jobs = ((p.employment ?? []) as { title: string | null; end_date: string | null; account: { canonical_name: string } | null }[]).map((e) => `${e.account?.canonical_name ?? "?"}: ${e.title ?? "-"}${e.end_date ? ` (ended ${e.end_date})` : ""}`);
    console.log(`${p.id} · ${p.full_name} · ${p.country_code ?? "-"} · ${jobs.join(" ; ") || "no jobs"}`);
  }
  if (!data?.length) console.log("nobody with that name");
} else if (cmd === "dumpacc") {
  // dumpacc <file with account ids, one per line> [earlier dump file]: like dump, for these accounts; facts whose ids are in the earlier dump are marked (seen).
  const { readFileSync } = await import("node:fs");
  const accIds = [...new Set(readFileSync(a1, "utf8").split(/\s+/).filter((x) => /^[0-9a-f-]{36}$/.test(x)))];
  const earlier = a2 ? readFileSync(a2, "utf8") : "";
  for (const id of accIds) {
    const { data: acc } = await db.from("account").select("canonical_name, native_name").eq("id", id).single();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the seed client stands in for the app's server client
    const groups = groupAnswers(await loadOpenAnswers(db as any, id));
    if (!groups.length) continue;
    console.log(`\n========== ACCOUNT ${id} · ${acc?.canonical_name} | ${acc?.native_name} · ${groups.length} facts waiting`);
    groups.forEach((g, i) => {
      const gids = [...g.answers.map((x) => x.id), ...(g.date ? [g.date.id] : [])];
      const seen = earlier && gids.every((x) => earlier.includes(x));
      console.log(`\n#${i + 1} ${g.question}${g.moneyKind ? `/${g.moneyKind}` : ""} · second reader: ${g.verdict ?? "-"} · ${JSON.stringify(g.fields)}${seen ? " · (seen)" : ""}`);
      console.log(`   page: ${g.page?.title ?? "?"} · ${g.page?.url ?? "?"} · published ${g.page?.seenDate ?? "?"} · [${g.sourceItemId}]`);
      for (const x of [...g.answers, ...(g.date ? [g.date] : [])]) {
        console.log(`   - ${x.field} = ${JSON.stringify(x.value)} · words: "${x.words.replace(/\s+/g, " ").slice(0, 600)}"${x.wordsEnglish ? `\n     EN: "${x.wordsEnglish.replace(/\s+/g, " ").slice(0, 400)}"` : ""}${x.verifierNote ? `\n     second reader: ${x.verifierNote.slice(0, 200)}` : ""}`);
      }
      console.log(`   ids: ${gids.join(",")}${g.date ? `  (date row: ${g.date.id})` : ""}`);
    });
  }
} else if (cmd === "dumpnew") {
  // dumpnew <cc> [file,file,…]: like dump, but only facts whose ids do not all appear in the given earlier dumps
  // (a later pass skips what an earlier pass already judged). Accounts with no new fact are left out.
  const { readFileSync, existsSync } = await import("node:fs");
  const earlier = a2.split(",").filter((f) => f && existsSync(f)).map((f) => readFileSync(f, "utf8")).join("\n");
  const { data: accs } = await db.from("account").select("id, canonical_name, native_name").eq("country_code", a1.toUpperCase()).is("merged_into_id", null).limit(5000);
  const ids = (accs ?? []).map((a) => a.id); const open = new Set<string>();
  for (let i = 0; i < ids.length; i += 150) {
    const { data } = await db.from("research_answer").select("account_id").in("account_id", ids.slice(i, i + 150)).eq("status", "proposed").limit(10000);
    for (const r of data ?? []) if (r.account_id) open.add(r.account_id);
  }
  for (const acc of (accs ?? []).filter((x) => open.has(x.id))) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the seed client stands in for the app's server client
    const groups = groupAnswers(await loadOpenAnswers(db as any, acc.id));
    const fresh = groups.map((g, i) => ({ g, i })).filter(({ g }) => ![...g.answers.map((x) => x.id), ...(g.date ? [g.date.id] : [])].every((x) => earlier.includes(x)));
    if (!fresh.length) continue;
    console.log(`\n========== ACCOUNT ${acc.id} · ${acc.canonical_name} | ${acc.native_name} · ${fresh.length} new facts (${groups.length} waiting)`);
    for (const { g, i } of fresh) {
      const gids = [...g.answers.map((x) => x.id), ...(g.date ? [g.date.id] : [])];
      console.log(`\n#${i + 1} ${g.question}${g.moneyKind ? `/${g.moneyKind}` : ""} · second reader: ${g.verdict ?? "-"} · ${JSON.stringify(g.fields)}`);
      console.log(`   page: ${g.page?.title ?? "?"} · ${g.page?.url ?? "?"} · published ${g.page?.seenDate ?? "?"} · [${g.sourceItemId}]`);
      for (const x of [...g.answers, ...(g.date ? [g.date] : [])]) {
        console.log(`   - ${x.field} = ${JSON.stringify(x.value)} · words: "${x.words.replace(/\s+/g, " ").slice(0, 600)}"${x.wordsEnglish ? `\n     EN: "${x.wordsEnglish.replace(/\s+/g, " ").slice(0, 400)}"` : ""}${x.verifierNote ? `\n     second reader: ${x.verifierNote.slice(0, 200)}` : ""}`);
      }
      console.log(`   ids: ${gids.join(",")}${g.date ? `  (date row: ${g.date.id})` : ""}`);
    }
  }
} else if (cmd === "acceptmany") {
  // acceptmany <file>: one fact per line, "accountId<TAB>id,id,…[<TAB>{edits json}[<TAB>{person json}]]". Lines starting with # are skipped.
  // A person column ({"fullName":"…"} or {"existingId":"…"}) runs the Review page's "Who is this?" (acceptWithPersonAction).
  const { readFileSync } = await import("node:fs");
  const { acceptWithPersonAction } = await import("@/modules/accounts/server/review-actions");
  for (const line of readFileSync(a1, "utf8").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))) {
    const [accountId = "", idList = "", editJson = "", personJson = ""] = line.split("\t");
    const edits = editJson ? (JSON.parse(editJson) as Record<string, string | number>) : {};
    const answerIds = idList.split(",").filter(Boolean);
    const res = personJson
      ? await acceptWithPersonAction({ accountId, answerIds, edits, person: JSON.parse(personJson) as { fullName: string } | { existingId: string } })
      : await acceptAnswerGroupAction({ accountId, answerIds, edits });
    console.log(`${res.ok ? "ACCEPTED" : "NOT ACCEPTED"} · ${accountId} · ${idList} · ${res.message}`);
  }
} else if (cmd === "accept") {
  const edits = a3 ? (JSON.parse(a3) as Record<string, string | number>) : {};
  const res = await acceptAnswerGroupAction({ accountId: a1, answerIds: a2.split(",").filter(Boolean), edits });
  console.log(res.ok ? `ACCEPTED · ${res.message}` : `NOT ACCEPTED · ${res.message}`);
} else if (cmd === "acceptwho") {
  // A people suggestion with no person yet ("Who is this?", acceptWithPersonAction): a4 is the full name exactly as the
  // page spells it, or an existing person's id. 22 Nov 2026 (one-step-away MQL accounts).
  const edits = a3 ? (JSON.parse(a3) as Record<string, string | number>) : {};
  const who = process.argv[6] ?? "";
  const person = /^[0-9a-f-]{36}$/.test(who) ? { existingId: who } : { fullName: who };
  const res = await acceptWithPersonAction({ accountId: a1, answerIds: a2.split(",").filter(Boolean), edits, person });
  console.log(res.ok ? `ACCEPTED · ${res.message}` : `NOT ACCEPTED · ${res.message}`);
} else {
  console.error("list <cc> | show <accountId> | accept <accountId> <ids> [edits] | acceptwho <accountId> <ids> <edits|''> <full name|personId>");
  process.exit(1);
}
