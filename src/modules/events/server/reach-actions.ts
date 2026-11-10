"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { getSavedPage, getSnapshotText } from "@/modules/evidence/server";
import { checkQuote } from "@/modules/extraction";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { EVENT_WORDS as W } from "@/shared/ui/words";
import { PRESENCE_ROLES } from "../rules/vocab";
import { plainEventsError } from "./errors";
import type { EventsActionResult } from "./types";

// P9e actions on the event page. Each checks the session, Zod-parses its input
// and calls an audited RPC with the user's client. Records stay true to the
// sources: an account is put at an edition only with a saved page and words
// that are on it (checkQuote, as for every fact).

const failed = (err: unknown, what: string): EventsActionResult => {
  unstable_rethrow(err);
  console.error(`events: ${what} failed`, err);
  return { ok: false, message: `Could not ${what}. Try again.` };
};
const done = (message: string): EventsActionResult => {
  revalidatePath("/events", "layout");
  return { ok: true, message };
};

const seriesSchema = z.object({ seriesId: z.uuid() });

/** FR-EVT-5: next year's edition as Expected (month from the event's usual month; create_edition does that). */
export async function addExpectedEditionAction(input: z.input<typeof seriesSchema>): Promise<EventsActionResult> {
  try {
    await requireUser();
    const parsed = seriesSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown event." };
    const supabase = await createClient();
    const { data: eds, error } = await supabase.from("event_edition").select("year").eq("series_id", parsed.data.seriesId);
    if (error) throw error;
    const thisYear = new Date().getUTCFullYear();
    const years = (eds ?? []).map((e) => e.year).filter((y): y is number => typeof y === "number");
    const year = Math.max(thisYear, ...years.map((y) => y + 1));
    const label = String(year);
    const res = await supabase.rpc("create_edition", { p_series_id: parsed.data.seriesId, p_edition_label: label, p_year: year, p_status: "expected" });
    if (res.error) return { ok: false, message: plainEventsError(res.error, "Could not add the edition. Try again.") };
    return done(W.done.expected(label));
  } catch (err) {
    return failed(err, "add the edition");
  }
}

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const datesSchema = z.object({
  editionId: z.uuid(),
  start: isoDay,
  end: isoDay.optional().or(z.literal("").transform(() => undefined)),
  city: z.string().trim().max(120).optional(),
  url: z.url().optional().or(z.literal("").transform(() => undefined)),
});

/** The organiser published the dates → the edition is Confirmed (FR-EVT-5). */
export async function setEditionDatesAction(input: z.input<typeof datesSchema>): Promise<EventsActionResult> {
  try {
    await requireUser();
    const parsed = datesSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Give a start date (and an end date not before it)." };
    if (parsed.data.end && parsed.data.end < parsed.data.start) return { ok: false, message: "The end date is before the start date." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_edition_dates", { p_edition_id: parsed.data.editionId, p_start: parsed.data.start, p_end: parsed.data.end, p_city: parsed.data.city || undefined, p_url: parsed.data.url });
    if (error) return { ok: false, message: plainEventsError(error, "Could not save the dates. Try again.") };
    return done(W.done.dates);
  } catch (err) {
    return failed(err, "save the dates");
  }
}

const sanitize = (q: string) => q.replace(/[%_,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim();

/** Accounts by name for "Add account" (≤ 20). */
export async function searchAccountsForEventAction(input: { q: string }): Promise<{ id: string; name: string; country: string | null }[]> {
  await requireUser();
  const q = sanitize(String(input?.q ?? "").slice(0, 100));
  if (q.length < 2) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("account").select("id, canonical_name, country_code").is("merged_into_id", null).or(`canonical_name.ilike.%${q}%,native_name.ilike.%${q}%`).order("canonical_name").limit(20);
  if (error) throw new Error("The search did not work. Try again.");
  return (data ?? []).map((a) => ({ id: a.id, name: a.canonical_name, country: a.country_code }));
}

const presenceSchema = z.object({
  editionId: z.uuid(),
  accountId: z.uuid(),
  role: z.enum(PRESENCE_ROLES),
  page: z.string().trim().min(3).max(2000),
  words: z.string().trim().min(3).max(2000),
});

/** The saved page from its app link (/pages/<id>) or its address. */
async function findSavedPage(page: string): Promise<string | null> {
  const id = /\/pages\/([0-9a-f-]{36})/i.exec(page)?.[1] ?? (z.uuid().safeParse(page).success ? page : null);
  if (id) return id;
  const supabase = await createClient();
  const { data } = await supabase.from("source_item").select("id").or(`url.eq.${page},normalized_url.eq.${page}`).order("fetched_at", { ascending: false }).limit(1);
  return data?.[0]?.id ?? null;
}

/** Record an account at an edition (exhibitor list, programme): the page and its words are the proof. */
export async function addEventPresenceAction(input: z.input<typeof presenceSchema>): Promise<EventsActionResult> {
  try {
    await requireUser();
    const parsed = presenceSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Choose an account, a role, the saved page and the words on it." };
    const itemId = await findSavedPage(parsed.data.page);
    if (!itemId) return { ok: false, message: "That page is not in Saved pages yet. Add it first (Add source), then try again." };
    const lookup = await getSavedPage(itemId);
    if (lookup.status !== "ok") return { ok: false, message: "That page is not in Saved pages yet. Add it first (Add source), then try again." };
    const snap = await getSnapshotText(lookup.page);
    if (snap.status !== "ok") return { ok: false, message: snap.message };
    if (!checkQuote({ quote: parsed.data.words, pageText: snap.text }).found) return { ok: false, message: "Those words are not on the saved page. Copy them exactly from the page." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("add_event_presence", { p_account_id: parsed.data.accountId, p_edition_id: parsed.data.editionId, p_role: parsed.data.role, p_source_item_id: itemId, p_words: parsed.data.words });
    if (error) return { ok: false, message: plainEventsError(error, "Could not add the account. Try again.") };
    const { data: acct } = await supabase.from("account").select("canonical_name").eq("id", parsed.data.accountId).maybeSingle();
    return done(W.done.presence(acct?.canonical_name ?? "the account"));
  } catch (err) {
    return failed(err, "add the account");
  }
}
