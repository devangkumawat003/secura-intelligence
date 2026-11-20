"use server";

import { selectAll } from "@/shared/paging";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { requireUser } from "@/shared/auth/session";
import { plainErrorText } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { FEED_SWITCHES, TRIAGE_STATUSES } from "../rules/vocab";
import { ocdsConfigSchema } from "../rules/ocds";
import { REGISTER_ADAPTERS, REGISTER_KINDS } from "@/modules/tenders";
import { jobDb } from "./db";
import { runFeed } from "./runner";
import { runDueFeeds } from "./scheduler";
import { discoverCountries, planResearch, researchAccount, researchDueAgencies, type AskResult } from "./research";
import { planCountries } from "../rules/geography";
import { isPlaybook } from "@/modules/extraction/server";
import { linkPendingNameAction } from "@/modules/evidence/server";
import type { CollectorActionResult } from "./types";
import { ensureAccountWatches, ensureRegisterFeeds, keywordOverride, templateQueriesFor } from "./watches";
import { TRACKED_ACCOUNT_KINDS } from "@/shared/tracked-kinds";

// Server Actions of the collectors module (P9b). Feed setup and switches need
// collector.manage (approver/admin): the RPCs check it; the "run now" actions
// check the role here because the run itself uses the job client.

const failed = (err: unknown, what: string): CollectorActionResult => {
  unstable_rethrow(err);
  console.error(`collectors: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};
const plain = (e: { code?: string | null; message?: string | null }, fallback: string) => (e.code === "42501" ? "You don't have permission to do this." : e.code === "P0002" ? "It was not found. Reload the page." : fallback);
const manager = async () => {
  const user = await requireUser();
  return user.tokenRole === "approver" || user.tokenRole === "admin";
};
function revalidate() {
  revalidatePath("/settings/data-sources");
  revalidatePath("/tenders");
  revalidatePath("/research");
  revalidatePath("/research/feeds/[id]", "page");
  revalidatePath("/todo");
  revalidatePath("/accounts/[id]", "page");
}

export async function setFeedSwitchAction(input: { job: string; enabled: boolean; reason?: string }): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const job = FEED_SWITCHES.find((j) => j === input.job);
    if (!job) return { ok: false, message: "Unknown switch." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_job_switch", { p_job: job, p_enabled: input.enabled, p_reason: input.reason?.trim() || undefined });
    if (error) return { ok: false, message: plain(error, "Could not change the switch.") };
    revalidate();
    return { ok: true, message: input.enabled ? "Switched on." : "Switched off. Running feeds finish; no new run starts." };
  } catch (err) {
    return failed(err, "change the switch");
  }
}

export async function setFeedEnabledAction(input: { feedId: string; enabled: boolean; reason?: string }): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.feedId);
    if (!id.success) return { ok: false, message: "Unknown feed." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_feed_enabled", { p_feed_id: id.data, p_enabled: input.enabled, p_reason: input.reason?.trim() || undefined });
    if (error) return { ok: false, message: error.code === "23514" ? "Review the terms of use first (Settings › Data sources › Review terms of use)." : plain(error, "Could not change the feed.") };
    revalidate();
    return { ok: true, message: input.enabled ? "This feed is on. It runs on its cadence, or now with Run now." : "This feed is off." };
  } catch (err) {
    return failed(err, "change the feed");
  }
}

const settingsSchema = z.object({ feedId: z.uuid(), cadenceDays: z.number().int().min(1).max(90), budgetRun: z.number().int().min(1).max(500), budgetMonth: z.number().int().min(1).max(20000) });
export async function setFeedSettingsAction(input: z.input<typeof settingsSchema>): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const parsed = settingsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Cadence 1–90 days, budgets 1–500 per run and 1–20,000 per month." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_feed_settings", { p_feed_id: parsed.data.feedId, p_cadence_days: parsed.data.cadenceDays, p_budget_run: parsed.data.budgetRun, p_budget_month: parsed.data.budgetMonth });
    if (error) return { ok: false, message: plain(error, "Could not save the settings.") };
    revalidate();
    return { ok: true, message: "Saved." };
  } catch (err) {
    return failed(err, "save the settings");
  }
}

/** A person's own list of queries for a watch (locked: the template never rewrites them). Empty list = back to the template. */
export async function setWatchQueriesAction(input: { feedId: string; queries: string[] }): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.feedId);
    if (!id.success) return { ok: false, message: "Unknown feed." };
    const list = input.queries.map((q) => q.trim()).filter(Boolean).slice(0, 12);
    const supabase = await createClient();
    if (list.length === 0) {
      // Back to the template: retire the manual rows, then write the template again (needs collector.manage).
      const { data: feed } = await supabase.from("feed").select("account_id").eq("id", id.data).maybeSingle();
      const { data: acc } = feed?.account_id ? await supabase.from("account").select("id, canonical_name, native_name, country_code, domain").eq("id", feed.account_id).maybeSingle() : { data: null };
      if (!acc) return { ok: false, message: "Only an agency watch can go back to the template." };
      const template: Json = (await templateQueriesFor(supabase, acc, await keywordOverride(supabase))).map((q) => ({ query: q.query, language: q.language, country: q.country }));
      const cleared = await supabase.rpc("set_feed_queries", { p_feed_id: id.data, p_queries: [] as Json, p_origin: "manual" });
      if (cleared.error) return { ok: false, message: plain(cleared.error, "Could not reset the queries.") };
      const { error } = await supabase.rpc("set_feed_queries", { p_feed_id: id.data, p_queries: template, p_origin: "template" });
      if (error) return { ok: false, message: plain(error, "Could not write the template queries.") };
      revalidate();
      return { ok: true, message: "Back to the suggested queries." };
    }
    const { data: feed } = await supabase.from("feed").select("language, country").eq("id", id.data).maybeSingle();
    const rows: Json = list.map((q) => ({ query: q, language: feed?.language ?? null, country: feed?.country ?? null }));
    const { error } = await supabase.rpc("set_feed_queries", { p_feed_id: id.data, p_queries: rows, p_origin: "manual" });
    if (error) return { ok: false, message: plain(error, "Could not save the queries.") };
    revalidate();
    return { ok: true, message: `Saved ${list.length} quer${list.length === 1 ? "y" : "ies"}. Automation will not change them.` };
  } catch (err) {
    return failed(err, "save the queries");
  }
}

export async function runFeedNowAction(input: { feedId: string }): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can run a feed." };
    const id = z.uuid().safeParse(input.feedId);
    if (!id.success) return { ok: false, message: "Unknown feed." };
    const r = await runFeed(id.data, "ui");
    revalidate();
    return r.status === "failed" ? { ok: false, message: plainErrorText(r.message, "The feed did not run. Try again.") } : { ok: true, message: `${r.message}${r.alert ? ` Alert: ${r.alert}` : ""}` };
  } catch (err) {
    return failed(err, "run the feed");
  }
}

export async function runDueFeedsAction(): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can run the feeds." };
    const r = await runDueFeeds({ trigger: "ui", limit: 10 });
    revalidate();
    const due = `${r.due} feed${r.due === 1 ? "" : "s"} due`;
    if (r.due === 0) return { ok: true, message: `${due}; nothing to do.` };
    const good = r.results.filter((x) => x.outcome === "started" && x.status !== "failed");
    const notDone = r.results.filter((x) => !good.includes(x));
    const why = (x: (typeof r.results)[number] | undefined) =>
      x?.outcome === "disabled" ? "Switched off (the feed, its lane, or all feeds)." : plainErrorText(x?.message, "Try again.");
    // Nothing ran, or every run failed: a failure, never "ran 0".
    if (good.length === 0) return { ok: false, message: `${due}; none ran. ${why(notDone[0])}` };
    return {
      ok: true,
      message: `${due}; ${good.length} of ${r.results.length} ran.${notDone.length ? ` ${notDone.length} not done: ${why(notDone[0])}` : ""} ${good.map((x) => x.message).join(" ")}`.trim(),
    };
  } catch (err) {
    return failed(err, "run the due feeds");
  }
}

/** Creates a disabled watch for every agency (template queries) and the TED register feeds. */
export async function createWatchesAction(): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can create feeds." };
    const w = await ensureAccountWatches();
    const supabase = await createClient();
    const countries = await selectAll((from, to) => supabase.from("account").select("country_code").is("merged_into_id", null).in("kind", TRACKED_ACCOUNT_KINDS).not("country_code", "is", null).order("id").range(from, to), { what: "accounts" });
    const wanted = [...new Set(countries.map((c) => c.country_code).filter((c): c is string => !!c))];
    const registers = await ensureRegisterFeeds(wanted);
    revalidate();
    return { ok: true, message: `${w.agencies} agencies: ${w.created} new watch${w.created === 1 ? "" : "es"} (off until you switch them on), ${w.refreshed} with fresh suggested queries; ${registers} new TED register feed${registers === 1 ? "" : "s"}.` };
  } catch (err) {
    return failed(err, "create the watches");
  }
}

export async function createWatchForAccountAction(input: { accountId: string }): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can create a watch." };
    const id = z.uuid().safeParse(input.accountId);
    if (!id.success) return { ok: false, message: "Unknown agency." };
    const db = jobDb();
    const { data: acc } = await db.from("account").select("id, canonical_name, native_name, country_code, domain").eq("id", id.data).maybeSingle();
    if (!acc) return { ok: false, message: "Unknown agency." };
    const { data: feedId, error } = await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: `Watch: ${acc.canonical_name}`, p_account_id: acc.id, p_language: undefined, p_country: acc.country_code ?? undefined, p_enabled: false });
    if (error || !feedId) return { ok: false, message: "Could not create the watch." };
    const template: Json = (await templateQueriesFor(db, acc, await keywordOverride(db))).map((q) => ({ query: q.query, language: q.language, country: q.country }));
    await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: template, p_origin: "template" });
    revalidate();
    return { ok: true, message: "Watch created with suggested queries. Switch it on when review keeps up." };
  } catch (err) {
    return failed(err, "create the watch");
  }
}

/** A person's reversible decision on a collected page (added / watching / dismissed), or undo. */
export async function triagePageAction(input: { itemId: string; status: string; reason?: string }): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.itemId);
    if (!id.success) return { ok: false, message: "Unknown page." };
    const supabase = await createClient();
    if (input.status === "to_read") {
      const { error } = await supabase.rpc("undo_page_triage", { p_source_item_id: id.data, p_reason: input.reason?.trim() || undefined });
      if (error) return { ok: false, message: plain(error, "Could not undo.") };
      revalidate();
      return { ok: true, message: "Back in To do." };
    }
    const status = TRIAGE_STATUSES.find((s) => s === input.status && s !== "to_read");
    if (!status) return { ok: false, message: "Unknown decision." };
    const { error } = await supabase.rpc("set_page_triage", { p_source_item_id: id.data, p_status: status, p_reason: input.reason?.trim() || undefined });
    if (error) return { ok: false, message: plain(error, "Could not save the decision.") };
    revalidate();
    return { ok: true, message: status === "dismissed" ? "Dismissed. It will not come back; undo from Research › Hidden." : status === "watching" ? "Saved for later. Hidden from To do; undo from Research › Hidden." : "Added." };
  } catch (err) {
    return failed(err, "save the decision");
  }
}

/** Account page › Research now: one playbook for one agency, as the signed-in approver/admin (token cost, owner decision 3). */
export async function researchAccountAction(input: { accountId: string; playbook: string }): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can start a research run." };
    const id = z.uuid().safeParse(input.accountId);
    if (!id.success || !isPlaybook(input.playbook)) return { ok: false, message: "Unknown agency or playbook." };
    const r = await researchAccount({ accountId: id.data, playbook: input.playbook, trigger: "ui" });
    revalidate();
    return r.status === "failed" ? { ok: false, message: plainErrorText(r.message, "The feed did not run. Try again.") } : { ok: true, message: r.message };
  } catch (err) {
    return failed(err, "run the research");
  }
}

/** Account page › Research: "Same agency, link it" on a name found on this account's pages (a person's decision). */
export async function linkFoundNameAction(input: { accountId: string; mentionIds: string[] }): Promise<CollectorActionResult> {
  try {
    const r = await linkPendingNameAction({ accountId: input.accountId, mentionIds: input.mentionIds });
    revalidate();
    return r.ok ? { ok: true, message: r.message } : { ok: false, message: r.message };
  } catch (err) {
    return failed(err, "link the name");
  }
}

export async function researchDueAction(): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can run research." };
    const r = await researchDueAgencies({ limit: 3, trigger: "ui" });
    revalidate();
    return { ok: true, message: `${r.due} Tier 1/2 agencies with no page in 6 months; researched ${r.results.length}: ${r.results.map((x) => `${x.name}: ${x.result.message}`).join(" · ") || "nothing to do"}` };
  } catch (err) {
    return failed(err, "run the research");
  }
}

/** Research › Ask: a plain request → a plan the person edits before running (one model call). */
export async function askAction(input: { request: string }): Promise<AskResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can ask the researcher." };
    const request = input.request.trim();
    if (request.length < 3) return { ok: false, message: "Say what you want researched." };
    return await planResearch(request);
  } catch (err) {
    unstable_rethrow(err);
    console.error("askAction failed", err);
    return { ok: false, message: "Could not plan the research. Try again." };
  }
}

/** Starts a discovery run in the background (after the response); the Runs screen shows its steps as they happen. */
export async function startDiscoveryAction(input: { goal: string; countries: string[] }): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can start a research run." };
    const countries = planCountries(input.countries.map((c) => c.toUpperCase()));
    if (countries.length === 0) return { ok: false, message: "Pick at least one country." };
    const goal = input.goal.trim().slice(0, 300) || "Find public-safety agencies with drone programmes";
    after(async () => {
      try {
        await discoverCountries({ goal, countries, trigger: "ui" });
      } catch (err) {
        console.error("discovery run failed", err);
      }
    });
    revalidate();
    return { ok: true, message: `Started: ${countries.length} countr${countries.length === 1 ? "y" : "ies"}. The steps appear under Research runs as they happen; the Inbox fills as pages are read.` };
  } catch (err) {
    return failed(err, "start the research");
  }
}

/** The per-account researcher from Ask (mode "account"). */
export async function startAccountResearchAction(input: { accountName: string; playbook: string }): Promise<CollectorActionResult> {
  try {
    if (!(await manager())) return { ok: false, message: "Only an approver or admin can start a research run." };
    const supabase = await createClient();
    const { data } = await supabase.from("account").select("id, canonical_name").is("merged_into_id", null).ilike("canonical_name", `%${input.accountName.trim()}%`).limit(2);
    if (!data || data.length === 0) return { ok: false, message: `No account named like "${input.accountName}". Add it first, or ask for a region to discover it.` };
    if (data.length > 1) return { ok: false, message: `More than one account matches "${input.accountName}"; open the account and run research from its page.` };
    const account = data[0];
    if (!account) return { ok: false, message: "No account found." };
    return researchAccountAction({ accountId: account.id, playbook: input.playbook });
  } catch (err) {
    return failed(err, "start the research");
  }
}

// ---------------------------------------------------------------------------
// Settings › Registers (S-local-20, owner decision 13): add a country's register
// as configuration. The RPCs check collector.manage and audit every change.
// ---------------------------------------------------------------------------

const registerSchema = z
  .object({
    feedId: z.uuid().nullable(),
    name: z.string().trim().min(3, "Enter a name").max(120),
    kind: z.enum(REGISTER_KINDS),
    adapter: z.enum(REGISTER_ADAPTERS),
    authority: z.string().trim().min(2, "Enter the publisher").max(120),
    country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Country is a two-letter code, e.g. CA"),
    url: z.string().trim().max(500),
    config: z.record(z.string(), z.unknown()),
    cadenceDays: z.number().int().min(1).max(30),
  })
  .superRefine((v, ctx) => {
    if (v.adapter === "ocds") {
      const c = ocdsConfigSchema.safeParse(v.config);
      if (!c.success) ctx.addIssue({ code: "custom", message: `OCDS API: ${c.error.issues[0]?.path.join(".")} ${c.error.issues[0]?.message ?? ""}`.trim() });
    }
    if (v.adapter === "rss_atom" && !/^https:\/\//.test(v.url)) ctx.addIssue({ code: "custom", message: "Give the feed's https address." });
    if (v.adapter === "list_page") ctx.addIssue({ code: "custom", message: "This connector is coming soon." });
    if (v.adapter === "faa_part107" && v.kind !== "waiver") ctx.addIssue({ code: "custom", message: "The FAA connector reads waivers." });
  });

export async function saveRegisterAction(input: z.input<typeof registerSchema>): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const r = parsed.data;
    const supabase = await createClient();
    // The form edits only some config keys; keep the others a register already has (AusTender's `country` and `cpv`).
    let kept: Record<string, unknown> = {};
    if (r.feedId) {
      const { data: prev } = await supabase.from("feed").select("config, adapter").eq("id", r.feedId).maybeSingle();
      if (prev?.adapter === r.adapter && prev.config && typeof prev.config === "object" && !Array.isArray(prev.config)) kept = { ...(prev.config as Record<string, unknown>) };
      // The keys the form shows are the form's, so clearing one (e.g. the words) returns it to its default.
      for (const key of ["apiUrl", "noticeUrl", "register", "words"]) delete kept[key];
    }
    const config = r.adapter === "ocds" ? ocdsConfigSchema.parse({ ...kept, ...r.config }) : { ...kept, ...r.config };
    const { error } = await supabase.rpc("set_register_feed", {
      // A new register: the RPC inserts when the id is null (generated types do not allow null).
      p_feed_id: r.feedId ?? (null as unknown as string),
      p_name: r.name,
      p_register_kind: r.kind,
      p_adapter: r.adapter,
      p_authority: r.authority,
      p_country: r.country,
      p_source_url: r.url || (r.adapter === "ocds" ? String(config.apiUrl ?? "") : ""),
      p_config: config as Json,
      p_cadence_days: r.cadenceDays,
    });
    if (error) return { ok: false, message: plain(error, "Could not save the data source.") };
    revalidate();
    return { ok: true, message: r.feedId ? "Saved." : "Data source added. Review its terms of use, then switch it on." };
  } catch (err) {
    return failed(err, "save the data source");
  }
}

const termsSchema = z.object({ feedId: z.uuid(), note: z.string().trim().min(10, "Say what you checked (at least 10 characters)").max(500) });

export async function confirmRegisterTermsAction(input: z.input<typeof termsSchema>): Promise<CollectorActionResult> {
  try {
    await requireUser();
    const parsed = termsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("confirm_register_terms", { p_feed_id: parsed.data.feedId, p_note: parsed.data.note });
    if (error) return { ok: false, message: plain(error, "Could not mark the terms of use as reviewed.") };
    revalidate();
    return { ok: true, message: "Marked as reviewed. You can switch the data source on." };
  } catch (err) {
    return failed(err, "mark the terms of use as reviewed");
  }
}
