/**
 * Builds the second reader's frozen test set (remediation 19 Nov 2026, owner: "wait for better AI first").
 * READ-ONLY on the database (plain reads with the service role); writes only the test-set files:
 *   src/modules/extraction/evals/verifier/cases.json and evals/verifier/pages/<hash>.txt
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-verifier-build.mts \
 *     [--picks src/modules/extraction/evals/verifier/picks-2026-11-19.json] [--dry]
 *
 * The picks file lists research_answer ids with a label:
 *  - `rejected`: a suggestion that must not be accepted: the Auto-accept preview's wrong would-accepts (the ten in
 *    autoaccept-preview.md and the rows in a reject kind of the acceptance criteria, hand-checked one by one) and the
 *    owner's own rejections with a reason (the 86 rows rejected because their name was dismissed are left out: that
 *    is a decision about a name, not about the fact);
 *  - `accepted`: a suggestion a person accepted (the owner, or the delegated reviewer), not in a reject kind of the
 *    acceptance criteria (accepts made before the 19 Nov dock and stage rules are left out).
 * Each page is stored with its text and who each agency is (`agencyIdentities`: identity only, never facts), so the
 * set scores the same input every time, whatever happens to the rows later. A row is sent as production sends it.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { jobDb } from "@/modules/collectors/server/db";
import { agencyIdentities, readSnapshot } from "@/modules/extraction/server";

const args = process.argv.slice(2);
const flag = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const ROOT = process.cwd();
const SET = path.join(ROOT, "src/modules/extraction/evals/verifier");
const picksFile = flag("--picks") ?? path.join(SET, "picks-2026-11-19.json");
const dry = args.includes("--dry");

const pickSchema = z.object({ id: z.uuid(), label: z.enum(["rejected", "accepted"]), why: z.string(), kind: z.string().nullable().optional() });
const picks = z.array(pickSchema).parse(JSON.parse(fs.readFileSync(picksFile, "utf8")));
const scalar = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? String(v) : JSON.stringify(v));

const db = jobDb();
const rows: { id: string; account_id: string | null; question: string; field: string; value: unknown; words: string; person_id: string | null; source_item_id: string; verifier_verdict: string | null; status: string }[] = [];
const ids = picks.map((p) => p.id);
for (let i = 0; i < ids.length; i += 100) {
  const { data, error } = await db.from("research_answer").select("id, account_id, question, field, value, words, person_id, source_item_id, verifier_verdict, status").in("id", ids.slice(i, i + 100));
  if (error) throw new Error(error.message);
  rows.push(...(data ?? []));
}
const rowById = new Map(rows.map((r) => [r.id, r]));
const missing = ids.filter((id) => !rowById.has(id));
if (missing.length) console.log(`${missing.length} picked rows not found: ${missing.slice(0, 5).join(", ")}`);

const personIds = [...new Set(rows.map((r) => r.person_id).filter((p): p is string => !!p))];
const personName = new Map<string, string>();
for (let i = 0; i < personIds.length; i += 100) {
  const { data, error } = await db.from("person").select("id, full_name").in("id", personIds.slice(i, i + 100));
  if (error) throw new Error(error.message);
  for (const p of data ?? []) personName.set(p.id, p.full_name);
}
const accountIds = [...new Set(rows.map((r) => r.account_id).filter((a): a is string => !!a))];
const identity = await agencyIdentities(db, accountIds);

const byPage = new Map<string, typeof picks>();
for (const p of picks) {
  const r = rowById.get(p.id);
  if (!r?.account_id) continue;
  byPage.set(r.source_item_id, [...(byPage.get(r.source_item_id) ?? []), p]);
}

const pages: unknown[] = [];
let skipped = 0;
for (const [pageId, list] of byPage) {
  const { data: item, error } = await db.from("source_item").select("id, url, snapshot_path, capture_kind").eq("id", pageId).maybeSingle();
  if (error) throw new Error(error.message);
  const text = item ? await readSnapshot(db, item.snapshot_path) : null;
  if (!item || !text) {
    skipped += list.length;
    continue;
  }
  const hash = crypto.createHash("sha256").update(text).digest("hex").slice(0, 12);
  if (!dry) {
    fs.mkdirSync(path.join(SET, "pages"), { recursive: true });
    fs.writeFileSync(path.join(SET, "pages", `${hash}.txt`), text);
  }
  const accountsHere = [...new Set(list.map((p) => rowById.get(p.id)!.account_id!))]; // safe: pages only hold rows with an account
  pages.push({
    id: pageId,
    url: item.url,
    file: `pages/${hash}.txt`,
    agencies: accountsHere.map((a) => ({ accountId: a, ...identity.get(a)! })), // safe: identities loaded for every account id
    rows: list.map((p) => {
      const r = rowById.get(p.id)!; // safe: byPage only holds found rows
      return {
        id: r.id,
        accountId: r.account_id,
        question: r.question,
        field: r.field,
        value: scalar(r.value),
        words: r.words,
        person: r.person_id ? (personName.get(r.person_id) ?? null) : null,
        label: p.label,
        why: p.why,
        kind: p.kind ?? null,
        liveVerdict: r.verifier_verdict,
      };
    }),
  });
}

const all = pages as { rows: { label: string; question: string }[] }[];
const count = (label: string) => {
  const out: Record<string, number> = {};
  for (const p of all) for (const r of p.rows) if (r.label === label) out[r.question] = (out[r.question] ?? 0) + 1;
  return out;
};
const set = {
  version: 1,
  builtAt: new Date().toISOString(),
  note:
    "Second reader test set v1 (19 Nov 2026). rejected = must not be accepted (the Auto-accept preview's wrong would-accepts, hand-checked, and the owner's rejections with a reason); accepted = a person accepted it and it is not in a reject kind of the acceptance criteria. Built by scripts/dev/eval-verifier-build.mts from picks-2026-11-19.json. Scored by scripts/dev/eval-verifier.mts --set.",
  pages,
};
console.log(`pages ${pages.length}, rows rejected ${JSON.stringify(count("rejected"))}, accepted ${JSON.stringify(count("accepted"))}, rows without a page text ${skipped}`);
if (!dry) fs.writeFileSync(path.join(SET, "cases.json"), `${JSON.stringify(set, null, 1)}\n`);
