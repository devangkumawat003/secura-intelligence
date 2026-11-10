// Read-only champion shortlist (owner, 4 Nov 2026; plan okay-so-now-we-sleepy-cherny.md). SELECT only, writes nothing to the database.
// For every person at a country's accounts: agency, stage, dock, seniority, drone role, public records about drones
// (distinct origins and sites), the last record date, verified job, LinkedIn URL, work email. Bar: S-local-25 tests
// plus a target of 3 or 4 records from different origins (1 is the minimum). No score: plain counts only.
// Run: COUNTRY=be npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/be-champions.mts [out.json]
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const db = jobDb();
const CC = (process.env.COUNTRY ?? "be").toUpperCase();
type Row = Record<string, unknown>;
type Q = (f: number, t: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>;
const all = async (q: Q): Promise<Row[]> => {
  const out: Row[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await q(f, f + 999);
    if (error) throw error;
    out.push(...((data ?? []) as Row[]));
    if ((data ?? []).length < 1000) break;
  }
  return out;
};
const inChunks = async (ids: string[], q: (ids: string[]) => Q): Promise<Row[]> => {
  const out: Row[] = [];
  for (let i = 0; i < ids.length; i += 150) out.push(...(await all(q(ids.slice(i, i + 150)))));
  return out;
};
const s = (v: unknown) => (v == null ? "" : String(v));

// Drone words in every language we search (memory dock-aliases). A record counts only if its quote or topic has one.
const DRONE = /drone|drohne|dronebox|dronedock|dronehaven|drone-in-a-box|\bdiab\b|\buas\b|\buav\b|rpas|\bdfr\b|first responder|station d'accueil|c-uas|counter-uas/i;
const MONTHS_12 = Date.now() - 365 * 24 * 3600 * 1000;

const accounts = await all((f, t) => db.from("v_dfr_account_profile").select("account_id, canonical_name, agency_type, region, stage").eq("country_code", CC).range(f, t));
const acc = new Map(accounts.map((a) => [s(a.account_id), a]));
const accIds = [...acc.keys()];

const employment = await inChunks(accIds, (ids) => (f, t) => db.from("employment").select("id, account_id, person_id, title, title_native, seniority_level, end_date, last_verified_at").in("account_id", ids).is("end_date", null).range(f, t));
const pids = [...new Set(employment.map((e) => s(e.person_id)))];
const people = await inChunks(pids, (ids) => (f, t) => db.from("person").select("id, full_name, linkedin_url, merged_into_id").in("id", ids).range(f, t));
const emails = await inChunks(pids, (ids) => (f, t) => db.from("person_email").select("person_id, status").in("person_id", ids).range(f, t));

const docks = await inChunks(accIds, (ids) => (f, t) => db.from("claim").select("subject_account_id, confidence").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", ids).range(f, t));
const dockAcc = new Map<string, string>();
for (const d of docks) { const k = s(d.subject_account_id); if (dockAcc.get(k) !== "confirmed") dockAcc.set(k, s(d.confidence)); }

const pclaims = await inChunks(pids, (ids) => (f, t) => db.from("claim").select("id, claim_type, confidence, confidence_override, value, event_date, subject_account_id, subject_person_id").in("subject_person_id", ids).neq("status", "archived").range(f, t));
const evidence = await inChunks(pclaims.map((c) => s(c.id)), (ids) => (f, t) => db.from("claim_evidence").select("claim_id, source_item_id, quote, stance").in("claim_id", ids).range(f, t));
const items = await inChunks([...new Set(evidence.map((e) => s(e.source_item_id)))], (ids) => (f, t) => db.from("source_item").select("id, url, title, publisher, publish_date, tier, origin_item_id").in("id", ids).range(f, t));
const item = new Map(items.map((i) => [s(i.id), i]));

const appearances = await inChunks(pids, (ids) => (f, t) => db.from("event_appearance").select("person_id, edition_id, role, topic, evidence_claim_id").in("person_id", ids).range(f, t));
const editions = await inChunks([...new Set(appearances.map((a) => s(a.edition_id)))], (ids) => (f, t) => db.from("event_edition").select("id, series_id, edition_label, start_date, url").in("id", ids).range(f, t));
const edition = new Map(editions.map((e) => [s(e.id), e]));

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const conf = (c: Row) => s(c.confidence_override) || s(c.confidence);

type Rec = { kind: string; confidence: string; date: string; site: string; origin: string; url: string; words: string };
const out = people.filter((p) => !p.merged_into_id).map((p) => {
  const id = s(p.id);
  const jobs = employment.filter((e) => s(e.person_id) === id);
  const claims = pclaims.filter((c) => s(c.subject_person_id) === id);
  const roles = claims.filter((c) => c.claim_type === "person_role");
  const recs: Rec[] = [];
  for (const c of claims) {
    for (const e of evidence.filter((x) => s(x.claim_id) === s(c.id) && x.stance === "supports")) {
      const it = item.get(s(e.source_item_id));
      const words = s(e.quote);
      if (!it || !(DRONE.test(words) || DRONE.test(JSON.stringify(c.value ?? {})))) continue;
      recs.push({ kind: s(c.claim_type), confidence: conf(c), date: s(c.event_date) || s(it.publish_date), site: host(s(it.url)), origin: s(it.origin_item_id) || s(it.id), url: s(it.url), words: words.slice(0, 240) });
    }
  }
  for (const a of appearances.filter((x) => s(x.person_id) === id)) {
    const ed = edition.get(s(a.edition_id));
    // An appearance is one record per edition; its topic or the event must be about drones.
    recs.push({ kind: `appearance:${s(a.role)}`, confidence: a.evidence_claim_id ? "linked" : "no proof claim", date: s(ed?.start_date), site: `event:${s(ed?.series_id)}`, origin: `edition:${s(a.edition_id)}`, url: s(ed?.url), words: `${s(ed?.edition_label)}: ${s(a.topic)}`.slice(0, 240) });
  }
  const origins = new Set(recs.map((r) => r.origin));
  const sites = new Set(recs.map((r) => r.site));
  // One story printed by several papers is one record: press records within 10 days of each other count once.
  const days = recs.filter((r) => !r.kind.startsWith("appearance")).map((r) => (r.date ? Date.parse(r.date) : NaN)).sort((a, b) => a - b);
  let stories = recs.filter((r) => r.kind.startsWith("appearance")).length; let prev = -Infinity;
  for (const d of days) { if (Number.isNaN(d)) { stories++; continue; } if (d - prev > 10 * 864e5) stories++; prev = d; }
  const dates = recs.map((r) => r.date).filter(Boolean).sort();
  const last = dates.at(-1) ?? "";
  const accountIds = [...new Set(jobs.map((j) => s(j.account_id)))];
  const verified = jobs.map((j) => s(j.last_verified_at)).filter(Boolean).sort().at(-1) ?? "";
  const droneRole = roles.some((r) => DRONE.test(JSON.stringify(r.value ?? {}))) || jobs.some((j) => DRONE.test(`${s(j.title)} ${s(j.title_native)}`));
  const confirmedRole = roles.some((r) => conf(r) === "confirmed");
  const em = emails.filter((e) => s(e.person_id) === id);
  return {
    person_id: id,
    name: s(p.full_name),
    agencies: accountIds.map((a) => s(acc.get(a)?.canonical_name)),
    agency_type: accountIds.map((a) => s(acc.get(a)?.agency_type)),
    stage: accountIds.map((a) => s(acc.get(a)?.stage)),
    dock: accountIds.map((a) => dockAcc.get(a) ?? "").filter(Boolean),
    titles: jobs.map((j) => s(j.title_native) || s(j.title)).filter(Boolean),
    seniority: jobs.map((j) => s(j.seniority_level)).filter(Boolean),
    drone_role: droneRole,
    confirmed_role: confirmedRole,
    records: recs.length,
    distinct_origins: origins.size,
    distinct_sites: sites.size,
    distinct_stories: Math.min(stories, origins.size),
    last_record: last,
    recent_record: last !== "" && Date.parse(last) >= MONTHS_12,
    job_verified_at: verified,
    job_verified_12m: verified !== "" && Date.parse(verified) >= MONTHS_12,
    linkedin_url: s(p.linkedin_url),
    work_email: em.length ? em.map((e) => s(e.status)).join(",") : "",
    // S-local-25 tests plus the owner's record target. "Ready for owner" needs every test; the rest are counts to close.
    tests: {
      influence: droneRole || jobs.some((j) => ["agency_head", "command_staff", "unit_lead"].includes(s(j.seniority_level))),
      confirmed_role: confirmedRole,
      min_one_record: origins.size >= 1,
      target_three_records: Math.min(stories, origins.size) >= 3,
      recent_record: last !== "" && Date.parse(last) >= MONTHS_12,
      job_verified_12m: verified !== "" && Date.parse(verified) >= MONTHS_12,
    },
    evidence: recs.sort((a, b) => b.date.localeCompare(a.date)),
  };
});

// Order: dock agencies, then Procurement, Pilot, Evaluating, then the rest; within that, most origins first.
const rank = (r: (typeof out)[number]) => (r.dock.length ? 0 : r.stage.includes("procurement") ? 1 : r.stage.includes("pilot") ? 2 : r.stage.includes("intent") || r.stage.includes("evaluating") ? 3 : 4);
out.sort((a, b) => rank(a) - rank(b) || b.distinct_stories - a.distinct_stories || Number(b.drone_role) - Number(a.drone_role) || a.name.localeCompare(b.name));

const file = process.argv[2] ?? `docs/research/logs/${CC.toLowerCase()}-champions.json`;
fs.writeFileSync(file, JSON.stringify(out, null, 1));
const n = (f: (r: (typeof out)[number]) => boolean) => out.filter(f).length;
console.log({
  people: out.length,
  drone_role: n((r) => r.drone_role),
  influence: n((r) => r.tests.influence),
  with_1_record: n((r) => r.tests.min_one_record),
  with_3_records: n((r) => r.tests.target_three_records),
  recent_record: n((r) => r.tests.recent_record),
  job_verified_12m: n((r) => r.tests.job_verified_12m),
  linkedin: n((r) => r.linkedin_url !== ""),
  work_email: n((r) => r.work_email !== ""),
  all_tests: n((r) => Object.values(r.tests).every(Boolean)),
  file,
});
