/** READ-ONLY: for each name the job would link, how a PERSON decided other mentions with the same spelling and country. */
import fs from "node:fs";
import { loadEnv, serviceClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib";
const db = serviceClient(loadEnv());
const names = JSON.parse(fs.readFileSync("/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/names-all.json", "utf8"));
const users = new Map(((await db.from("app_user").select("id, email")).data ?? []).map((u) => [u.id, u.email]));
const links = names.results.filter((r: any) => r.decision === "would link");
const out: any[] = [];
for (let i = 0; i < links.length; i += 50) {
  const chunk = links.slice(i, i + 50);
  const { data, error } = await db.from("mention").select("id, raw_text, context, resolution, resolved_account_id, resolved_by").eq("entity_kind", "account").in("raw_text", chunk.map((c: any) => c.rawText)).in("resolution", ["linked", "dismissed", "created"]);
  if (error) throw new Error(error.message);
  for (const c of chunk) {
    const same = (data ?? []).filter((m) => m.raw_text === c.rawText && String((m.context as any)?.country ?? "").toUpperCase() === c.country && m.resolved_by && users.get(m.resolved_by) !== "auto-accept@flytbase.com");
    const sameAcc = same.filter((m) => m.resolution === "linked" && m.resolved_account_id === c.accountId).length;
    const otherAcc = same.filter((m) => (m.resolution === "linked" || m.resolution === "created") && m.resolved_account_id !== c.accountId).length;
    const dismissed = same.filter((m) => m.resolution === "dismissed").length;
    out.push({ ...c, personSameAccount: sameAcc, personOtherAccount: otherAcc, personDismissed: dismissed });
  }
}
const ev = out.filter((o) => o.personSameAccount + o.personOtherAccount + o.personDismissed > 0);
const wrong = ev.filter((o) => o.personSameAccount === 0);
fs.writeFileSync("/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/85e8a945-86d2-4156-a6f0-9717408ced82/scratchpad/aa/name-twins.json", JSON.stringify(out));
console.log(JSON.stringify({ wouldLink: out.length, withPersonDecisionOnSameSpelling: ev.length, agree: ev.length - wrong.length, disagree: wrong.length }));
for (const w of wrong.slice(0, 15)) console.log(w.country, w.rawText, "other", w.personOtherAccount, "dismissed", w.personDismissed);
