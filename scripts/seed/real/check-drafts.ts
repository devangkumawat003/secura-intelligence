/**
 * Re-seed helper (P6d 1.6): checks draft proposal files against the cached
 * page texts with the app's own rules, before anything is loaded:
 *  - the words are on the page (checkQuote, the same normalisation as the app),
 *  - the value is inside the words (valueInWords / statedDateMatches),
 *  - a stage is never "deployed" on future-intent words (stageWordingViolation),
 *  - fields and enums are from the closed lists,
 *  - every people row names a person from people[] and the words spell the name.
 * Usage: npx tsx scripts/seed/real/check-drafts.ts <pages-dir> <drafts-dir>
 * Prints one line per problem and exits 1 when any is found.
 */
import fs from "node:fs";
import path from "node:path";
import { CHAMPION_ROLES, PROOF_TYPES } from "@/modules/champions";
import { DFR_STAGES, stageWordingViolation } from "@/modules/claims";
import { checkQuote, parseStatedDate, statedDateMatches, valueInWords } from "@/modules/extraction";

import { agencySeedSchema, type AgencySeed } from "./seed-schema";

const draft = agencySeedSchema;
export type Draft = AgencySeed;

const DOCK = new Set(["vendor", "model", "count", "site"]);
const MONEY = new Set(["tender.title", "tender.reference", "tender.deadline", "tender.portal", "tender.estimatedValue", "grant.programme", "grant.amount"]);
const PEOPLE = new Set(["role", "proofType", "championRole"]);

export function loadPages(pagesDir: string): Map<string, string> {
  const index = JSON.parse(fs.readFileSync(path.join(pagesDir, "index.json"), "utf8")) as Record<string, { status: string; file?: string }>;
  const out = new Map<string, string>();
  for (const [url, e] of Object.entries(index)) {
    if (e.status !== "ok" || !e.file) continue;
    const raw = fs.readFileSync(path.join(pagesDir, e.file), "utf8");
    out.set(url, raw.replace(/^URL: .*\nTITLE: .*\n\n/, ""));
  }
  return out;
}

export function checkDraft(d: Draft, pages: Map<string, string>): string[] {
  const problems: string[] = [];
  const say = (what: string) => problems.push(`${d.key}: ${what}`);
  const known = new Set([...d.pages, ...d.unreadPages].map((p) => p.url));
  if (!known.has(d.namePage)) say(`namePage is not one of its pages: ${d.namePage}`);
  const nameText = pages.get(d.namePage);
  if (nameText && !checkQuote({ pageText: nameText, quote: d.nameAsWritten }).found) say(`nameAsWritten "${d.nameAsWritten}" is not on ${d.namePage}`);
  for (const p of d.people) {
    const t = pages.get(p.namePage);
    if (!t) say(`${p.name}: namePage not cached ${p.namePage}`);
    else if (!checkQuote({ pageText: t, quote: p.name }).found) say(`${p.name}: name is not on ${p.namePage}`);
    if (!known.has(p.namePage)) say(`${p.name}: namePage is not one of the agency's pages`);
  }
  const people = new Set(d.people.map((p) => p.name));
  const groups = new Map<string, Set<string>>();
  d.answers.forEach((a, i) => {
    const tag = `answer ${i + 1} (${a.question}.${a.field}="${String(a.value).slice(0, 40)}")`;
    const text = pages.get(a.url);
    if (!known.has(a.url)) say(`${tag}: url is not one of the agency's pages`);
    if (!text) {
      say(`${tag}: page not cached ${a.url}`);
      return;
    }
    const hit = checkQuote({ pageText: text, quote: a.words });
    if (!hit.found) say(`${tag}: words not on the page: "${a.words.slice(0, 80)}"`);
    const qs = groups.get(a.group) ?? new Set();
    qs.add(a.question);
    groups.set(a.group, qs);

    const v = String(a.value);
    switch (a.question) {
      case "dock":
        if (!DOCK.has(a.field)) say(`${tag}: unknown dock field`);
        if (a.field === "count" && (typeof a.value !== "number" || !valueInWords("number", a.value, a.words))) say(`${tag}: count is not a number in the words`);
        if (a.field !== "count" && !valueInWords("text", v, a.words)) say(`${tag}: value is not in the words`);
        break;
      case "stage":
        if (a.field !== "stage" || !(DFR_STAGES as readonly string[]).includes(v)) say(`${tag}: stage must be one of ${DFR_STAGES.join(", ")}`);
        else if (stageWordingViolation(v as (typeof DFR_STAGES)[number], a.words).length > 0) say(`${tag}: future-intent words cannot carry stage "${v}"`);
        break;
      case "money":
        if (!MONEY.has(a.field)) say(`${tag}: unknown money field`);
        if (a.field === "tender.deadline") {
          if (!statedDateMatches(a.words, v.length === 4 ? `${v}-01-01` : v.length === 7 ? `${v}-01` : v, v.length === 4 ? "year" : v.length === 7 ? "month" : "day")) say(`${tag}: deadline is not stated in the words`);
        } else if (!valueInWords("text", v, a.words)) say(`${tag}: value is not in the words`);
        break;
      case "people":
        if (!PEOPLE.has(a.field)) say(`${tag}: unknown people field`);
        if (!a.person) say(`${tag}: people row without "person"`);
        else if (!people.has(a.person)) say(`${tag}: person "${a.person}" is not in people[]`);
        else if (!checkQuote({ pageText: a.words, quote: a.person.split(" ").slice(-1)[0] ?? a.person }).found) say(`${tag}: the words do not name ${a.person}`);
        if (a.field === "role" && !valueInWords("text", v, a.words)) say(`${tag}: role is not in the words`);
        if (a.field === "proofType" && !(PROOF_TYPES as readonly string[]).includes(v)) say(`${tag}: proofType must be one of ${PROOF_TYPES.join(", ")}`);
        if (a.field === "championRole" && !(CHAMPION_ROLES as readonly string[]).includes(v)) say(`${tag}: championRole must be one of ${CHAMPION_ROLES.join(", ")}`);
        break;
      case "date": {
        if (a.field !== "date") say(`${tag}: date field must be "date"`);
        const precision = v.length === 4 ? "year" : v.length === 7 ? "month" : "day";
        const iso = v.length === 4 ? `${v}-01-01` : v.length === 7 ? `${v}-01` : v;
        const stated = parseStatedDate(a.words);
        if ("none" in stated) say(`${tag}: the words state no date (${stated.none})`);
        else if (!statedDateMatches(a.words, iso, precision)) say(`${tag}: the words state ${stated.eventDate} (${stated.precision}), not ${v}`);
        break;
      }
    }
  });
  for (const [g, qs] of groups) {
    if (qs.has("date") && qs.size === 1) say(`group ${g}: a date with no fact in its group`);
    if ([...qs].filter((q) => q !== "date").length > 1) say(`group ${g}: mixes questions ${[...qs].join(", ")}`);
  }
  return problems;
}

async function main() {
  const [pagesDir, draftsDir] = process.argv.slice(2);
  if (!pagesDir || !draftsDir) throw new Error("usage: check-drafts <pages-dir> <drafts-dir>");
  const pages = loadPages(pagesDir);
  let bad = 0;
  for (const file of fs.readdirSync(draftsDir).filter((f) => f.endsWith(".json")).sort()) {
    const parsed = draft.safeParse(JSON.parse(fs.readFileSync(path.join(draftsDir, file), "utf8")));
    if (!parsed.success) {
      bad++;
      console.log(`${file}: invalid shape: ${parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
      continue;
    }
    const problems = checkDraft(parsed.data, pages);
    bad += problems.length;
    console.log(`${parsed.data.key}: ${parsed.data.answers.length} answers, ${problems.length} problem(s)`);
    for (const p of problems) console.log(`  - ${p}`);
  }
  process.exit(bad ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  main().catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}
