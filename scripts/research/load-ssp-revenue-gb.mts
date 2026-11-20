/**
 * UK revenue for the SSP accounts (S-local-109, owner, 20 Nov 2026), from each company's own filed accounts at Companies
 * House. Most filings are scanned PDFs: the plain fetch saves only web pages and Firecrawl reads only their first pages,
 * so the research read each PDF with a local text-recognition tool (one text per company number). That text is saved
 * as pasted text with where it came from (owner decision 9: a PDF's text is a source when its origin is recorded), and
 * the fact quotes the filing's own Turnover / Revenue line, which must hold the figure (in pounds or £'000):
 *   "Turnover | 4 | 344,655,442 | 330,548,117" → 344,655,442 GBP, the research's fiscal year, basis filing.
 * Only rows of the load file with basis filing and a company number, and accounts with no company_revenue for that year.
 * No AI call. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-ssp-revenue-gb.mts --texts <folder…> [--write]
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const ti = process.argv.indexOf("--texts");
const DIRS = ti > 0 ? process.argv.slice(ti + 1).filter((a) => !a.startsWith("--")) : [];
if (!DIRS.length) throw new Error("Pass --texts <folder…>");

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { saveTextSource } = await import("@/modules/evidence/server");
const { createFactFromProofWith } = await import("@/modules/claims/public-write");

type Row = { level: string; country: string; name: string; companyNumber?: string | null; revenue: { amount: number; currency: string; fiscalYear: number; basis: string; scope: string; sourceUrl: string | null } | null };
const load = JSON.parse(readFileSync("docs/research/private-security/load/ssp-accounts.json", "utf8")) as { rows: Row[] };
const rows = load.rows.filter((r) => r.level === "company" && r.country === "GB" && r.companyNumber && r.revenue?.basis === "filing");
const fmt = (v: number) => Math.round(v).toLocaleString("en-GB");
const n = { checked: 0, noAccount: 0, noText: 0, already: 0, written: 0, wouldWrite: 0, noLine: 0, failed: 0 };

for (const r of rows) {
  n.checked++;
  const rev = r.revenue!; // filtered on basis above
  const num = (r.companyNumber ?? "").replace(/\s/g, "").toUpperCase();
  const file = DIRS.map((d) => `${d}/${num}.txt`).find((f) => existsSync(f));
  if (!file) {
    console.log(`NO TEXT ${r.name} (${num})`);
    n.noText++;
    continue;
  }
  const { data: al, error: alErr } = await db.from("account_alias").select("account:account_id(id, country_code, segment, merged_into_id)").eq("alias", r.name).limit(10);
  if (alErr) throw new Error(`alias lookup: ${alErr.message}`);
  const ids = [...new Set((al ?? []).map((x) => x.account as unknown as { id: string; country_code: string; segment: string; merged_into_id: string | null } | null).filter((a): a is NonNullable<typeof a> => !!a && !a.merged_into_id && a.country_code === "GB" && a.segment === "ssp").map((a) => a.id))];
  if (ids.length !== 1) {
    console.log(`NO ACCOUNT ${r.name}`);
    n.noAccount++;
    continue;
  }
  const accountId = ids[0]!; // length checked
  const { data: had, error: hadErr } = await db.from("claim").select("value").eq("claim_type", "company_revenue").eq("subject_account_id", accountId).neq("status", "archived").limit(20);
  if (hadErr) throw new Error(`claims: ${hadErr.message}`);
  if ((had ?? []).some((c) => (c.value as { fiscal_year?: number } | null)?.fiscal_year === rev.fiscalYear)) {
    n.already++;
    continue;
  }
  const text = readFileSync(file, "utf8");
  // The filing's own line: starts with Turnover / Revenue and holds the figure in pounds or in thousands.
  const wanted = [fmt(rev.amount), fmt(rev.amount / 1000)];
  const line = text
    .split("\n")
    .map((l) => l.trim())
    .find((l) => /^(?:turnover|revenue|sales)\b/i.test(l) && wanted.some((w) => l.includes(w)));
  if (!line) {
    console.log(`NO LINE ${r.name}: no Turnover / Revenue line with ${wanted.join(" or ")}`);
    n.noLine++;
    continue;
  }
  if (!WRITE) {
    console.log(`WOULD WRITE ${r.name}: ${fmt(rev.amount)} GBP ${rev.fiscalYear} ("${line.slice(0, 90)}")`);
    n.wouldWrite++;
    continue;
  }
  const saved = await saveTextSource({
    kind: "pasted_text",
    text,
    capturedFrom: `Companies House filed accounts, text read from the PDF: ${rev.sourceUrl ?? `company ${num}`}`,
    title: `${r.name}: annual report and accounts (Companies House ${num})`,
    tier: "primary",
    isPrimaryPublisher: false,
  });
  if (!saved.ok) {
    console.log(`FAILED ${r.name}: save: ${saved.message}`);
    n.failed++;
    continue;
  }
  const hit = checkQuote({ pageText: saved.text, quote: line });
  if (!hit.found) {
    console.log(`FAILED ${r.name}: the line is not in the saved text`);
    n.failed++;
    continue;
  }
  const { prefix, suffix } = mentionContext(saved.text, hit.start, hit.end);
  const fact = await createFactFromProofWith(db as never, {
    claimType: "company_revenue",
    subjectAccountId: accountId,
    subjectPersonId: null,
    stage: null,
    value: { amount: Math.round(rev.amount), currency: rev.currency, fiscal_year: rev.fiscalYear, scope: rev.scope === "group" ? "group" : "company", basis: "filing" },
    proof: { itemId: saved.itemId, quote: saved.text.slice(hit.start, hit.end), prefix, suffix },
    origin: "import",
  });
  if (fact.ok) {
    console.log(`WRITTEN ${r.name}: ${fmt(rev.amount)} GBP ${rev.fiscalYear}`);
    n.written++;
  } else {
    console.log(`FAILED ${r.name}: ${fact.message}`);
    n.failed++;
  }
}
console.log(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY GB revenue: ${n.checked} companies · ${WRITE ? `written ${n.written}` : `would write ${n.wouldWrite}`} · already ${n.already} · no line ${n.noLine} · no text ${n.noText} · no account ${n.noAccount} · failed ${n.failed}`);
process.exit(0);
