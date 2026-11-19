"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AGENCY_TYPES } from "@/modules/accounts";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import type { Json } from "@/shared/db/types";
import { jobDb } from "./db";
import { languageFor } from "../rules/keywords";
import { openAndSave } from "./save";

/**
 * V7-7 (S-local-40): Settings › Research sources and Review queue › Processing errors.
 * Kit form actions returning `{ ok, message } | { ok: false, error }`. Writes go
 * through the feed RPCs (create_feed, set_feed_settings, set_feed_enabled,
 * set_job_switch), which check collector.manage and write audit_log.
 */
export type SourceActionResult = { ok: true; message?: string } | { ok: false; error: string };

const plain = (e: { code?: string | null; message?: string | null }, fallback: string) =>
  e.code === "42501" ? "Only an approver or admin can change sources." : e.code === "23514" ? "Some fields are not allowed together. Check them and try again." : e.code === "P0002" ? "It was not found. Reload the page." : fallback;

const failed = (err: unknown, what: string): SourceActionResult => {
  unstable_rethrow(err);
  console.error(`collectors: ${what} failed`, err);
  return { ok: false, error: `Could not ${what}. Try again.` };
};

function revalidate() {
  revalidatePath("/settings/sources");
  revalidatePath("/settings/data-sources");
  revalidatePath("/review");
}

// ---------------------------------------------------------------------------
// Add source
// ---------------------------------------------------------------------------

const TYPES = ["topic", "feed_url", "register", "list_page", "manual"] as const;
const addSourceSchema = z
  .object({
    name: z.string().trim().min(2, "Give the source a name.").max(200),
    address: z.string().trim().max(2048).optional(),
    level: z.enum(["europe", "country", "account"]),
    country: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).optional(),
    accountId: z.uuid().optional(),
    type: z.enum(TYPES),
    watch: z.string().trim().max(1000).optional(),
    language: z.string().trim().toLowerCase().regex(/^[a-z]{2}$/).optional(),
    appliesTo: z.enum(["all", "agency_types", "account"]),
    agencyTypes: z.array(z.enum(AGENCY_TYPES)).max(30).default([]),
    schedule: z.enum(["inherit", "daily", "weekly", "monthly", "manual"]),
    trust: z.enum(["strong", "primary", "weak"]),
    notify: z.enum(["accepted", "every_page", "never"]),
  })
  .superRefine((v, ctx) => {
    if (v.level === "country" && !v.country) ctx.addIssue({ code: "custom", path: ["country"], message: "Pick the country." });
    if ((v.level === "account" || v.appliesTo === "account") && !v.accountId) ctx.addIssue({ code: "custom", path: ["accountId"], message: "Give the account's name." });
    if (v.appliesTo === "agency_types" && v.agencyTypes.length === 0) ctx.addIssue({ code: "custom", path: ["agencyTypes"], message: "Pick at least one agency type." });
    if ((v.type === "feed_url" || v.type === "list_page") && !v.address) ctx.addIssue({ code: "custom", path: ["address"], message: "Give the address." });
    if (v.address && !/^https:\/\//i.test(v.address)) ctx.addIssue({ code: "custom", path: ["address"], message: "Use a full https:// address." });
  });

const opt = (v: FormDataEntryValue | null) => (typeof v === "string" && v.trim() !== "" ? v : undefined);

const UUID_IN_TEXT = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/**
 * The account a person typed: its name (exact, else the one name that contains the words), or a pasted account
 * page address. Several or none → a plain message, never a guess.
 */
async function resolveAccountName(
  supabase: Awaited<ReturnType<typeof createClient>>,
  raw: string | undefined,
): Promise<{ id?: string; error?: string }> {
  if (!raw) return {};
  const text = raw.trim();
  const fromAddress = UUID_IN_TEXT.exec(text)?.[0];
  if (fromAddress) return { id: fromAddress };
  const like = text.replace(/[\\%_]/g, (c) => `\\${c}`);
  for (const pattern of [like, `%${like}%`]) {
    const { data, error } = await supabase.from("account").select("id").is("merged_into_id", null).ilike("canonical_name", pattern).limit(2);
    if (error) return { error: "Could not look up the account. Try again." };
    if (data.length === 1 && data[0]) return { id: data[0].id };
    if (data.length > 1) return { error: `More than one account matches “${text}”. Type the full name as its page shows it.` };
  }
  return { error: `No account is called “${text}”. Type its name as its page shows it.` };
}

/** Settings › Add source → create_feed (switched off until a person turns it on, like every new feed). */
export async function addSourceAction(formData: FormData): Promise<SourceActionResult> {
  try {
    await requireUser();
    // Remediation plan Phase 5 item 6: the form asks for the account's name, never its id.
    const account = await resolveAccountName(await createClient(), opt(formData.get("account")));
    if (account.error) return { ok: false, error: account.error };
    const parsed = addSourceSchema.safeParse({
      name: formData.get("name") ?? "",
      address: opt(formData.get("address")),
      // "where" = europe | account | an ISO-2 country (one select on the form).
      level: formData.get("where") === "europe" ? "europe" : formData.get("where") === "account" ? "account" : "country",
      country: formData.get("where") === "europe" || formData.get("where") === "account" ? undefined : opt(formData.get("where")),
      accountId: account.id,
      type: formData.get("type"),
      watch: opt(formData.get("watch")),
      language: opt(formData.get("language")),
      appliesTo: formData.get("appliesTo"),
      agencyTypes: formData.getAll("agencyTypes").map(String),
      schedule: formData.get("schedule"),
      trust: formData.get("trust"),
      notify: formData.get("notify"),
    });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const v = parsed.data;
    const supabase = await createClient();
    let country: string | undefined = v.level === "country" ? v.country : undefined;
    if (v.level === "account" && v.accountId) {
      const { data: acc } = await supabase.from("account").select("country_code").eq("id", v.accountId).maybeSingle();
      if (!acc) return { ok: false, error: "That account was not found." };
      country = acc.country_code ?? undefined;
    }
    // The kind and lane the runner knows: a feed address → feed_url (news); a register / list page → register lane; a search → topic.
    const kind = v.level === "account" ? "account_watch" : v.type === "feed_url" ? "feed_url" : v.type === "topic" ? "topic" : "site";
    const lane = v.type === "register" || v.type === "list_page" ? "register" : "news";
    const appliesTo: Json =
      v.appliesTo === "account" ? { scope: "account", account_id: v.accountId ?? null } : v.appliesTo === "agency_types" ? { scope: "agency_types", types: v.agencyTypes } : { scope: "all" };
    const noteParts = [v.type === "manual" ? "Manual upload source." : null, v.type === "list_page" ? "List page with PDFs." : null].filter(Boolean);
    const { data: id, error } = await supabase.rpc("create_feed", {
      p_kind: kind,
      p_lane: lane,
      p_name: v.name,
      p_account_id: v.level === "account" ? v.accountId : undefined,
      p_country: country,
      p_language: v.language ?? (country ? languageFor(country, null) : undefined),
      p_source_url: v.address,
      p_enabled: false,
      p_note: noteParts.length ? noteParts.join(" ") : undefined,
      p_level: v.level,
      p_applies_to: appliesTo,
      p_trust: v.trust,
      p_notify: v.notify,
      p_schedule: v.type === "manual" ? "manual" : v.schedule,
    });
    if (error || !id) return { ok: false, error: plain(error ?? {}, "Could not add the source.") };
    const words = (v.watch ?? "").split(",").map((w) => w.trim()).filter(Boolean).slice(0, 12);
    if (words.length) {
      const rows: Json = words.map((q) => ({ query: q, language: v.language ?? (country ? languageFor(country, null) : null), country: country ?? null }));
      const q = await supabase.rpc("set_feed_queries", { p_feed_id: id, p_queries: rows, p_origin: "manual" });
      if (q.error) return { ok: false, error: plain(q.error, "The source was added, but its words could not be saved.") };
    }
    revalidate();
    return { ok: true, message: "Source added. It is off until you switch it on." };
  } catch (err) {
    return failed(err, "add the source");
  }
}

// ---------------------------------------------------------------------------
// Tree actions: Run now, Pause / Resume one source, Pause all research
// ---------------------------------------------------------------------------

const feedIdSchema = z.uuid();

export async function setSourceEnabledFormAction(formData: FormData): Promise<SourceActionResult> {
  try {
    await requireUser();
    const id = feedIdSchema.safeParse(formData.get("feedId"));
    if (!id.success) return { ok: false, error: "Unknown source." };
    const enabled = formData.get("enabled") === "true";
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_feed_enabled", { p_feed_id: id.data, p_enabled: enabled });
    if (error) return { ok: false, error: error.code === "23514" ? "Review the terms of use first (Settings › Data sources)." : plain(error, "Could not change the source.") };
    revalidate();
    return { ok: true, message: enabled ? "Source on." : "Source paused." };
  } catch (err) {
    return failed(err, "change the source");
  }
}

/** Pause all research = the `feeds` job switch (every feed run stops; audited by set_job_switch). */
export async function setAllResearchFormAction(formData: FormData): Promise<SourceActionResult> {
  try {
    const user = await requireUser();
    if (user.tokenRole !== "approver" && user.tokenRole !== "admin") return { ok: false, error: "Only an approver or admin can do this." };
    const enabled = formData.get("enabled") === "true";
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_job_switch", { p_job: "feeds", p_enabled: enabled, p_reason: enabled ? "Resume all research (Settings)" : "Pause all research (Settings)" });
    if (error) return { ok: false, error: plain(error, "Could not change the switch.") };
    revalidate();
    return { ok: true, message: enabled ? "Research resumed." : "All research paused. Running sources finish; no new run starts." };
  } catch (err) {
    return failed(err, "change the switch");
  }
}

// ---------------------------------------------------------------------------
// Processing errors: Retry / Retry all (the same fetch → Firecrawl → Wayback path as a feed)
// ---------------------------------------------------------------------------

const RETRY_MAX = 10;

/**
 * Fetch each unreadable page again through the feed path (our fetch, then
 * Firecrawl, then the Internet Archive copy). A readable copy is saved as a
 * new page (immutable pages: never overwritten) and the old one leaves the list
 * through set_page_triage (dismissed, audited with the reason). At most 10 per click.
 */
export async function retryUnreadablePagesAction(formData: FormData): Promise<SourceActionResult> {
  try {
    const user = await requireUser();
    if (user.tokenRole !== "approver" && user.tokenRole !== "admin") return { ok: false, error: "Only an approver or admin can retry pages." };
    const ids = z.array(z.uuid()).min(1).safeParse(formData.getAll("itemId").map(String));
    if (!ids.success) return { ok: false, error: "Nothing to retry." };
    const supabase = await createClient();
    const db = jobDb();
    const todo = ids.data.slice(0, RETRY_MAX);
    const { data: items } = await supabase.from("source_item").select("id, url").in("id", todo);
    const { data: hits } = await supabase.from("feed_hit").select("source_item_id, feed_id, account_hint_id, feed(language, country, trust)").in("source_item_id", todo);
    let fixed = 0;
    let still = 0;
    for (const item of items ?? []) {
      const hit = (hits ?? []).find((h) => h.source_item_id === item.id);
      if (!hit || item.url.startsWith("secura://")) {
        still++;
        continue;
      }
      const feed = hit.feed as { language: string | null; country: string | null; trust: string } | null;
      const tier = feed?.trust === "primary" || feed?.trust === "weak" ? feed.trust : "strong";
      const out = await openAndSave(
        { db, feedId: hit.feed_id, runId: null, accountHintId: hit.account_hint_id, accountHintName: null, language: feed?.language ?? "en", country: feed?.country ?? null, tier, isPrimaryPublisher: tier === "primary", judge: false },
        item.url,
        { force: true },
      );
      if (out.kind === "saved" && out.readable && out.itemId !== item.id) {
        const { error } = await supabase.rpc("set_page_triage", { p_source_item_id: item.id, p_status: "dismissed", p_reason: `Retried: a readable copy was saved (${out.itemId})` });
        if (!error) fixed++;
        else still++;
      } else still++;
    }
    revalidate();
    const rest = ids.data.length - todo.length;
    const message = `${fixed} of ${todo.length} ${todo.length === 1 ? "page" : "pages"} now readable.${still ? ` ${still} still unreadable: add ${still === 1 ? "it" : "them"} by hand as pasted text or a file.` : ""}${rest > 0 ? ` ${rest} more wait; retry again.` : ""}`;
    return fixed > 0 || still === 0 ? { ok: true, message } : { ok: false, error: message };
  } catch (err) {
    return failed(err, "retry the pages");
  }
}

/** Run now for one source (approver/admin; the same runner as the schedule). */
export async function runSourceNowFormAction(formData: FormData): Promise<SourceActionResult> {
  try {
    const user = await requireUser();
    if (user.tokenRole !== "approver" && user.tokenRole !== "admin") return { ok: false, error: "Only an approver or admin can run a source." };
    const id = feedIdSchema.safeParse(formData.get("feedId"));
    if (!id.success) return { ok: false, error: "Unknown source." };
    const { runFeed } = await import("./runner");
    const r = await runFeed(id.data, "ui");
    revalidate();
    return r.status === "failed" ? { ok: false, error: r.message } : { ok: true, message: r.message };
  } catch (err) {
    return failed(err, "run the source");
  }
}
