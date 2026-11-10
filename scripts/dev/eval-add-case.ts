/**
 * Add a reviewed page to the test set (FR-AIC-7: "every interesting
 * rejection from the Review queue can be added as a new case").
 *
 *   npx tsx --env-file=.env.local scripts/dev/eval-add-case.ts <research_answer id> [--dry]
 *
 * Takes the page and agency of that AI suggestion and writes one case:
 *  - the page's saved text → src/modules/extraction/evals/gold/pages/<hash>.txt
 *  - expected rows = the suggestions on that page for that agency that a
 *    person APPROVED as they were. Rejected ones are left out, so a reader
 *    that proposes them again loses precision.
 *  - Edited suggestions are listed for you to add by hand: the person's
 *    value lives on the fact, in a different shape.
 * Every row's words must be on the page (checked before writing). An
 * existing case for the same page and agency is replaced.
 * The case is marked "from review decisions" — have the owner spot-check it
 * (PRD 19: "who spot-checks the owner's answers?").
 */
import fs from "node:fs";
import path from "node:path";
import { foldForMatch } from "../../src/modules/extraction/rules/grounding";
import { loadEnv, serviceClient } from "../seed/lib";

const GOLD = path.join(process.cwd(), "src", "modules", "extraction", "evals", "gold");

async function main() {
  const [answerId, ...rest] = process.argv.slice(2);
  const dry = rest.includes("--dry");
  if (!answerId) throw new Error("Usage: eval-add-case.ts <research_answer id> [--dry]");
  const db = serviceClient(loadEnv());

  const { data: one, error } = await db.from("research_answer").select("id, account_id, source_item_id, status").eq("id", answerId).single();
  if (error || !one) throw new Error(`Suggestion not found: ${error?.message ?? answerId}`);
  if (!one.account_id) throw new Error("This suggestion is parked under a name with no account yet: match the name first.");
  if (one.status === "proposed") throw new Error("This suggestion is still pending review: decide it first.");

  const [{ data: item }, { data: account }, { data: rows }] = await Promise.all([
    db.from("source_item").select("id, url, content_hash, snapshot_path").eq("id", one.source_item_id).single(),
    db.from("account").select("canonical_name, country_code").eq("id", one.account_id).single(),
    db.from("research_answer").select("id, question, field, value, words, status, person:person(full_name)").eq("account_id", one.account_id).eq("source_item_id", one.source_item_id).neq("status", "proposed"),
  ]);
  if (!item || !account) throw new Error("Page or account not found.");
  if (!item.snapshot_path) throw new Error("This page has no saved text.");
  const { data: blob, error: dlErr } = await db.storage.from("snapshots").download(item.snapshot_path);
  if (dlErr || !blob) throw new Error(`Could not read the saved text: ${dlErr?.message ?? "empty"}`);
  const text = await blob.text();
  const folded = foldForMatch(text);

  const hash = item.content_hash.slice(0, 12);
  const expected = [];
  const edited = [];
  for (const r of rows ?? []) {
    const person = (r.person as { full_name: string } | null)?.full_name ?? null;
    if (r.status === "edited") edited.push(`${r.question}.${r.field} = ${JSON.stringify(r.value)} (${r.id})`);
    if (r.status !== "accepted") continue;
    if (typeof r.value !== "string" && typeof r.value !== "number") {
      edited.push(`${r.question}.${r.field}: value is not a plain string or number (${r.id})`);
      continue;
    }
    if (!folded.includes(foldForMatch(r.words))) throw new Error(`The words of ${r.id} are not on the saved page; not adding.`);
    expected.push({ question: r.question, field: r.field, value: r.value, words: r.words, person });
  }
  const people = [...new Set(expected.map((e) => e.person).filter((p): p is string => !!p))];
  const kase = {
    id: `${account.canonical_name}|${hash}`,
    url: item.url,
    page: `pages/${hash}.txt`,
    agency: { name: account.canonical_name, country: account.country_code ?? "" },
    people,
    expected,
    audited: `${new Date().toISOString().slice(0, 10)}, from review decisions (owner to spot-check)`,
  };

  const file = path.join(GOLD, "cases.json");
  const gold = JSON.parse(fs.readFileSync(file, "utf8")) as { version: number; note?: string; cases: { id: string }[] };
  const cases = gold.cases.filter((c) => c.id !== kase.id);
  console.log(`${kase.id}: ${expected.length} expected row${expected.length === 1 ? "" : "s"}, ${(rows ?? []).filter((r) => r.status === "rejected").length} rejected left out.`);
  for (const e of edited) console.log(`  add by hand (edited): ${e}`);
  if (dry) return;
  fs.writeFileSync(path.join(GOLD, kase.page), text);
  fs.writeFileSync(file, `${JSON.stringify({ ...gold, cases: [...cases, kase] }, null, 2)}\n`);
  console.log(`Written: ${kase.page} and the case in cases.json (${cases.length + 1} cases).`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
