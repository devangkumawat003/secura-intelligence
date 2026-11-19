/**
 * Runs the Auto-accept job once (owner decision 23, S-local-51), the same code as the radar worker's
 * accepting lane and POST /api/jobs/auto-accept.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/auto-accept.mts --dry|--preview [--contacts] [--accounts 25] [--names 50] [--country BE]
 *
 * --dry reads only and prints what it would accept (no job_run, no batch, no write). Without --dry it accepts.
 * --contacts (with --dry / --preview) previews the contact lane as if `auto_accept_contacts` were on (S-local-96).
 */
import { runAutoAcceptJob } from "@/modules/extraction/server";

function flag(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}
const num = (v: string | null) => (v && /^\d+$/.test(v) ? Number(v) : undefined);

const r = await runAutoAcceptJob({ trigger: "manual", dry: flag("dry") === "true" || flag("preview") === "true", preview: flag("preview") === "true", previewContacts: flag("contacts") === "true", maxAccounts: num(flag("accounts")), maxNames: num(flag("names")), country: flag("country") });
console.log(`${r.outcome}${r.dry ? " (dry run)" : ""}: ${r.message}`);
console.log("switches:", JSON.stringify(r.switches));
const linked = r.names.filter((n) => n.accountId);
const why = new Map<string, number>();
for (const n of r.names) if (!n.accountId) why.set(n.decision, (why.get(n.decision) ?? 0) + 1);
console.log(`names: ${r.names.length} looked at, ${linked.length} ${r.dry ? "would link" : "linked"}; not linked: ${[...why].map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`);
for (const n of linked.slice(0, 10)) console.log(`  name "${n.rawText}" → ${n.accountId}`);
const skipped = new Map<string, number>();
for (const a of r.accounts) for (const [k, v] of Object.entries(a.skipped)) skipped.set(k, (skipped.get(k) ?? 0) + (v ?? 0));
console.log(`accounts: ${r.accounts.length}; facts ${r.dry ? "to accept" : "accepted"}: ${r.accounts.reduce((n, a) => n + a.facts.filter((f) => f.ok).length, 0)}; left for review: ${[...skipped].map(([k, v]) => `${k} ${v}`).join(", ") || "none"}`);
for (const a of r.accounts.filter((x) => x.facts.length || x.contacts).slice(0, 15)) {
  console.log(`  ${a.accountName}: ${a.facts.map((f) => `${f.question}(${f.summary.slice(0, 60)})${f.ok ? "" : ` FAILED ${f.message}`}`).join("; ")}${a.contacts ? ` · ${a.contacts} contact status` : ""}${a.mql ? ` · MQL: ${a.mql}` : ""}`);
}
for (const a of r.accounts.filter((x) => x.contactStatuses?.length).slice(0, 15)) {
  for (const c of a.contactStatuses ?? []) console.log(`  contact ${a.accountName}: ${c.personName} → ${c.status} (${c.why}: ${c.matched.slice(0, 50)})${c.jobCheck ? ` · job check ${c.jobCheck}` : ""}${c.ok ? "" : ` FAILED ${c.message}`}`);
}
process.exit(r.outcome === "failed" ? 1 : 0);
