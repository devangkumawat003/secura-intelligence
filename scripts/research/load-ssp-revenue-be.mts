/**
 * Belgian revenue for the SSP accounts (S-local-109, owner, 20 Nov 2026: "revenue … per SSP account"). The figure is
 * the turnover (code 70, "Omzet" / "Chiffre d'affaires") in the company's own filing at the National Bank (NBB Central
 * Balance Sheet Office). The filing's public PDF is rendered by Firecrawl (the plain fetch saves only web pages and
 * text), saved as a Primary page, and the code-70 row of the table is the quote: e.g.
 *   "| Omzet | 6.10 | 70 | 187.626.886 | 175.434.206 |"  → 187,626,886 EUR, the filing's fiscal year, basis filing.
 * Inputs: the load file (company numbers) and the NBB filing list the research made (`<kbo>|name|start|end|…|ref=…|<deposit id>`,
 * one line per filing). Only accounts with no company_revenue fact for that year. No AI call. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-ssp-revenue-be.mts --filings <file…> [--write]
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const fi = process.argv.indexOf("--filings");
const FILES = fi > 0 ? process.argv.slice(fi + 1).filter((a) => !a.startsWith("--")) : [];
if (!FILES.length) throw new Error("Pass --filings <file…>");

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { saveRenderedWebSource } = await import("@/modules/evidence/server/pages/save-web");
const { firecrawlConfig, scrapePage } = await import("@/modules/collectors/server/firecrawl");
const { createFactFromProofWith } = await import("@/modules/claims/public-write");

/** The newest filing per company number: deposit id and fiscal year. */
const filing = new Map<string, { deposit: string; year: number; name: string }>();
for (const f of FILES)
  for (const line of readFileSync(f, "utf8").split("\n")) {
    const p = line.split("|");
    const kbo = p[0]?.trim() ?? "";
    const deposit = p.at(-1)?.trim() ?? "";
    const end = p[3]?.trim() ?? "";
    if (!/^\d{10}$/.test(kbo) || !/^[0-9a-f-]{36}$/.test(deposit) || !/^\d{4}-\d{2}-\d{2}$/.test(end)) continue;
    const year = Number(end.slice(0, 4));
    const had = filing.get(kbo);
    if (!had || had.year < year) filing.set(kbo, { deposit, year, name: p[1]?.trim() ?? "" });
  }

const load = JSON.parse(readFileSync("docs/research/private-security/load/ssp-accounts.json", "utf8")) as { rows: Array<{ level: string; country: string; name: string; companyNumber?: string | null }> };
const rows = load.rows.filter((r) => r.level === "company" && r.country === "BE" && r.companyNumber);
const fc = firecrawlConfig();
if (!fc) throw new Error("Firecrawl is not set up");
const n = { checked: 0, noAccount: 0, noFiling: 0, already: 0, written: 0, wouldWrite: 0, noRow: 0, failed: 0 };
const AMOUNT = /^\d{1,3}(?:\.\d{3})*$/;

for (const r of rows) {
  n.checked++;
  const kbo = (r.companyNumber ?? "").replace(/\D/g, "");
  const { data: al, error: alErr } = await db.from("account_alias").select("account:account_id(id, country_code, segment, merged_into_id)").eq("alias", r.name).limit(10);
  if (alErr) throw new Error(`alias lookup: ${alErr.message}`);
  const ids = [...new Set((al ?? []).map((x) => x.account as unknown as { id: string; country_code: string; segment: string; merged_into_id: string | null } | null).filter((a): a is NonNullable<typeof a> => !!a && !a.merged_into_id && a.country_code === "BE" && a.segment === "ssp").map((a) => a.id))];
  if (ids.length !== 1) {
    console.log(`NO ACCOUNT ${r.name}`);
    n.noAccount++;
    continue;
  }
  const accountId = ids[0]!; // length checked
  const f = filing.get(kbo);
  if (!f) {
    console.log(`NO FILING ${r.name} (${kbo})`);
    n.noFiling++;
    continue;
  }
  const { data: had, error: hadErr } = await db.from("claim").select("value").eq("claim_type", "company_revenue").eq("subject_account_id", accountId).neq("status", "archived").limit(20);
  if (hadErr) throw new Error(`claims: ${hadErr.message}`);
  if ((had ?? []).some((c) => (c.value as { fiscal_year?: number } | null)?.fiscal_year === f.year)) {
    n.already++;
    continue;
  }
  const url = `https://consult.cbso.nbb.be/api/external/broker/public/deposits/pdf/${f.deposit}`;
  let text: string;
  let finalUrl = url;
  try {
    const page = await scrapePage(fc, url).catch(async (err: unknown) => {
      if (!String(err instanceof Error ? err.message : err).includes("429")) throw err;
      await new Promise((res) => setTimeout(res, 30_000));
      return scrapePage(fc, url);
    });
    text = page.text;
    finalUrl = page.url;
  } catch (err) {
    console.log(`FAILED ${r.name}: ${err instanceof Error ? err.message.slice(0, 120) : err}`);
    n.failed++;
    continue;
  }
  // The turnover row: a table line whose code cell is exactly 70, then this year's amount.
  const line = text.split("\n").find((l) => {
    const cells = l.split("|").map((c) => c.trim());
    const i = cells.indexOf("70");
    return i > 0 && AMOUNT.test(cells[i + 1] ?? "");
  });
  if (!line) {
    console.log(`NO TURNOVER ROW ${r.name}: the filing states no code 70 (an abbreviated filing shows only the gross margin)`);
    n.noRow++;
    continue;
  }
  const cells = line.split("|").map((c) => c.trim());
  const amount = Number((cells[cells.indexOf("70") + 1] ?? "").replace(/\./g, ""));
  if (!WRITE) {
    console.log(`WOULD WRITE ${r.name}: ${amount.toLocaleString("en-GB")} EUR ${f.year} ("${line.trim().slice(0, 90)}")`);
    n.wouldWrite++;
    continue;
  }
  const saved = await saveRenderedWebSource({
    db: db as never,
    url: finalUrl,
    title: `${f.name}: annual accounts ${f.year} (National Bank of Belgium)`,
    publisher: "National Bank of Belgium",
    publishDate: null,
    language: null,
    text,
    tier: "primary",
    isPrimaryPublisher: false,
  });
  if (!saved.ok) {
    console.log(`FAILED ${r.name}: save: ${saved.message}`);
    n.failed++;
    continue;
  }
  const hit = checkQuote({ pageText: saved.text, quote: line.trim() });
  if (!hit.found) {
    console.log(`FAILED ${r.name}: the turnover row is not on the saved page`);
    n.failed++;
    continue;
  }
  const { prefix, suffix } = mentionContext(saved.text, hit.start, hit.end);
  const fact = await createFactFromProofWith(db as never, {
    claimType: "company_revenue",
    subjectAccountId: accountId,
    subjectPersonId: null,
    stage: null,
    value: { amount, currency: "EUR", fiscal_year: f.year, scope: "company", basis: "filing" },
    proof: { itemId: saved.itemId, quote: saved.text.slice(hit.start, hit.end), prefix, suffix },
    origin: "import",
  });
  if (fact.ok) {
    console.log(`WRITTEN ${r.name}: ${amount.toLocaleString("en-GB")} EUR ${f.year}`);
    n.written++;
  } else {
    console.log(`FAILED ${r.name}: ${fact.message}`);
    n.failed++;
  }
}
console.log(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY BE revenue: ${n.checked} companies · ${WRITE ? `written ${n.written}` : `would write ${n.wouldWrite}`} · already ${n.already} · no turnover row ${n.noRow} · no filing ${n.noFiling} · no account ${n.noAccount} · failed ${n.failed}`);
process.exit(0);
