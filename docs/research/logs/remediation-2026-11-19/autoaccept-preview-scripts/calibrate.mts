import fs from "node:fs";
import { rowKind, pageKind } from "/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/classify.ts";
const d = JSON.parse(fs.readFileSync("/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/rows-all.json", "utf8"));
const crit = JSON.parse(fs.readFileSync("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/acceptance/criteria-2026-11-18.json", "utf8"));
const counts = new Map<string, number>();
const pages = new Map<string, number>();
const seenPage = new Set<string>();
const created18 = d.rows.filter((r: any) => r.created_at < "2026-11-19");
for (const r of created18) {
  const page = r.source_item ? { ...r.source_item } : null;
  const k = rowKind({ question: r.question, field: r.field, value: r.value, words: r.words, personName: r.person_id ? d.people[r.person_id] : null }, page) ?? "none:" + r.question + "." + r.field;
  counts.set(k, (counts.get(k) ?? 0) + 1);
  if (!seenPage.has(r.source_item_id)) { seenPage.add(r.source_item_id); const pk = pageKind(page); pages.set(pk, (pages.get(pk) ?? 0) + 1); }
}
console.log("rows created before 19 Nov:", created18.length);
for (const k of crit.kinds) { const mine = k.group === "page" ? pages.get(k.id) ?? 0 : counts.get(k.id) ?? 0; console.log([k.id, k.choice, k.count, mine].join("\t")); counts.delete(k.id); pages.delete(k.id); }
console.log("unmatched", [...counts], [...pages]);
