/**
 * Turns the real seed (real-data.json) into the research import format
 * (P9a `AnswerSet`), so the same agencies can be loaded through
 * /imports/research and the two paths can be compared. Agencies with a block
 * are skipped (the import never blocks). Usage:
 *   npx tsx scripts/seed/real/to-answer-sets.ts <out.json> [key ...]
 */
import fs from "node:fs";
import { answerSetSchema, type AnswerSet } from "@/modules/extraction";
import { AGENCIES } from "./real-data";

export function toAnswerSets(keys: string[] = []): AnswerSet[] {
  return AGENCIES.filter((ag) => !ag.block && (keys.length === 0 || keys.includes(ag.key))).map((ag) =>
    answerSetSchema.parse({
      account: { name: ag.canonicalName, country: ag.country, nameWords: ag.nameAsWritten, sourceUrl: ag.namePage },
      pages: [...ag.pages, ...ag.unreadPages].map((p) => ({ url: p.url, publisher: p.publisher })),
      people: ag.people.map((p) => ({ name: p.name, sourceUrl: p.namePage, title: p.title })),
      answers: ag.answers.map((a) => ({
        question: a.question,
        field: a.field,
        value: a.value,
        words: a.words,
        sourceUrl: a.url,
        group: a.group,
        person: a.person,
      })),
      notStated: ag.notes.map((n) => ({ question: "stage", field: "note", reason: n.slice(0, 300) })),
    }),
  );
}

if (process.argv[1] && process.argv[1].endsWith("to-answer-sets.ts")) {
  const [out, ...keys] = process.argv.slice(2);
  if (!out) throw new Error("usage: to-answer-sets <out.json> [key ...]");
  const sets = toAnswerSets(keys);
  fs.writeFileSync(out, JSON.stringify({ sets }, null, 2));
  console.log(`${sets.length} agencies, ${sets.reduce((n, s) => n + s.answers.length, 0)} answers → ${out}`);
}
