/**
 * Test set 4 from test set 3 (owner decision, 19 Nov 2026: "a finished trial or test is Pilot, not Ended; Ended means
 * the programme itself stopped"). One row changes: case 62 (Prehospital Services North Denmark Region) stage `ended`
 * on "Med forsøgsordningen afsluttet …" becomes `pilot`. The row is checked with `checkQuote` and `checkAnswerSet`
 * (kept as pilot), the version goes to 4 (a changed row must not compare with set-3 scores), and the change is
 * appended to reader-test-set-3.json.
 *
 *   npx tsx --import ./scripts/seed/real/register.mjs docs/research/logs/remediation-2026-11-19/reader-test-set-3/build-set-4.mts [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import { answerSetUrls, checkAnswerSet } from "../../../../../src/modules/extraction/rules/answer-check";
import { answerSetSchema } from "../../../../../src/modules/extraction/rules/answer-schema";
import { checkQuote } from "../../../../../src/modules/extraction/rules/quote-check";

const ROOT = path.resolve(import.meta.dirname, "../../../../..");
const GOLD = path.join(ROOT, "src/modules/extraction/evals/gold");
const LOG = path.join(ROOT, "docs/research/logs/remediation-2026-11-19/reader-test-set-3.json");
const dry = process.argv.includes("--dry");
const gold = JSON.parse(fs.readFileSync(path.join(GOLD, "cases.json"), "utf8"));
if (gold.version !== 3) throw new Error(`expected test set 3, found ${gold.version}`);
const index = 62;
const c = gold.cases[index];
if (!String(c.id).endsWith("|93e6235940cc")) throw new Error(`case ${index} is ${c.id}`);
const rows = c.expected.filter((e: { question: string; value: unknown }) => e.question === "stage" && e.value === "ended");
if (rows.length !== 1) throw new Error(`case ${index}: expected one ended row, found ${rows.length}`);
const row = rows[0];
const text = fs.readFileSync(path.join(GOLD, c.page), "utf8");
if (!checkQuote({ pageText: text, quote: row.words }).found) throw new Error("words not on the page");
const set = answerSetSchema.parse({
  account: { name: c.agency.name, country: c.agency.country, nameWords: c.agency.name, sourceUrl: c.url },
  pages: [{ url: c.url, publisher: "press" }],
  people: [],
  answers: [{ question: "stage", field: "stage", value: "pilot", words: row.words, sourceUrl: c.url }],
  notStated: [],
});
const check = checkAnswerSet(set, (u) => (answerSetUrls(set).includes(u) ? text : null));
if (check.ok[0]?.value !== "pilot") throw new Error(`checkAnswerSet does not keep pilot: ${JSON.stringify(check.rejected)}`);
// The new code caps the old value the same way: an Ended on these words is now read as Pilot.
const oldCheck = checkAnswerSet(answerSetSchema.parse({ ...set, answers: [{ ...set.answers[0], value: "ended" }] }), (u) => (answerSetUrls(set).includes(u) ? text : null));
const before = { ...row };
row.value = "pilot";
gold.version = 4;
gold.note = `${gold.note} Version 4 (19 Nov 2026, owner: a finished trial or test is Pilot, not Ended; Ended means the programme itself stopped): case 62's "forsøgsordningen afsluttet" row is pilot.`;
const change = {
  decision: "4: a finished trial is pilot",
  change: "change_row",
  case: index,
  id: c.id,
  url: c.url,
  before,
  after: { ...row },
  quoteFound: true,
  keptByCheck: true,
  endedNowCappedTo: check.ok[0] && oldCheck.ok[0] ? oldCheck.ok[0].value : null,
  why: "Owner, 19 Nov 2026: a finished trial or test is Pilot, not Ended; Ended means the programme itself stopped. The words say the trial scheme ended (Med forsøgsordningen afsluttet).",
};
console.log(JSON.stringify(change, null, 1));
if (dry) process.exit(0);
fs.writeFileSync(path.join(GOLD, "cases.json"), `${JSON.stringify(gold, null, 2)}\n`);
const log = JSON.parse(fs.readFileSync(LOG, "utf8"));
log.to = "version 4 (after version 3)";
log.changes.push(change);
log.summary.version4 = { changed: 1, expectedRows: gold.cases.reduce((n: number, k: { expected: unknown[] }) => n + k.expected.length, 0) };
fs.writeFileSync(LOG, `${JSON.stringify(log, null, 2)}\n`);
console.log("written: test set 4");
