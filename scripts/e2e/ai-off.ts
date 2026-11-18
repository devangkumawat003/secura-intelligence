// P12 — AI-off end to end (FR-AIC-2, PRD § 8 AIC acceptance, § 18 "the AI-off end-to-end test passes").
// With every AI switch off, one agency goes from a saved case-study page to a Ready Champion Brief through the
// same RPCs the screens call (as the DB-test member and approver), then a real browser opens the screens that
// show it: the Inbox says AI is off, the Leads page lists the qualified lead, the brief page says Ready.
// The AI switch is restored and everything the run created is removed at the end, pass or fail.
//
//   npm run test:e2e        (needs the dev server: SMOKE_BASE, default http://localhost:3001)
import { chromium } from "playwright";
import { addEvidence, addItem, cleanupRun, expectData, loose, newAccount, newClaim, newPerson, readClaim, serviceClient, signInAs, token, userIdOf } from "../../tests/db/helpers";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:3001";
const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://x.invalid").hostname.split(".")[0];

type Step = { name: string; ok: boolean; detail?: string };
const steps: Step[] = [];
/** An RPC that returns nothing: only its error matters. */
const must = (res: { error: { message: string } | null }, label: string) => {
  if (res.error) throw new Error(`${label}: ${res.error.message}`);
};
const check = (name: string, ok: boolean, detail?: string) => {
  steps.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
};

async function main() {
  const svc = serviceClient();
  const member = await signInAs("member");
  const approver = await signInAs("approver");
  const approverId = await userIdOf("approver");
  const mine = { leads: [] as string[], briefs: [] as string[], champions: [] as string[] };

  const before = (await svc.from("ai_switch").select("enabled").eq("scope", "all").eq("key", "").maybeSingle()).data?.enabled ?? true;
  try {
    // 1. All AI off (FR-AIC-5), as a person would in Settings › AI features.
    must(await approver.rpc("set_ai_switch", { p_scope: "all", p_key: "", p_enabled: false, p_reason: "AI-off end-to-end test" }), "switch off");
    check("all AI switched off", (await approver.rpc("ai_enabled", { p_step: "reader" })).data === false);

    // 2. Journey 6.6 with AI off: a saved page, names marked by hand, records created from them, facts with quotes.
    const name = `E2E Regional Guard ${token()}`;
    const agency = await newAccount(member, { name, country: "PT" });
    must(await member.rpc("set_dfr_profile", { p_account_id: agency, p_agency_type: "police_local" }), "profile");
    {
      const rule = await member.from("rule_version").select("id").eq("rule", "scoring").is("valid_to", null).limit(1).single();
      must(rule, "scoring rule");
      must(await member.rpc("save_account_score", { p_account_id: agency, p_fit: 80, p_intent: 80, p_breakdown: { items: [] }, p_rule_version_id: rule.data?.id ?? "" }), "score");
    }
    const casePage = await addItem(member, `e2e/case-study/${token()}`, "primary", undefined, new Date().toISOString().slice(0, 10)); // S-local-64: dated proof
    const dock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: agency, p_value: { vendor: "DJI", model: "Dock 2", count: 3 } });
    await addEvidence(member, dock, casePage.item_id, "supports", "The Guard operates three DJI Dock 2 docks.");
    check("dock fact Proven from a Primary page", (await readClaim(member, dock)).confidence === "verified");

    const person = await newPerson(member, `Commander Maria Costa ${token()}`);
    const job = expectData(await member.rpc("add_employment", { p_person_id: person, p_account_id: agency, p_title: "Commander, Drone Unit" }), "employment");
    must(await member.rpc("verify_employment", { p_employment_id: job, p_reason: "checked on the agency website" }), "verify");
    must(await member.rpc("add_person_email", { p_person_id: person, p_email: `${token()}@guard.invalid`, p_status: "valid" }), "email");
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: person, p_value: { roleTitle: "Commander, Drone Unit", proofType: "named_in_case_study" } });
    await addEvidence(member, role, casePage.item_id, "supports", "Commander Maria Costa leads the drone unit.");
    const champion = expectData(await member.rpc("create_champion", { p_person_id: person, p_agency_account_id: agency, p_evidence_claim_id: role }), "champion");
    mine.champions.push(champion);
    check("champion created from a Proven role", !!champion);

    // 3. Lead (9.12) and Champion Brief to Ready (9.10, FR-CHAMP-6).
    const lead = expectData(await approver.rpc("qualify_lead", { p_account_id: agency, p_champion_id: champion, p_dock_claim_id: dock }), "qualify");
    mine.leads.push(lead);
    const answers = { q1_account_why: "Three DJI docks", q2_trigger: "Expansion planned", q3_champion: "Cmdr. Costa leads it", q4_angle: "Fleet operations", q5_path_in: "Partner intro" };
    const brief = expectData(await member.rpc("create_brief", { p_lead_id: lead, p_answers: answers, p_owner_user_id: approverId, p_next_action: "Call", p_due_date: "2026-12-01" }), "brief");
    mine.briefs.push(brief);
    must(await approver.rpc("set_brief_ready", { p_brief_id: brief, p_cited_claim_ids: [dock, role] }), "ready");
    const status = (await member.from("brief").select("status").eq("id", brief).single()).data?.status;
    check("brief Ready with AI off", status === "ready");

    // 4. The screens, in a real browser, as the approver.
    const session = (await approver.auth.getSession()).data.session;
    if (!session) throw new Error("no approver session");
    const value = "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
    const chunks = value.match(/.{1,3180}/g) ?? [];
    const cookieName = `sb-${ref}-auth-token`;
    const browser = await chromium.launch();
    try {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addCookies(chunks.length === 1 ? [{ name: cookieName, value: chunks[0] ?? "", url: BASE }] : chunks.map((c, i) => ({ name: `${cookieName}.${i}`, value: c, url: BASE })));
      const page = await ctx.newPage();
      const errors: string[] = [];
      let current = "";
      page.on("pageerror", (e) => { errors.push(`${current}: ${e.message.split("\n")[0]}`); if (process.env.E2E_VERBOSE) console.log(e.message.slice(0, 3000)); });
      /** Opens a page and waits (streamed sections included) until `expected` shows, up to 45 s. */
      const shows = async (path: string, expected: string | RegExp) => {
        current = path;
        await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60_000 });
        try {
          await page.getByText(expected).first().waitFor({ state: "attached", timeout: 45_000 });
          return true;
        } catch {
          return false;
        }
      };
      check("Inbox says the AI is off", await shows("/inbox", /All AI is switched off/));
      check("Leads page lists the qualified lead", await shows("/leads", name));
      check("Champion Brief page shows Ready", await shows(`/briefs/${brief}`, /Ready/));
      check("Account page shows the lead", await shows(`/accounts/${agency}`, /Qualified/));
      check("no browser errors", errors.length === 0, errors.slice(0, 3).join(" | "));
    } finally {
      await browser.close();
    }
  } finally {
    // Restore the switch and remove what the run created (service role, like the DB tests).
    await svc.rpc("set_ai_switch", { p_scope: "all", p_key: "", p_enabled: before, p_reason: "AI-off end-to-end test: restore" });
    const s = loose(svc);
    const ids = [...mine.leads, ...mine.briefs, ...mine.champions];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    if (mine.leads.length) await s.from("lead").update({ brief_id: null }).in("id", mine.leads);
    if (mine.briefs.length) await s.from("brief").delete().in("id", mine.briefs);
    if (mine.leads.length) await s.from("lead").delete().in("id", mine.leads);
    if (mine.champions.length) await s.from("champion").delete().in("id", mine.champions);
    await cleanupRun();
  }
  const failed = steps.filter((s) => !s.ok);
  console.log(failed.length ? `\nAI-off end to end: ${failed.length} of ${steps.length} checks failed` : `\nAI-off end to end: all ${steps.length} checks passed`);
  if (failed.length) process.exit(1);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
