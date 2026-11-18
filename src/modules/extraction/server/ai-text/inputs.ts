import "server-only";
import { z } from "zod";
import { segmentOfAgencyType } from "@/modules/markets";
import { accountGaps, inputHash, inputLines, withRefs, type AiTextStep, type TextFact } from "../../rules/ai-text";
import type { Db } from "../db";
import { accountFacts, factsById, personFacts, type AcceptedFact } from "./facts";

/**
 * One builder per AI text step: what the model may cite (refs → stored ids),
 * the plain context it may read but never cite, and the input hash that
 * decides when the cached text is rebuilt. Read-only; works with the user's
 * client (Write now) or the service role (the job).
 */
export type TextInput = {
  step: AiTextStep;
  key: string;
  accountId: string | null;
  inputs: TextFact[];
  /** The user message: context, then the numbered inputs. */
  user: string;
  hash: string;
  /** Extra values stored with the text (e.g. the playbook the What to say cites). */
  extra: Record<string, unknown>;
};

const REGION = new Intl.DisplayNames(["en-GB"], { type: "region" });
const country = (cc: string | null | undefined) => {
  if (!cc) return "unknown country";
  try {
    return REGION.of(cc.toUpperCase()) ?? cc;
  } catch {
    return cc;
  }
};
const words = (s: string | null | undefined) => (s ? s.replace(/_/g, " ") : null);
const today = () => new Date().toISOString().slice(0, 10);

function factItems(facts: AcceptedFact[]): Array<Omit<TextFact, "ref">> {
  return facts.map((f) => ({ id: f.id, text: f.line, knownDate: f.knownDate, kind: "fact" as const }));
}

function message(context: string[], inputs: TextFact[]): string {
  return [`Today: ${today()}`, ...context, "", "Inputs (cite these refs only):", inputLines(inputs)].join("\n");
}

/* ---------------- account_brief ---------------- */

const profileRow = z.object({
  canonical_name: z.string().nullable(),
  country_code: z.string().nullable(),
  agency_type: z.string().nullable(),
  stage: z.string().nullable(),
  dock_stage: z.string().nullable(),
  tier: z.number().nullable(),
});

export async function accountBriefInput(db: Db, accountId: string): Promise<TextInput | null> {
  const [profile, facts, contacts] = await Promise.all([
    db.from("v_dfr_account_profile").select("canonical_name, country_code, agency_type, stage, dock_stage, tier").eq("account_id", accountId).maybeSingle(),
    accountFacts(db, accountId),
    db.from("champion").select("person_id, contact_status").eq("agency_account_id", accountId).not("contact_status", "is", null).limit(50),
  ]);
  if (profile.error) throw new Error(`account: ${profile.error.message}`);
  if (contacts.error) throw new Error(`contacts: ${contacts.error.message}`);
  const p = profileRow.nullable().parse(profile.data);
  if (!p) return null;

  const docks = facts.filter((f) => f.claimType === "dock_deployment");
  const { data: dockRows, error: dockErr } = docks.length
    ? await db.from("claim").select("value").in("id", docks.map((d) => d.id))
    : { data: [] as Array<{ value: unknown }>, error: null };
  if (dockErr) throw new Error(`docks: ${dockErr.message}`);
  const dockValues = (dockRows ?? []).map((r) => z.object({ vendor: z.string().nullish(), model: z.string().nullish() }).catch({}).parse(r.value ?? {}));
  const deciders = (contacts.data ?? []).filter((c) => c.contact_status === "champion" || c.contact_status === "decision_maker");
  const gaps = accountGaps({
    dockVendors: dockValues.map((v) => v.vendor ?? null),
    dockModels: dockValues.map((v) => v.model ?? null),
    hasStage: !!p.dock_stage,
    hasMoneyFact: facts.some((f) => f.claimType === "tender" || f.claimType === "grant"),
    hasDecider: deciders.length > 0,
    topContactWithoutEmail: null,
  });

  // Messaging matrix (S-local-39): a playbook confirmed for this country × segment.
  const segment = segmentOfAgencyType(p.agency_type);
  let playbook: { id: string; name: string } | null = null;
  if (p.country_code) {
    const cell = await db
      .from("messaging_cell")
      .select("playbook_id, confirmed_at, outreach_playbook:playbook_id(id, name)")
      .eq("country", p.country_code.toUpperCase())
      .eq("segment", segment)
      .not("confirmed_at", "is", null)
      .maybeSingle();
    const pb = z.object({ outreach_playbook: z.object({ id: z.uuid(), name: z.string() }).nullable() }).nullable().catch(null).parse(cell.data);
    playbook = pb?.outreach_playbook ?? null;
  }

  const inputs = withRefs([
    ...factItems(facts),
    ...gaps.map((g, i) => ({ id: `gap:${i}:${g}`, text: g, knownDate: null, kind: "gap" as const })),
    ...(playbook ? [{ id: playbook.id, text: `Playbook "${playbook.name}" (confirmed in the messaging matrix for ${country(p.country_code)}, ${segment}).`, knownDate: null, kind: "playbook" as const }] : []),
  ]);
  const context = [
    `Account: ${p.canonical_name ?? "Unnamed"} (${country(p.country_code)})`,
    `Agency type: ${words(p.agency_type) ?? "not set"}`,
    `Dock stage (computed from accepted facts about the dock / DFR programme): ${p.dock_stage ?? "none yet"}`,
    `Drone stage (computed from all accepted stage facts): ${p.stage ?? "none yet"}`,
    `Tier (computed): ${p.tier ?? "not scored"}`,
  ];
  return {
    step: "account_brief",
    key: accountId,
    accountId,
    inputs,
    user: message(context, inputs),
    hash: inputHash({ v: 1, facts: facts.map((f) => f.stamp), gaps, playbook: playbook?.id ?? null, stage: p.stage, dockStage: p.dock_stage, name: p.canonical_name }),
    extra: { playbook },
  };
}

/* ---------------- signal_summary ---------------- */

const signalRow = z.object({
  signal_key: z.string(),
  signal_type: z.string(),
  occurred_at: z.string().nullable(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  country_code: z.string().nullable(),
  reviewed: z.boolean().nullable(),
  claim_id: z.uuid().nullable(),
  title: z.string().nullable(),
  priority: z.boolean().nullable(),
});
export const SIGNAL_COLUMNS = "signal_key, signal_type, occurred_at, account_id, account_name, country_code, reviewed, claim_id, title, priority";
export type SignalRow = z.infer<typeof signalRow>;
export const parseSignalRows = (data: unknown) => z.array(signalRow).parse(data);

export async function signalInputFromRow(db: Db, s: SignalRow): Promise<TextInput | null> {
  // Pending review and unmatched rows are never a basis for words.
  if (!s.reviewed || !s.account_id) return null;
  const own = s.claim_id ? await factsById(db, [s.claim_id]) : [];
  const around = (await accountFacts(db, s.account_id, 10)).filter((f) => f.id !== s.claim_id);
  const facts = [...own, ...around].slice(0, 10);
  const inputs = withRefs(factItems(facts));
  const context = [
    `Signal: ${words(s.signal_type)}${s.priority ? " (Priority)" : ""}`,
    `What happened: ${s.title ?? "—"}`,
    `When: ${s.occurred_at?.slice(0, 10) ?? "not dated"}`,
    `Account: ${s.account_name ?? "—"} (${country(s.country_code)})`,
    own.length ? `The signal's own fact is ${inputs[0]?.ref ?? "F1"}.` : "The signal has no accepted fact of its own; use only the account's facts.",
  ];
  return {
    step: "signal_summary",
    key: s.signal_key,
    accountId: s.account_id,
    inputs,
    user: message(context, inputs),
    hash: inputHash({ v: 1, facts: facts.map((f) => f.stamp), title: s.title, type: s.signal_type }),
    extra: {},
  };
}

export async function signalInput(db: Db, signalKey: string): Promise<TextInput | null> {
  // A fact signal ("claim:<id>") is built from the claim itself: v_signal is a wide union and slow to filter by key.
  const claimId = /^claim:([0-9a-f-]{36})$/i.exec(signalKey)?.[1];
  if (claimId) {
    const [fact] = await factsById(db, [claimId]);
    if (!fact?.accountId) return null;
    const { data: acct } = await db.from("account").select("canonical_name, country_code").eq("id", fact.accountId).maybeSingle();
    return signalInputFromRow(db, {
      signal_key: signalKey,
      signal_type: `new ${fact.claimType.replace(/_/g, " ")} fact`,
      occurred_at: fact.knownDate,
      account_id: fact.accountId,
      account_name: acct?.canonical_name ?? null,
      country_code: acct?.country_code ?? null,
      reviewed: true,
      claim_id: claimId,
      title: fact.line.split(" Date")[0] ?? null,
      priority: null,
    });
  }
  const { data, error } = await db.from("v_signal").select(SIGNAL_COLUMNS).eq("signal_key", signalKey).limit(1);
  if (error) throw new Error(`signal: ${error.message}`);
  const row = parseSignalRows(data)[0];
  return row ? signalInputFromRow(db, row) : null;
}

/* ---------------- contact_summary ---------------- */

export async function contactInput(db: Db, personId: string): Promise<TextInput | null> {
  const [person, jobs, statuses, facts] = await Promise.all([
    db.from("person").select("full_name, country_code").eq("id", personId).maybeSingle(),
    db.from("employment").select("title, account_id, end_date").eq("person_id", personId).limit(20),
    db.from("champion").select("agency_account_id, contact_status").eq("person_id", personId).limit(20),
    personFacts(db, personId),
  ]);
  if (person.error) throw new Error(`person: ${person.error.message}`);
  if (!person.data) return null;
  const accountIds = [...new Set((jobs.data ?? []).map((j) => j.account_id))];
  const { data: accts } = accountIds.length ? await db.from("account").select("id, canonical_name").in("id", accountIds) : { data: [] };
  const name = new Map((accts ?? []).map((a) => [a.id, a.canonical_name]));
  const jobLines = (jobs.data ?? []).map((j) => `${j.title ?? "role not given"} at ${name.get(j.account_id) ?? "an account"}${j.end_date ? " (former)" : ""}`);
  const statusLines = (statuses.data ?? []).filter((s) => s.contact_status).map((s) => `${words(s.contact_status)} at ${name.get(s.agency_account_id) ?? "an account"} (set by a person)`);
  const inputs = withRefs(factItems(facts));
  const context = [
    `Contact: ${person.data.full_name}`,
    `Roles on record: ${jobLines.join("; ") || "none"}`,
    `Contact status: ${statusLines.join("; ") || "not set"}`,
  ];
  return {
    step: "contact_summary",
    key: personId,
    accountId: null,
    inputs,
    user: message(context, inputs),
    hash: inputHash({ v: 1, facts: facts.map((f) => f.stamp), jobs: jobLines, statuses: statusLines }),
    extra: {},
  };
}

/* ---------------- country_summary ---------------- */

/** `includeProposed` is for building the eval gold set only (dev has no accepted country facts yet); the app never uses it. */
export async function countryInput(db: Db, cc: string, opts: { includeProposed?: boolean } = {}): Promise<TextInput | null> {
  const code = cc.toUpperCase();
  const { data, error } = await db
    .from("country_fact")
    .select("id, section, label, fact, means_for_us, quote, updated_at, decided_at")
    .eq("country", code)
    .in("status", opts.includeProposed ? ["accepted", "proposed"] : ["accepted"])
    .order("section")
    .limit(80);
  if (error) throw new Error(`country facts: ${error.message}`);
  const rows = data ?? [];
  const inputs = withRefs(
    rows.map((r) => ({
      id: r.id,
      text: `[${words(r.section)}] ${r.label}: ${r.fact}${r.means_for_us ? ` What it means for us: ${r.means_for_us}` : ""} Quote: "${r.quote.replace(/\s+/g, " ").slice(0, 200)}"`,
      knownDate: r.decided_at?.slice(0, 10) ?? r.updated_at.slice(0, 10),
      kind: "fact" as const,
    })),
  );
  return {
    step: "country_summary",
    key: code,
    accountId: null,
    inputs,
    user: message([`Country: ${country(code)}`, "Sections: basics, procurement, approvers, thresholds, money band, flight, Chinese drones, buying window."], inputs),
    hash: inputHash({ v: 1, facts: rows.map((r) => `${r.id}:${r.updated_at}`) }),
    extra: {},
  };
}

/* ---------------- event_why_go ---------------- */

export async function editionInput(db: Db, editionId: string): Promise<TextInput | null> {
  const { data: ed, error } = await db
    .from("event_edition")
    .select("id, edition_label, year, start_date, city, country_code, status, event_series:series_id(name)")
    .eq("id", editionId)
    .maybeSingle();
  if (error) throw new Error(`edition: ${error.message}`);
  if (!ed) return null;
  const series = z.object({ event_series: z.object({ name: z.string() }).nullable() }).catch({ event_series: null }).parse(ed);
  const [presence, appearance] = await Promise.all([
    db.from("event_presence").select("id, account_id, role, words, created_at").eq("edition_id", editionId).neq("review_status", "undone").limit(60),
    db.from("event_appearance").select("id, person_id, role, topic, evidence_claim_id, updated_at").eq("edition_id", editionId).neq("review_status", "undone").limit(60),
  ]);
  if (presence.error) throw new Error(`presence: ${presence.error.message}`);
  if (appearance.error) throw new Error(`appearance: ${appearance.error.message}`);
  const acctIds = [...new Set((presence.data ?? []).map((p) => p.account_id))];
  const personIds = [...new Set((appearance.data ?? []).map((a) => a.person_id))];
  const [accts, people] = await Promise.all([
    acctIds.length ? db.from("v_dfr_account_profile").select("account_id, canonical_name, country_code, agency_type, dock_stage").in("account_id", acctIds) : Promise.resolve({ data: [] }),
    personIds.length ? db.from("person").select("id, full_name").in("id", personIds) : Promise.resolve({ data: [] }),
  ]);
  const acct = new Map((accts.data ?? []).map((a) => [a.account_id ?? "", a]));
  const person = new Map((people.data ?? []).map((p) => [p.id, p.full_name]));
  const items: Array<Omit<TextFact, "ref">> = [
    ...(presence.data ?? []).map((p) => {
      const a = acct.get(p.account_id);
      const about = a ? `${a.canonical_name} (${country(a.country_code)}, ${words(a.agency_type) ?? "agency"}${a.dock_stage ? `, dock stage ${a.dock_stage}` : ""})` : "An account";
      return { id: p.id, text: `${about} was a ${p.role} at this edition. Words: "${p.words.replace(/\s+/g, " ").slice(0, 200)}"`, knownDate: ed.start_date, kind: "fact" as const };
    }),
    ...(appearance.data ?? []).map((a) => ({
      id: a.id,
      text: `${person.get(a.person_id) ?? "A person"} was a ${a.role}${a.topic ? ` on "${a.topic}"` : ""}.`,
      knownDate: ed.start_date,
      kind: "fact" as const,
    })),
  ];
  const inputs = withRefs(items);
  const context = [
    `Event: ${series.event_series?.name ?? "Event"} ${ed.edition_label ?? ed.year ?? ""}`.trim(),
    `Date: ${ed.start_date ?? "not known"} (${ed.status})`,
    `Place: ${[ed.city, country(ed.country_code)].filter(Boolean).join(", ")}`,
  ];
  return {
    step: "event_why_go",
    key: editionId,
    accountId: null,
    inputs,
    user: message(context, inputs),
    hash: inputHash({ v: 1, presence: (presence.data ?? []).map((p) => `${p.id}:${p.created_at}`), appearance: (appearance.data ?? []).map((a) => `${a.id}:${a.updated_at}`), date: ed.start_date }),
    extra: {},
  };
}

/* ---------------- personal_fields ---------------- */

export async function personalInput(db: Db, campaignContactId: string): Promise<TextInput | null> {
  const { data: cc, error } = await db
    .from("campaign_contact")
    .select("id, person_id, account_id, campaign_id, removed_at, campaign:campaign_id(name, playbook_id)")
    .eq("id", campaignContactId)
    .maybeSingle();
  if (error) throw new Error(`campaign contact: ${error.message}`);
  if (!cc || cc.removed_at) return null;
  const camp = z.object({ campaign: z.object({ name: z.string(), playbook_id: z.uuid().nullable() }).nullable() }).catch({ campaign: null }).parse(cc).campaign;
  return personalInputFor(db, { key: campaignContactId, personId: cc.person_id, accountId: cc.account_id, campaignName: camp?.name ?? null, playbookId: camp?.playbook_id ?? null });
}

/** The personal-fields input for one person at one account (also used to build the eval gold set without a campaign). */
export async function personalInputFor(
  db: Db,
  cc: { key: string; personId: string; accountId: string; campaignName: string | null; playbookId: string | null },
): Promise<TextInput> {
  const camp = { name: cc.campaignName, playbook_id: cc.playbookId };
  const [person, own, acct, account] = await Promise.all([
    db.from("person").select("full_name").eq("id", cc.personId).maybeSingle(),
    personFacts(db, cc.personId, 8),
    accountFacts(db, cc.accountId, 10),
    db.from("account").select("canonical_name, country_code").eq("id", cc.accountId).maybeSingle(),
  ]);
  let talking: string | null = null;
  if (camp.playbook_id) {
    const pb = await db.from("outreach_playbook_version").select("talking_points").eq("playbook_id", camp.playbook_id).order("version", { ascending: false }).limit(1).maybeSingle();
    talking = pb.data?.talking_points ?? null;
  }
  const facts = [...own, ...acct.filter((f) => !own.some((o) => o.id === f.id))].slice(0, 14);
  const inputs = withRefs(factItems(facts));
  const context = [
    `Contact: ${person.data?.full_name ?? "—"} at ${account.data?.canonical_name ?? "—"} (${country(account.data?.country_code)})`,
    `Campaign: ${camp.name ?? "—"}`,
    talking ? `Playbook talking points (context only, not citable): ${talking.slice(0, 600)}` : "No playbook talking points.",
  ];
  return {
    step: "personal_fields",
    key: cc.key,
    accountId: cc.accountId,
    inputs,
    user: message(context, inputs),
    hash: inputHash({ v: 1, facts: facts.map((f) => f.stamp), talking }),
    extra: {},
  };
}
