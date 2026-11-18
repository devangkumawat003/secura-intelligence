import "server-only";
import { z } from "zod";
import { checkQuote } from "@/modules/extraction";
import { createClient } from "@/shared/supabase/server";
import { mentionContext } from "../../rules/capture";
import { splitEventYear } from "../resolve/context";
import { STRONG_MATCH } from "../resolve/types";
import { plainSourceError } from "./sources";

/**
 * Turn an event name in a saved source's text into an event edition, through
 * the normal path (mentions before records): add_mention → link to the same
 * edition if we already have it, else create_event_series (or reuse the
 * series) + create_edition from the mention. Used by "Add event" on the
 * person page for pages, pasted text, files and team notes (S-local-11).
 */
export type EventFromSourceInput = {
  itemId: string;
  /** The saved text (already cleaned) the name must appear in. */
  text: string;
  /** The event name exactly as the source writes it, e.g. "Commercial UAV Expo 2026". */
  eventName: string;
  year?: number;
  city?: string;
  country?: string;
};

export type EventFromSourceResult =
  | { ok: true; editionId: string; editionLabel: string; created: boolean }
  | { ok: false; message: string; field?: "eventName" };

const matchRow = z.object({
  edition_id: z.uuid().nullable(),
  edition_label: z.string().nullable(),
  score: z.coerce.number(),
  series_id: z.uuid(),
  series_name: z.string(),
});

export async function addEventFromSource(input: EventFromSourceInput): Promise<EventFromSourceResult> {
  const hit = checkQuote({ pageText: input.text, quote: input.eventName });
  if (!hit.found) {
    return {
      ok: false,
      field: "eventName",
      message: "That name isn't in the saved text. Copy it exactly as the source writes it.",
    };
  }
  const rawText = input.text.slice(hit.start, hit.end);
  const { prefix, suffix } = mentionContext(input.text, hit.start, hit.end);
  // A name copied from a PDF can hold line breaks ("seminarium för UAS och\nU-space"): the series name is one line.
  const { name: seriesName, year } = splitEventYear(rawText.replace(/\s+/g, " ").trim(), input.year ?? null);
  const supabase = await createClient();

  const { data: added, error: addError } = await supabase.rpc("add_mention", {
    p_entity_kind: "event",
    p_raw_text: rawText,
    p_source_item_id: input.itemId,
    p_text_prefix: prefix || undefined,
    p_text_suffix: suffix || undefined,
    p_context: year ? { year } : {},
  });
  if (addError) return { ok: false, message: plainSourceError(addError, "The event name could not be saved") };
  const mention = added?.[0];
  if (!mention) return { ok: false, message: "The event name could not be saved. Try again." };

  // Matched automatically to an edition we already have.
  if (mention.resolution === "auto_linked" && mention.resolved_id) {
    const { data } = await supabase.from("event_edition").select("edition_label").eq("id", mention.resolved_id).maybeSingle();
    return { ok: true, editionId: mention.resolved_id, editionLabel: data?.edition_label ?? rawText, created: false };
  }

  // A strong match for the same year → link to it (a person's choice is final; this is the same name).
  const { data: matchData, error: matchError } = await supabase.rpc("top_event_matches", {
    p_name: seriesName,
    p_year: year ?? undefined,
    p_limit: 3,
  });
  if (matchError) return { ok: false, message: plainSourceError(matchError, "Events could not be searched") };
  const matches = z.array(matchRow).parse(matchData ?? []);
  const sameSeries = matches.find((m) => m.score >= STRONG_MATCH);
  if (sameSeries) {
    const { data: edition } = await supabase
      .from("event_edition")
      .select("id, edition_label, year")
      .eq("series_id", sameSeries.series_id)
      .eq("year", year ?? -1)
      .maybeSingle();
    if (edition) {
      const { error } = await supabase.rpc("link_mention", { p_mention_id: mention.mention_id, p_target_id: edition.id });
      if (error) return { ok: false, message: plainSourceError(error, "The event could not be matched") };
      return { ok: true, editionId: edition.id, editionLabel: edition.edition_label, created: false };
    }
  }

  let seriesId = sameSeries?.series_id;
  if (!seriesId) {
    const { data, error } = await supabase.rpc("create_event_series", {
      p_name: seriesName,
      p_cadence: "annual",
      p_usual_city: input.city || undefined,
      p_usual_country_code: input.country || undefined,
    });
    if (error) return { ok: false, message: plainSourceError(error, "The event could not be added") };
    seriesId = data;
  }

  const editionLabel = year ? String(year) : rawText;
  const { data: editionId, error } = await supabase.rpc("create_edition", {
    p_series_id: seriesId,
    p_edition_label: editionLabel,
    p_year: year ?? undefined,
    p_city: input.city || undefined,
    p_country_code: input.country || undefined,
    p_mention_id: mention.mention_id,
  });
  if (error) return { ok: false, message: plainSourceError(error, "The event could not be added") };
  return { ok: true, editionId, editionLabel: year ? `${seriesName} ${year}` : rawText, created: true };
}
