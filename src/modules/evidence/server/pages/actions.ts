"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getBlockById } from "@/modules/blocking/server";
import { requireUser } from "@/shared/auth/session";
import { PUBLISHER_CHOICES } from "@/shared/ui/words";
import { createClient } from "@/shared/supabase/server";
import { validateOriginLink } from "../../rules/origin";
import { saveFileSource } from "../capture/file";
import { saveTextSource } from "../capture/sources";
import { saveWebSource } from "./save-web";
import {
  MENTION_KINDS,
  MENTION_RESOLUTIONS,
  PAGE_DERIVATIONS,
  PAGE_TIERS,
  type AddMentionResult,
  type MentionKind,
  type PageSearchResult,
  type SavePageResult,
  type SetOriginResult,
} from "./types";

// Server Actions for saved pages (P4, walkthrough 6.6 steps 1–2, FR-AIC-1
// manual twin). Each validates with Zod, checks the session and calls an
// audited RPC; DB errors come back as messages, never thrown at the UI.

type DbError = { code?: string; message: string };

function dbMessage(error: DbError, fallback: string): string {
  if (error.code === "42501") return "You don't have permission to do this.";
  if (error.code === "P0001" || error.code === "P0002" || error.code === "22023") return error.message;
  return `${fallback}: ${error.message}`;
}

// ---------------------------------------------------------------------------
// Save a pasted URL
// ---------------------------------------------------------------------------

const savePageInput = z.object({
  url: z.string().trim().min(1, "Paste the page address.").max(2048, "That address is too long."),
  tier: z.enum(PAGE_TIERS, { error: "Say who published this." }),
  isPrimaryPublisher: z.boolean(),
});

/**
 * "Who published this?" → tier + agency's own page. The form sends
 * `publisher` (one of PUBLISHER_CHOICES); `tier` / `isPrimaryPublisher` are
 * still accepted for callers that send them directly.
 */
function publisherFields(formData: FormData): { tier: unknown; isPrimaryPublisher: boolean } {
  const choice = PUBLISHER_CHOICES.find((c) => c.value === formData.get("publisher"));
  if (choice) return { tier: choice.tier, isPrimaryPublisher: choice.isPrimaryPublisher };
  return {
    tier: formData.get("tier") || undefined,
    isPrimaryPublisher: formData.get("isPrimaryPublisher") === "on" || formData.get("isPrimaryPublisher") === "true",
  };
}

/** Fetch → clean → upload snapshot → add_source_item (idempotent on URL + content hash). */
export async function savePage(_prev: SavePageResult | null, formData: FormData): Promise<SavePageResult> {
  await requireUser();
  const kind = formData.get("kind");
  if (kind === "pasted_text" || kind === "team_note") return saveTextFromForm(kind, formData);
  if (kind === "file") return saveFileFromForm(formData);
  const parsed = savePageInput.safeParse({ url: formData.get("url") ?? "", ...publisherFields(formData) });
  if (!parsed.success) {
    const fieldErrors: Partial<Record<"url" | "publisher", string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] === "url" ? "url" : issue.path[0] === "tier" ? "publisher" : null;
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors };
  }

  const saved = await saveWebSource(parsed.data);
  if (!saved.ok) return { ok: false, message: saved.message, fieldErrors: saved.urlError ? { url: saved.message } : undefined };
  const row = { item_id: saved.itemId, created: saved.created };

  refresh();
  return {
    ok: true,
    itemId: row.item_id,
    created: row.created,
    message: row.created ? "Saved." : "You saved this page before (same address, same text).",
  };
}

const textInput = z.object({
  text: z.string().trim().min(10, "Paste or write at least a sentence.").max(200_000, "That text is too long."),
  capturedFrom: z.string().trim().max(300).optional(),
});

/** "Pasted text" or "Our team's note" (S-local-11): saved like a page so it can be read and highlighted. */
async function saveTextFromForm(kind: "pasted_text" | "team_note", formData: FormData): Promise<SavePageResult> {
  const parsed = textInput.safeParse({ text: formData.get("text") ?? "", capturedFrom: formData.get("capturedFrom") || undefined });
  const publisher = publisherFields(formData);
  const tier = z.enum(PAGE_TIERS).safeParse(publisher.tier);
  const fieldErrors: Partial<Record<"text" | "capturedFrom" | "publisher", string>> = {};
  if (!parsed.success) fieldErrors.text = parsed.error.issues[0]?.message ?? "Check the text.";
  if (kind === "pasted_text" && !parsed.data?.capturedFrom) fieldErrors.capturedFrom = "Say where the text is from.";
  if (kind === "pasted_text" && !tier.success) fieldErrors.publisher = "Say who published this.";
  if (!parsed.success || Object.keys(fieldErrors).length > 0) return { ok: false, message: "Check the highlighted fields.", fieldErrors };

  const firstLine = parsed.data.text.split("\n")[0]?.trim().slice(0, 80) ?? "";
  const saved = await saveTextSource({
    kind,
    text: parsed.data.text,
    capturedFrom: kind === "team_note" ? (parsed.data.capturedFrom ?? "Seen by our team") : (parsed.data.capturedFrom ?? ""),
    title: `${kind === "team_note" ? "Team note" : "Pasted text"}: ${firstLine}`,
    tier: kind === "team_note" ? "weak" : tier.success ? tier.data : "weak",
    isPrimaryPublisher: kind === "team_note" ? false : publisher.isPrimaryPublisher,
  });
  if (!saved.ok) return { ok: false, message: saved.message };
  refresh();
  return {
    ok: true,
    itemId: saved.itemId,
    created: saved.created,
    message: saved.created ? "Saved." : "You saved this text before.",
  };
}

const fileFormInput = z.object({
  file: z.instanceof(File, { error: "Choose a file." }).refine((f) => f.size > 0, "Choose a file."),
  capturedFrom: z.string().trim().min(2, "Say where the file is from.").max(300, "Keep it under 300 characters."),
});

/** "A file" (S-local-11): PDF, Word or plain text; its text is saved like a page, the original is kept. */
async function saveFileFromForm(formData: FormData): Promise<SavePageResult> {
  const parsed = fileFormInput.safeParse({ file: formData.get("file"), capturedFrom: formData.get("capturedFrom") ?? "" });
  const publisher = publisherFields(formData);
  const tier = z.enum(PAGE_TIERS).safeParse(publisher.tier);
  const fieldErrors: Partial<Record<"capturedFrom" | "publisher", string>> = {};
  let fileError: string | undefined;
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      if (issue.path[0] === "file") fileError ??= issue.message;
      else fieldErrors.capturedFrom ??= issue.message;
    }
  }
  if (!tier.success) fieldErrors.publisher = "Say who published this.";
  if (!parsed.success || !tier.success) return { ok: false, message: fileError ?? "Check the highlighted fields.", fieldErrors };

  const saved = await saveFileSource({
    file: parsed.data.file,
    capturedFrom: parsed.data.capturedFrom,
    tier: tier.data,
    isPrimaryPublisher: publisher.isPrimaryPublisher,
  });
  if (!saved.ok) return { ok: false, message: saved.message };
  refresh();
  return {
    ok: true,
    itemId: saved.itemId,
    created: saved.created,
    message: saved.created ? "Saved." : "You saved this file before.",
  };
}

// ---------------------------------------------------------------------------
// Mark a name (mention) on a saved page
// ---------------------------------------------------------------------------

const addMentionInput = z.object({
  itemId: z.uuid(),
  kind: z.enum(MENTION_KINDS),
  rawText: z.string().trim().min(1, "Select some text first.").max(300, "Select a name, not a whole passage (300 characters at most)."),
  prefix: z.string().max(80),
  suffix: z.string().max(80),
  context: z
    .object({
      country: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^[A-Z]{2}$/, "Country is a two-letter ISO code, e.g. PT.")
        .optional(),
      year: z.coerce.number().int().min(1990).max(2100).optional(),
      email: z.email("That is not a valid email.").max(320).optional(),
    })
    .default({}),
});

export type AddMentionInput = z.input<typeof addMentionInput>;

const KIND_WORD: Record<MentionKind, string> = { account: "organisation", person: "person", event: "event" };

async function resolvedLabel(supabase: Awaited<ReturnType<typeof createClient>>, kind: MentionKind, id: string): Promise<string> {
  if (kind === "account") {
    const { data } = await supabase.from("account").select("canonical_name").eq("id", id).maybeSingle();
    return data?.canonical_name ?? "an existing organisation";
  }
  if (kind === "person") {
    const { data } = await supabase.from("person").select("full_name").eq("id", id).maybeSingle();
    return data?.full_name ?? "an existing person";
  }
  const { data } = await supabase.from("event_edition").select("edition_label").eq("id", id).maybeSingle();
  return data?.edition_label ?? "an existing event edition";
}

/** Why add_mention stored a name as dismissed: the block on it (mention.blocked_by_id → strength). */
async function blockedMessage(supabase: Awaited<ReturnType<typeof createClient>>, mentionId: string): Promise<string> {
  const { data } = await supabase.from("mention").select("blocked_by_id").eq("id", mentionId).maybeSingle();
  const block = data?.blocked_by_id ? await getBlockById(data.blocked_by_id) : null;
  if (block?.strength === "never") return "This name is blocked (Never). It was not added to Match names.";
  if (block) return "This name is blocked. It waits in To do › Came back.";
  return "This name was set aside. It was not added to Match names.";
}

/** add_mention with raw text + ~30-char prefix/suffix from the snapshot (10.4 step 2). */
export async function addMention(input: AddMentionInput): Promise<AddMentionResult> {
  await requireUser();
  const parsed = addMentionInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "That selection can't be saved as a name." };
  const { itemId, kind, rawText, prefix, suffix, context } = parsed.data;

  const ctx: Record<string, string | number> = {};
  if (kind === "account" && context.country) ctx.country = context.country;
  if (kind === "event" && context.year !== undefined) ctx.year = context.year;
  if (kind === "person" && context.email) ctx.email = context.email.toLowerCase();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("add_mention", {
    p_entity_kind: kind,
    p_raw_text: rawText,
    p_source_item_id: itemId,
    p_text_prefix: prefix || undefined,
    p_text_suffix: suffix || undefined,
    p_context: ctx,
  });
  if (error) return { ok: false, message: dbMessage(error, "The name could not be saved") };
  const row = data?.[0];
  if (!row) return { ok: false, message: "The name could not be saved. Try again." };
  const resolution = z.enum(MENTION_RESOLUTIONS).catch("proposed").parse(row.resolution);
  const score = Number(row.match_score ?? 0);

  let message: string;
  let matchedName: string | null = null;
  if (resolution === "dismissed") {
    // add_mention drops a blocked name (owner decision 6): say which strength.
    message = await blockedMessage(supabase, row.mention_id);
  } else if (resolution === "auto_linked" && row.resolved_id) {
    matchedName = await resolvedLabel(supabase, kind, row.resolved_id);
    message = `Matched to ${matchedName}.`;
  } else if (resolution === "review") {
    message = `It looks like a ${KIND_WORD[kind]} we know. It is waiting for a match.`;
  } else {
    message = `A new ${KIND_WORD[kind]}. It is waiting for a match.`;
  }

  refresh();
  return { ok: true, mentionId: row.mention_id, resolution, score, matchedName, message };
}

// ---------------------------------------------------------------------------
// Mark as copy / translation / summary (FR-SRC-6)
// ---------------------------------------------------------------------------

const setOriginInput = z.object({
  itemId: z.uuid(),
  originId: z.uuid().nullable(),
  derivation: z.enum(PAGE_DERIVATIONS).nullable(),
});

export type SetOriginInput = z.input<typeof setOriginInput>;

/** set_item_origin; the G.4 trigger has the last word (root only, no copy of a copy). */
export async function setPageOrigin(input: SetOriginInput): Promise<SetOriginResult> {
  await requireUser();
  const parsed = setOriginInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Pick the original page again." };
  const { itemId, originId, derivation } = parsed.data;
  const supabase = await createClient();

  if (originId) {
    const { data: target, error } = await supabase.from("source_item").select("id, origin_item_id").eq("id", originId).maybeSingle();
    if (error) return { ok: false, message: dbMessage(error, "Could not check the original page") };
    if (!target) return { ok: false, message: "That page no longer exists." };
    const check = validateOriginLink({ itemId, target: { id: target.id, originItemId: target.origin_item_id }, derivation });
    if (!check.ok) return { ok: false, message: check.message };
  }

  const { error } = await supabase.rpc("set_item_origin", {
    p_item_id: itemId,
    // The generated Args type marks these non-null, but the RPC clears the link on null (p3_5 set_item_origin).
    p_origin_item_id: originId as string,
    p_derivation: (originId ? derivation : null) as string,
  });
  if (error) return { ok: false, message: dbMessage(error, "The link to the original could not be saved") };

  refresh();
  return {
    ok: true,
    message: originId ? `Saved: this page is a ${derivation} of the original. They count as one source.` : "Saved: this page is an original again.",
  };
}

// ---------------------------------------------------------------------------
// Search saved pages (origin picker)
// ---------------------------------------------------------------------------

const searchInput = z.object({ q: z.string().trim().max(200), excludeId: z.uuid() });

/** Characters that break PostgREST `or=(…)` / `ilike` syntax. */
const sanitizeSearch = (q: string) => q.replace(/[%_,()*\\"']/g, " ").replace(/\s+/g, " ").trim();

/** Saved pages whose title or URL contains `q` (≤ 20, newest first, excluding the page itself). */
export async function searchSavedPages(input: { q: string; excludeId: string }): Promise<PageSearchResult> {
  await requireUser();
  const parsed = searchInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That search can't be run." };
  const q = sanitizeSearch(parsed.data.q);
  const supabase = await createClient();
  let query = supabase
    .from("source_item")
    .select("id, title, url, publisher, origin_item_id, fetched_at")
    .neq("id", parsed.data.excludeId)
    .order("fetched_at", { ascending: false })
    .limit(20);
  if (q) query = query.or(`title.ilike."*${q}*",url.ilike."*${q}*"`);
  const { data, error } = await query;
  if (error) return { ok: false, message: dbMessage(error, "Search failed") };
  return {
    ok: true,
    hits: (data ?? []).map((r) => ({
      id: r.id,
      title: r.title ?? r.url,
      url: r.url,
      publisher: r.publisher,
      originItemId: r.origin_item_id,
      fetchedAt: r.fetched_at,
    })),
  };
}
