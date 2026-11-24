/**
 * Load the SSP top-30 companies (S-local-107, owner, 20 Nov 2026: "we now add these companies in our app and tag
 * these accounts SSP"). Input: docs/research/private-security/load/ssp-accounts.json, built from the top-30 research
 * files minus the companies we already work with (already-working-with.md).
 *
 * Delegated-approver intake, run on the owner's instruction; every decision is printed and written to a log.
 * Order: groups → country companies → branches, so each parent exists before its children. For each row:
 *   1. An account we already hold with this exact name in the country (or a group anywhere) is linked, never
 *      duplicated; a similar name scoring 0.4 or more (top_account_matches) is held for the owner, never linked.
 *   2. Otherwise the name's proof page is saved (the evidence module's save path; the firm's own site is Primary),
 *      the name is found on it (quote check), a mention is added, and create_account() makes the account from it
 *      (kind parent_body / enterprise, the private security type, the parent). The SSP tag follows from the kind
 *      (S-local-107 trigger): nothing sets it by hand.
 *   3. A company_revenue fact is written from the revenue page only when its quoted words are on the saved page
 *      (origin import, basis filing / annual_report / ranking). A second run adds nothing it already added.
 * No AI call is made. Dry run by default (pages are fetched, not saved; nothing is written).
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-ssp-accounts.mts [--write] [--country GB] [--level group|company|branch]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const WRITE = process.argv.includes("--write");
const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? (process.argv[i + 1] ?? null) : null;
};
const ONLY_COUNTRY = arg("--country");
const ONLY_LEVEL = arg("--level");
/**
 * `--create-near "Name A|Name B"`: these rows are created even though an existing account scores 0.6 or more, with an
 * audited reason naming that account (CLAUDE.md: creating while a candidate scores > 0.6 needs an audited reason).
 * Only for rows a person has checked are different legal companies (e.g. "Carlisle Security Services" vs
 * "Securitas Security Services", or sister companies of one group).
 */
const CREATE_NEAR = new Set((arg("--create-near") ?? "").split("|").map((x) => x.trim().toLowerCase()).filter(Boolean));
/**
 * `--file <json>` / `--reason "<text>"` / `--log <path>`: the same intake for another list (24 Nov 2026: the companies
 * and agencies seen at events that we did not hold, owner: "Add them"). Defaults are the SSP top-30 load.
 */
const LOAD_FILE = arg("--file") ?? "docs/research/private-security/load/ssp-accounts.json";
const REASON = arg("--reason") ?? "S-local-107 (owner, 20 Nov 2026): SSP top 30 load";
const LOG_FILE = arg("--log");

const { AGENCY_TYPES } = await import("@/modules/accounts");
const TYPES = AGENCY_TYPES;
const rowSchema = z.object({
  key: z.string().min(1),
  level: z.enum(["group", "company", "branch"]),
  country: z.string().regex(/^[A-Z]{2}$/),
  name: z.string().trim().min(1),
  // An agency row (kind agency) takes a public-safety type; set_dfr_profile refuses a type that does not fit the kind.
  kind: z.enum(["parent_body", "enterprise", "agency"]),
  agencyType: z.enum(TYPES).nullable(),
  parentKey: z.string().nullable(),
  website: z.string().nullable(),
  nameSourceUrl: z.string().url().nullable(),
  revenue: z
    .object({
      amount: z.number().positive(),
      currency: z.string().regex(/^[A-Z]{3}$/),
      fiscalYear: z.number().int(),
      basis: z.enum(["filing", "annual_report", "ranking"]),
      scope: z.enum(["company", "group"]),
      sourceUrl: z.string().url().nullable(),
      quote: z.string().nullable(),
    })
    .nullable(),
  rank: z.number().nullable().optional(),
  notes: z.string().nullable().optional(),
});
type Row = z.infer<typeof rowSchema>;

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { pageReader } = await import("./lib-ssp-pages.mjs");
const { createOrganisationAction } = await import("@/modules/evidence/server/resolve/actions");
const { setParentAction } = await import("@/modules/accounts/server/parent-actions");
const { createFactFromProofWith } = await import("@/modules/claims/public-write");

const file = z.object({ rows: z.array(rowSchema) }).parse(JSON.parse(readFileSync(LOAD_FILE, "utf8")));
const ORDER = { group: 0, company: 1, branch: 2 } as const;
const rows = file.rows
  .filter((r) => (!ONLY_COUNTRY || r.country === ONLY_COUNTRY || r.level === "group") && (!ONLY_LEVEL || r.level === ONLY_LEVEL))
  .sort((a, b) => ORDER[a.level] - ORDER[b.level]);
const byKey = new Map(file.rows.map((r) => [r.key, r]));

const out: string[] = [];
const say = (s: string) => {
  out.push(s);
  console.log(s);
};
const host = (u: string | null) => {
  try {
    return u ? new URL(u).hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
};
/** A legal or group ending ("Limited", "A/S", "Co., Ltd.", "plc", "Group" …), stripped one at a time. */
const ENDING = /\s*[,.]?\s*(?:limited|ltd|plc|llc|inc|b\.?v|n\.?v|s\.?a\.?s?|s\.?r\.?l|srl|sprl|gmbh|ab|a\/s|as|asa|oy|se|co|corp|corporation|company|holding|holdings|group|groupe|international)\.?\s*$/i;
/**
 * Spellings to look for on the page, longest first: the name, without brackets, then with its legal and group endings
 * taken off one at a time, and without a leading "The" / "Groupe" ("Groupe SERIS" → "SERIS", "Mitie Group plc" → "Mitie").
 * The account keeps the full legal name; the mention keeps the page's own spelling.
 */
function spellings(name: string): string[] {
  const out = [name];
  let cur = name.replace(/\s*\([^)]*\)/g, "").trim();
  out.push(cur);
  for (let i = 0; i < 4; i++) {
    const next = cur.replace(ENDING, "").trim();
    if (next === cur || next.length < 3) break;
    out.push(next);
    cur = next;
  }
  for (const s of [...out]) out.push(s.replace(/^(?:the|groupe|group)\s+/i, "").trim());
  // Last: the brand alone, the words before the first generic one ("Securitas Security Services (UK) Limited" →
  // "Securitas", "Bidvest Noonan (UK) Limited" → "Bidvest Noonan"), only when it is at least 4 letters.
  const brand = cur.replace(/^(?:the|groupe|group)\s+/i, "").split(/\s+(?:security|securite|beveiliging|bewaking|services?|solutions?|systems?|protection|fire|facility|facilities|technologies|technology|group|groupe|holdings?|international)\b/i)[0]?.trim() ?? "";
  // A brand of four letters or more, or a short all-capital brand ("OCS", "ISS", "ADT").
  if (brand.length >= 4 || /^[A-Z&.]{3}$/.test(brand)) out.push(brand);
  return [...new Set(out)].filter((s) => s.length >= 3);
}

/**
 * The name on the page whatever its capitals ("SECOM" for "Secom plc"), as a whole word; returns the page's own
 * spelling so the mention and the quote check use exactly what the page says.
 */
function findOnPage(text: string, spelling: string): { start: number; end: number } | null {
  const esc = spelling.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const m = new RegExp(`(?<![\\p{L}\\p{N}])${esc}(?![\\p{L}\\p{N}])`, "iu").exec(text);
  return m ? { start: m.index, end: m.index + m[0].length } : null;
}

/** A name for joining the two research files: lower case, no legal ending, no brackets ("Securitas Nederland B.V." = "Securitas Nederland"). */
const looseName = (n: string) => spellings(n).at(-1)?.toLowerCase() ?? n.toLowerCase();

/** Pages on the firm's own site from the profile research (profiles/profile-<cc>.json): more places its name is. */
const profileUrls = new Map<string, string[]>();
for (const cc of ["us", "gb", "be", "nl"]) {
  const f = `docs/research/private-security/profiles/profile-${cc}.json`;
  if (!existsSync(f)) continue;
  const parsed = JSON.parse(readFileSync(f, "utf8")) as { companies?: Array<{ name: string; website?: string | null; services?: Array<{ url?: string | null }> }> };
  for (const c of parsed.companies ?? []) {
    const own = (() => {
      try {
        return c.website ? new URL(c.website).hostname.replace(/^www\./, "") : null;
      } catch {
        return null;
      }
    })();
    const urls = [...new Set((c.services ?? []).map((x) => x.url).filter((u): u is string => !!u && !!own && u.includes(own)))].slice(0, 3);
    profileUrls.set(`${cc.toUpperCase()}|${looseName(c.name)}`, urls);
  }
}

const pages = pageReader({ write: WRITE, db });

const accountOf = new Map<string, string>(); // row key → account id
const n = { linked: 0, created: 0, held: 0, skipped: 0, failed: 0, parentSet: 0, revenue: 0, revenueMissed: 0 };
const held: string[] = [];
const per = new Map<string, number>();
const tally = (r: Row, what: string) => per.set(`${r.country} ${r.level} ${what}`, (per.get(`${r.country} ${r.level} ${what}`) ?? 0) + 1);

for (const r of rows) {
  const label = `${r.country} ${r.level} "${r.name}"${r.agencyType ? ` (${r.agencyType})` : ""}`;
  const parentId = r.parentKey ? (accountOf.get(r.parentKey) ?? null) : null;
  // A parent that could not be loaded leaves the account without one (noted); a person can set it later.
  if (r.parentKey && !parentId && byKey.has(r.parentKey)) say(`  NOTE ${label}: its parent "${byKey.get(r.parentKey)?.name}" was not loaded; loaded without a parent`);

  // 1. Already in the app? Exact name (or alias) in the country; a group may be held under another country.
  const { data: exact } = await db.from("account_alias").select("account_id, account:account_id(id, kind, country_code, canonical_name, parent_account_id, merged_into_id)").ilike("alias", r.name).limit(10).throwOnError();
  const same = (exact ?? [])
    .map((x) => x.account as unknown as { id: string; kind: string; country_code: string | null; canonical_name: string; parent_account_id: string | null; merged_into_id: string | null } | null)
    .filter((a): a is NonNullable<typeof a> => !!a && !a.merged_into_id && (r.level === "group" || a.country_code === r.country));
  const sameIds = [...new Set(same.map((a) => a.id))];
  if (sameIds.length === 1) {
    const a = same[0]!; // length checked
    if (a.kind !== r.kind && !(r.kind === "enterprise" && a.kind === "enterprise")) {
      const line = `HOLD ${label}: we hold "${a.canonical_name}" [${a.id}] with kind ${a.kind}, not ${r.kind}`;
      say(line);
      held.push(line);
      n.held++;
      tally(r, "held");
      continue;
    }
    accountOf.set(r.key, a.id);
    say(`LINK ${label} → existing [${a.id}]`);
    n.linked++;
    tally(r, "linked");
    if (WRITE && parentId && !a.parent_account_id) {
      const p = await setParentAction({ accountId: a.id, parentId, reason: REASON });
      if (p.ok) {
        n.parentSet++;
        say(`  PARENT set → ${byKey.get(r.parentKey ?? "")?.name}`);
      } else say(`  PARENT not set: ${p.message}`);
    } else if (parentId && a.parent_account_id && a.parent_account_id !== parentId) say(`  NOTE: its parent is set to another account; left as it is`);
  } else if (sameIds.length > 1) {
    const line = `HOLD ${label}: ${sameIds.length} accounts already carry this name`;
    say(line);
    held.push(line);
    n.held++;
    tally(r, "held");
    continue;
  } else {
    const { data: tm, error: tmErr } = await db.rpc("top_account_matches", { p_name: r.name, p_country_code: r.country, p_limit: 3 });
    if (tmErr) {
      say(`FAIL ${label}: match lookup: ${tmErr.message}`);
      n.failed++;
      tally(r, "failed");
      continue;
    }
    const best = (tm ?? [])[0];
    // CLAUDE.md matching: ≥ 0.6 is a candidate (held for the owner); 0.4–0.6 is shown and the new account carries an
    // audited reason naming it; below 0.4 is not suggested.
    const near = best && Number(best.score) >= 0.4 ? `; nearest existing name "${best.canonical_name}" (${Number(best.score).toFixed(2)}) is another organisation${Number(best.score) >= 0.6 ? " (checked: a different legal company)" : ""}` : "";
    const createNear = CREATE_NEAR.has(r.name.toLowerCase());
    if (best && Number(best.score) >= 0.6 && !createNear) {
      const line = `HOLD ${label}: similar existing account "${best.canonical_name}" [${best.account_id}] score ${Number(best.score).toFixed(2)}`;
      say(line);
      held.push(line);
      n.held++;
      tally(r, "held");
      continue;
    }
    // 2. Mentions before records: the name on its saved proof page, then create_account() from that mention.
    // Branches wait: their names ("Company – Office") are not on a locations page as written, and the office alone
    // ("Aberdeen") would become an alias that links every later "Aberdeen" to the branch.
    if (r.level === "branch") {
      say(`WAIT ${label}: branches are held until a branch can be created without its bare office name as an alias`);
      n.skipped++;
      tally(r, "branch held");
      continue;
    }
    const urls = [...new Set([r.nameSourceUrl, r.website, ...(profileUrls.get(`${r.country}|${looseName(r.name)}`) ?? [])].filter((u): u is string => !!u))];
    if (!urls.length) {
      say(`SKIP ${label}: no page to prove the name`);
      n.skipped++;
      tally(r, "skipped");
      continue;
    }
    let pg: { itemId: string | null; text: string } | null = null;
    let url = "";
    let spelled: { sp: string; hit: { start: number; end: number } } | null = null;
    const tried: string[] = [];
    const spell = (text: string) => {
      for (const sp of spellings(r.name)) {
        const at = findOnPage(text, sp);
        const onPage = at ? text.slice(at.start, at.end) : "";
        // A name, not a word: the page's spelling starts with a capital or a digit (S-local-109b: "security" and
        // "effective" were once taken as brands from ordinary prose). It must pass the app's quote check too.
        if (at && /^[\p{Lu}\p{N}]/u.test(onPage) && checkQuote({ pageText: text, quote: onPage }).found) return { sp: onPage, hit: at };
      }
      return null;
    };
    for (const u of urls) {
      const got = await pages.find(u, !!host(r.website) && host(u) === host(r.website), spell);
      if ("error" in got) {
        tried.push(`${host(u)}: ${got.error.slice(0, 70)}`);
        continue;
      }
      pg = got.page;
      spelled = got.found;
      url = u;
      break;
    }
    if (!pg || !spelled) {
      say(`SKIP ${label}: ${tried.join("; ")}`);
      n.skipped++;
      tally(r, "name not found");
      continue;
    }
    const own = !!host(r.website) && host(url) === host(r.website);
    if (!WRITE) {
      say(`CREATE ${label}: name found on ${own ? "its own site" : host(url)} as "${spelled.sp}"${r.parentKey ? `; parent "${byKey.get(r.parentKey)?.name}"` : ""}${best ? ` (best existing match "${best.canonical_name}" ${Number(best.score).toFixed(2)})` : ""}`);
      accountOf.set(r.key, `dry:${r.key}`);
      n.created++;
      tally(r, "would create");
    } else {
      const { prefix, suffix } = mentionContext(pg.text, spelled.hit.start, spelled.hit.end);
      const { data: m, error: mErr } = await db.rpc("add_mention", {
        p_entity_kind: "account",
        p_raw_text: pg.text.slice(spelled.hit.start, spelled.hit.end),
        p_source_item_id: pg.itemId!, // write mode: saveWebSource returned the item
        p_text_prefix: prefix || undefined,
        p_text_suffix: suffix || undefined,
        p_context: { country: r.country },
      });
      const row = m?.[0];
      if (mErr || !row) {
        say(`FAIL ${label}: mention: ${mErr?.message ?? "no row"}`);
        n.failed++;
        tally(r, "failed");
        continue;
      }
      if (row.resolution === "dismissed") {
        say(`SKIP ${label}: the name is blocked`);
        n.skipped++;
        tally(r, "blocked");
        continue;
      }
      if (row.resolution === "auto_linked" && row.resolved_id) {
        const line = `HOLD ${label}: the name linked itself to an existing account [${row.resolved_id}]; mention ${row.mention_id} left for Match review`;
        say(line);
        held.push(line);
        n.held++;
        tally(r, "held");
        continue;
      }
      const res = await createOrganisationAction({
        mentionId: row.mention_id,
        kind: r.kind,
        canonicalName: r.name,
        country: r.country,
        domain: host(r.website) ?? undefined,
        parentId: parentId && !parentId.startsWith("dry:") ? parentId : undefined,
        agencyType: r.agencyType ?? undefined,
        reason: `${REASON}${near}`,
      });
      if (!res.ok) {
        const line = `${"code" in res && res.code === "strong_match" ? "HOLD" : "FAIL"} ${label}: create_account: ${res.message}`;
        say(line);
        if (line.startsWith("HOLD")) {
          held.push(line);
          n.held++;
        } else n.failed++;
        tally(r, line.startsWith("HOLD") ? "held" : "failed");
        continue;
      }
      const { data: mm } = await db.from("mention").select("resolved_account_id").eq("id", row.mention_id).single().throwOnError();
      if (!mm?.resolved_account_id) {
        say(`FAIL ${label}: account not found after create`);
        n.failed++;
        tally(r, "failed");
        continue;
      }
      accountOf.set(r.key, mm.resolved_account_id);
      say(`CREATE ${label} → [${mm.resolved_account_id}]`);
      n.created++;
      tally(r, "created");
    }
  }

  // 3. Revenue, only with its words on the saved page.
  const rev = r.revenue;
  const accountId = accountOf.get(r.key);
  if (!rev || !accountId) continue;
  if (!rev.sourceUrl || !rev.quote) {
    say(`  REVENUE not written: no source page or quote in the research`);
    n.revenueMissed++;
    continue;
  }
  if (WRITE) {
    const { data: had } = await db.from("claim").select("id, value").eq("claim_type", "company_revenue").eq("subject_account_id", accountId).neq("status", "archived").limit(20).throwOnError();
    if ((had ?? []).some((c) => (c.value as { fiscal_year?: number } | null)?.fiscal_year === rev.fiscalYear)) {
      say(`  REVENUE ${rev.fiscalYear} already on the account`);
      continue;
    }
  }
  const quote = rev.quote;
  const rg = await pages.find(rev.sourceUrl, !!host(r.website) && host(rev.sourceUrl) === host(r.website), (text) => {
    const h = checkQuote({ pageText: text, quote });
    return h.found ? { start: h.start, end: h.end } : null;
  });
  if ("error" in rg) {
    say(`  REVENUE not written: ${host(rev.sourceUrl)} (${rg.error.slice(0, 90)}; "${rev.quote.slice(0, 60)}")`);
    n.revenueMissed++;
    continue;
  }
  const rp = rg.page;
  const qh = rg.found;
  if (!WRITE) {
    say(`  REVENUE would be written: ${rev.amount.toLocaleString("en-GB")} ${rev.currency} ${rev.fiscalYear} (${rev.basis})`);
    n.revenue++;
    continue;
  }
  const { prefix, suffix } = mentionContext(rp.text, qh.start, qh.end);
  const fact = await createFactFromProofWith(db as never, {
    claimType: "company_revenue",
    subjectAccountId: accountId,
    subjectPersonId: null,
    stage: null,
    value: { amount: rev.amount, currency: rev.currency, fiscal_year: rev.fiscalYear, scope: rev.scope, basis: rev.basis },
    proof: { itemId: rp.itemId!, quote: rp.text.slice(qh.start, qh.end), prefix, suffix }, // write mode: saved
    origin: "import",
  });
  if (fact.ok) {
    n.revenue++;
    say(`  REVENUE written: ${rev.amount.toLocaleString("en-GB")} ${rev.currency} ${rev.fiscalYear} (${rev.basis})`);
  } else {
    n.revenueMissed++;
    say(`  REVENUE not written: ${fact.message}`);
  }
}

const summary = `\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY (${rows.length} rows): linked ${n.linked} · ${WRITE ? "created" : "would create"} ${n.created} · held for the owner ${n.held} · skipped ${n.skipped} · failed ${n.failed} · parents set ${n.parentSet} · revenue facts ${WRITE ? "written" : "would be written"} ${n.revenue}, not ${n.revenueMissed}`;
say(summary);
say(`\nBY COUNTRY AND LEVEL:\n${[...per.entries()].sort().map(([k, v]) => `  ${k}: ${v}`).join("\n")}`);
if (held.length) say(`\nHELD FOR THE OWNER (never linked or created automatically):\n${held.join("\n")}`);
mkdirSync("docs/research/private-security/load", { recursive: true });
const logFile = LOG_FILE ?? `docs/research/private-security/load/load-${new Date().toISOString().slice(0, 10)}-${WRITE ? "write" : "dry"}${ONLY_COUNTRY ? `-${ONLY_COUNTRY}` : ""}.txt`;
writeFileSync(logFile, out.join("\n") + "\n");
console.log(`\nLog: ${logFile}`);
process.exit(0);
