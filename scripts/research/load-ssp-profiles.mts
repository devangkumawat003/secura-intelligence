/**
 * SSP account profiles (S-local-109, owner, 20 Nov 2026: "revenue, clients they serve, services they provide, is drone a
 * service, is docked drone a service, is autonomous drone a service … make sure all this data per SSP account page is
 * available now"). Input: docs/research/private-security/profiles/profile-<cc>.json (research agents: exact words +
 * URL per value).
 *
 * Delegated-approver intake, run on the owner's instruction. For each company: its SSP account is found by exact name
 * (or alias) in the country, never created here (load-ssp-accounts.mts makes the accounts). For each value the page is
 * saved (the firm's own site is Primary), the quoted words must be on the saved page (quote check), and the fact is
 * written as origin import:
 *   services[] and the drone / docked / autonomous answers → service_offered { service }
 *   clients[] / droneClients[] → client_served { client_name, sector, drone_service }
 * A docked-drone offer is a Service, never a dock_deployment fact: "we offer drone-in-a-box" is not a deployed dock, and
 * rule 9.12 must not fire on it (the page reader proposes dock facts from the same pages). A second run adds nothing new.
 * No AI call. Dry run by default.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/load-ssp-profiles.mts --country GB [--write]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const WRITE = process.argv.includes("--write");
const ci = process.argv.indexOf("--country");
const COUNTRY = ci > 0 ? (process.argv[ci + 1] ?? "").toUpperCase() : "";
if (!/^[A-Z]{2}$/.test(COUNTRY)) throw new Error("Pass --country XX");
const FILE = `docs/research/private-security/profiles/profile-${COUNTRY.toLowerCase()}.json`;
if (!existsSync(FILE)) throw new Error(`No profile file ${FILE}`);

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;

const { checkQuote } = await import("@/modules/extraction");
const { mentionContext } = await import("@/modules/evidence/rules/capture");
const { pageReader } = await import("./lib-ssp-pages.mjs");
const { createFactFromProofWith } = await import("@/modules/claims/public-write");
const { SERVICES, CLIENT_SECTORS } = await import("@/modules/claims");

const proofed = z.object({ quote: z.string().nullable().optional(), url: z.string().nullable().optional() });
const answer = proofed.extend({ offered: z.string() });
const client = proofed.extend({ name: z.string(), sector: z.string().nullable().optional(), date: z.string().nullable().optional() });
const company = z.object({
  name: z.string(),
  website: z.string().nullable().optional(),
  services: z.array(proofed.extend({ service: z.string() })).default([]),
  drone: answer.nullable().optional(),
  dockedDrone: answer.nullable().optional(),
  autonomousDrone: answer.nullable().optional(),
  clients: z.array(client).default([]),
  droneClients: z.array(client).default([]),
});
const file = z.object({ companies: z.array(company) }).parse(JSON.parse(readFileSync(FILE, "utf8")));

const out: string[] = [];
const say = (s: string) => {
  out.push(s);
  console.log(s);
};
const host = (u: string | null | undefined) => {
  try {
    return u ? new URL(u).hostname.replace(/^www\./, "") : null;
  } catch {
    return null;
  }
};
const pages = pageReader({ write: WRITE, db });

const n = { companies: 0, noAccount: 0, written: 0, already: 0, wouldWrite: 0, notOnPage: 0, pageFailed: 0, invalid: 0 };
const missedAccounts: string[] = [];

for (const c of file.companies) {
  n.companies++;
  // A statement timeout under radar load is retried twice before the run stops.
  let al: Array<{ account: unknown }> | null = null;
  for (let attempt = 1; ; attempt++) {
    // The profile's name, else the part before "trading as" ("Argenbright Security Europe Limited, trading as ASEL").
    // At most three spellings, so one request (named a chunk for the in-list rule).
    const chunk = [...new Set([c.name, (c.name.split(/,?\s+trading as\s+/i)[0] ?? c.name).trim(), c.name.replace(/\s*\([^)]*\)/g, "").trim()])];
    const res = await db.from("account_alias").select("account:account_id(id, country_code, segment, merged_into_id)").in("alias", chunk).limit(20);
    if (!res.error) {
      al = res.data;
      break;
    }
    if (attempt >= 3 || !/timeout/i.test(res.error.message)) throw new Error(`alias lookup: ${res.error.message}`);
    await new Promise((r) => setTimeout(r, 5000 * attempt));
  }
  const ids = [
    ...new Set(
      (al ?? [])
        .map((x) => x.account as unknown as { id: string; country_code: string | null; segment: string | null; merged_into_id: string | null } | null)
        .filter((a): a is NonNullable<typeof a> => !!a && !a.merged_into_id && a.country_code === COUNTRY && a.segment === "ssp")
        .map((a) => a.id),
    ),
  ];
  if (ids.length !== 1) {
    say(`NO ACCOUNT "${c.name}": ${ids.length === 0 ? "no SSP account with this name in the country" : `${ids.length} SSP accounts carry this name`}`);
    n.noAccount++;
    missedAccounts.push(c.name);
    continue;
  }
  const accountId = ids[0]!; // length checked
  const { data: had, error: hadErr } = await db.from("claim").select("claim_type, value").eq("subject_account_id", accountId).in("claim_type", ["service_offered", "client_served"]).neq("status", "archived").limit(500);
  if (hadErr) throw new Error(`claims: ${hadErr.message}`);
  const haveService = new Set((had ?? []).filter((h) => h.claim_type === "service_offered").map((h) => String((h.value as { service?: string } | null)?.service ?? "")));
  const haveClient = new Set((had ?? []).filter((h) => h.claim_type === "client_served").map((h) => String((h.value as { client_name?: string } | null)?.client_name ?? "").toLowerCase()));
  say(`\n${c.name} [${accountId}]`);

  type Want = { kind: "service_offered" | "client_served"; value: Record<string, unknown>; quote: string; url: string; label: string };
  const wants: Want[] = [];
  const addService = (service: string, quote: string | null | undefined, url: string | null | undefined, label: string) => {
    if (!(SERVICES as readonly string[]).includes(service)) {
      say(`  INVALID service "${service}"`);
      n.invalid++;
      return;
    }
    if (!quote || !url || wants.some((w) => w.kind === "service_offered" && w.value.service === service)) return;
    wants.push({ kind: "service_offered", value: { service }, quote, url, label });
  };
  for (const s of c.services) addService(s.service, s.quote, s.url, `Service ${s.service}`);
  for (const [k, service] of [["drone", "drones"], ["dockedDrone", "docked_drones"], ["autonomousDrone", "autonomous_drones"]] as const) {
    const a = c[k];
    if (a && a.offered === "yes") addService(service, a.quote, a.url, `Service ${service}`);
  }
  const sector = (v: string | null | undefined) => ((CLIENT_SECTORS as readonly string[]).includes(v ?? "") ? v : "other");
  for (const [list, drone] of [[c.droneClients, true], [c.clients, false]] as const)
    for (const cl of list) {
      if (!cl.quote || !cl.url || wants.some((w) => w.kind === "client_served" && String(w.value.client_name).toLowerCase() === cl.name.toLowerCase())) continue;
      wants.push({ kind: "client_served", value: { client_name: cl.name, sector: sector(cl.sector), drone_service: drone }, quote: cl.quote, url: cl.url, label: `Customer ${cl.name}${drone ? " (drones)" : ""}` });
    }

  for (const w of wants) {
    if (w.kind === "service_offered" ? haveService.has(String(w.value.service)) : haveClient.has(String(w.value.client_name).toLowerCase())) {
      n.already++;
      continue;
    }
    const got = await pages.find(w.url, !!host(c.website) && host(w.url) === host(c.website), (text) => {
      const h = checkQuote({ pageText: text, quote: w.quote });
      return h.found ? { start: h.start, end: h.end } : null;
    });
    if ("error" in got) {
      const words = got.error.includes("not on the page");
      say(`  ${words ? "NOT ON PAGE" : "PAGE FAILED"} ${w.label}: "${w.quote.slice(0, 80)}" (${host(w.url)}: ${got.error.slice(0, 60)})`);
      if (words) n.notOnPage++;
      else n.pageFailed++;
      continue;
    }
    const pg = got.page;
    const hit = got.found;
    if (!WRITE) {
      say(`  WOULD WRITE ${w.label}`);
      n.wouldWrite++;
      continue;
    }
    const { prefix, suffix } = mentionContext(pg.text, hit.start, hit.end);
    const fact = await createFactFromProofWith(db as never, {
      claimType: w.kind,
      subjectAccountId: accountId,
      subjectPersonId: null,
      stage: null,
      value: w.value,
      proof: { itemId: pg.itemId!, quote: pg.text.slice(hit.start, hit.end), prefix, suffix }, // write mode: saved
      origin: "import",
    });
    if (fact.ok) {
      n.written++;
      say(`  WRITTEN ${w.label}`);
    } else {
      n.invalid++;
      say(`  NOT WRITTEN ${w.label}: ${fact.message}`);
    }
  }
}

say(`\n${WRITE ? "WRITE" : "DRY RUN"} SUMMARY ${COUNTRY}: ${n.companies} companies · no account ${n.noAccount} · facts ${WRITE ? "written" : "would be written"} ${WRITE ? n.written : n.wouldWrite} · already there ${n.already} · words not on the page ${n.notOnPage} · page failed ${n.pageFailed} · invalid ${n.invalid}`);
if (missedAccounts.length) say(`No SSP account for: ${missedAccounts.join("; ")}`);
mkdirSync("docs/research/private-security/load", { recursive: true });
const logFile = `docs/research/private-security/load/profiles-${COUNTRY.toLowerCase()}-${new Date().toISOString().slice(0, 10)}-${WRITE ? "write" : "dry"}.txt`;
writeFileSync(logFile, out.join("\n") + "\n");
console.log(`Log: ${logFile}`);
process.exit(0);
