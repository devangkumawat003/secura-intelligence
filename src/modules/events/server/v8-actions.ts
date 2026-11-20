"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/shared/kit";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { EVENTS_V8_WORDS as W } from "@/shared/ui/words-v8-events";
import { EVENT_SEGMENTS, PARTICIPATION_DECISIONS } from "../rules/vocab";
import { plainEventsError } from "./errors";

/**
 * Events redesign writes (S-local-60). Session → Zod → audited RPC with the user's client.
 * Attending on a card (`set_event_attending`) changes only the decision; owner, budget and note stay.
 */

const failed = (err: unknown, what: string): ActionResult => {
  unstable_rethrow(err);
  console.error(`events: ${what} failed`, err);
  return { ok: false, error: `Could not ${what}. Try again.` };
};
const done = (message: string): ActionResult => {
  revalidatePath("/events", "layout");
  return { ok: true, message };
};
const str = (fd: FormData, name: string) => {
  const v = fd.get(name);
  return typeof v === "string" ? v.trim() : "";
};
const firstIssue = (e: z.ZodError, fallback: string) => e.issues[0]?.message ?? fallback;

/* ---------------- Attending (card and edition header) ---------------- */

const attendingSchema = z.object({ editionId: z.uuid(), decision: z.enum(PARTICIPATION_DECISIONS) });

export async function setAttendingAction(input: { editionId: string; decision: string }): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = attendingSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Choose Yes, Maybe, No or Not set." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_event_attending", { p_edition_id: parsed.data.editionId, p_decision: parsed.data.decision });
    if (error) return { ok: false, error: plainEventsError(error, "Could not save Attending. Try again.") };
    return done(W.attendingSaved);
  } catch (err) {
    return failed(err, "save Attending");
  }
}

/* ---------------- Edition details (venue, organiser email, call for speakers) ---------------- */

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Dates are day, month and year.");
const detailsSchema = z.object({
  editionId: z.uuid(),
  venue: z.string().max(200, "The venue is at most 200 characters.").optional(),
  organiserEmail: z.email("The organiser email is not an email address.").max(254).optional(),
  cfsDeadline: isoDay.optional(),
  cfsUrl: z.url({ protocol: /^https?$/, error: "The call for speakers page starts with http:// or https://." }).optional(),
});
const optional = (v: string) => (v === "" ? undefined : v);

export async function setEditionDetailsAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = detailsSchema.safeParse({
      editionId: str(fd, "editionId"),
      venue: optional(str(fd, "venue")),
      organiserEmail: optional(str(fd, "organiserEmail")),
      cfsDeadline: optional(str(fd, "cfsDeadline")),
      cfsUrl: optional(str(fd, "cfsUrl")),
    });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error, "Check the form.") };
    const d = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_edition_details", {
      p_edition_id: d.editionId,
      p_venue: d.venue,
      p_organiser_email: d.organiserEmail,
      p_cfs_deadline: d.cfsDeadline,
      p_cfs_url: d.cfsUrl,
    });
    if (error) return { ok: false, error: plainEventsError(error, "Could not save the details. Try again.") };
    const segments = EVENT_SEGMENTS.filter((s) => fd.get(`segment_${s}`) === "on");
    // S-local-106: the boxes open on the shown tags (from the accounts unless set by hand). Only a change is written,
    // so saving the details never turns the accounts' tags into hand-set ones.
    const shown = EVENT_SEGMENTS.filter((s) => str(fd, "segmentsShown").split(",").includes(s));
    const seriesId = str(fd, "seriesId");
    if (z.uuid().safeParse(seriesId).success && segments.join(",") !== shown.join(",")) {
      const r = await supabase.rpc("set_series_segments", { p_series_id: seriesId, p_segments: segments });
      if (r.error) return { ok: false, error: plainEventsError(r.error, "Saved the details, but not the segment. Try again.") };
    }
    return done(W.saved);
  } catch (err) {
    return failed(err, "save the details");
  }
}

/* ---------------- Segment (DFR / SSP) toggles on a card ---------------- */

/** S-local-106: `segments: null` = Reset (back to the accounts present); an array = set by hand. */
const segmentsSchema = z.object({ seriesId: z.uuid(), segments: z.array(z.enum(EVENT_SEGMENTS)).max(2).nullable() });

export async function setSeriesSegmentsAction(input: { seriesId: string; segments: string[] | null }): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = segmentsSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Choose DFR, SSP or both." };
    const supabase = await createClient();
    const { seriesId, segments } = parsed.data;
    const { error } = segments === null ? await supabase.rpc("reset_series_segments", { p_series_id: seriesId }) : await supabase.rpc("set_series_segments", { p_series_id: seriesId, p_segments: segments });
    if (error) return { ok: false, error: plainEventsError(error, "Could not save the segment. Try again.") };
    return done(parsed.data.segments === null ? W.segmentsReset : W.segmentsSaved);
  } catch (err) {
    return failed(err, "save the segment");
  }
}
