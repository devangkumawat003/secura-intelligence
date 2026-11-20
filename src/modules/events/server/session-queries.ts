import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/** S-local-105: one agenda session about drones with its speakers, as the saved agenda page gives them. */
export type DroneSession = {
  id: string;
  title: string;
  track: string | null;
  date: string | null;
  topics: string[];
  pageUrl: string | null;
  speakers: Array<{ id: string; name: string; title: string | null; organisation: string | null; role: string; personId: string | null; accountId: string | null }>;
};

const sessionSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  track: z.string().nullable(),
  session_date: z.string().nullable(),
  topics: z.array(z.string()),
  source_item: z.object({ url: z.string().nullable() }).nullable(),
  event_session_speaker: z.array(
    z.object({ id: z.uuid(), full_name: z.string(), title: z.string().nullable(), organisation: z.string().nullable(), role: z.string(), person_id: z.uuid().nullable(), account_id: z.uuid().nullable(), review_status: z.string() }),
  ),
});

/** The edition's drone sessions (not undone), by date then title; speakers: chairs and moderators first. RLS applies. */
export async function getEditionSessions(editionId: string): Promise<DroneSession[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_session")
    .select("id, title, track, session_date, topics, source_item:source_item_id(url), event_session_speaker(id, full_name, title, organisation, role, person_id, account_id, review_status)")
    .eq("edition_id", editionId)
    .neq("review_status", "undone")
    .limit(200);
  if (error) throw new Error(`drone sessions: ${error.message}`);
  const order: Record<string, number> = { chair: 0, moderator: 1, speaker: 2, panellist: 3 };
  return z
    .array(sessionSchema)
    .parse(data ?? [])
    .map((s) => ({
      id: s.id,
      title: s.title,
      track: s.track,
      date: s.session_date,
      topics: s.topics,
      pageUrl: s.source_item?.url && /^https?:\/\//.test(s.source_item.url) ? s.source_item.url : null,
      speakers: s.event_session_speaker
        .filter((p) => p.review_status !== "undone")
        .sort((a, b) => (order[a.role] ?? 9) - (order[b.role] ?? 9) || a.full_name.localeCompare(b.full_name))
        .map((p) => ({ id: p.id, name: p.full_name, title: p.title, organisation: p.organisation, role: p.role, personId: p.person_id, accountId: p.account_id })),
    }))
    .sort((a, b) => (a.date ?? "9999").localeCompare(b.date ?? "9999") || a.title.localeCompare(b.title));
}

/** S-local-108: the edition's programme check (no row = not checked). RLS applies. */
export type AgendaCheck = { published: boolean; droneSessions: number | null; pageUrl: string | null; checkedAt: string };

export async function getEditionAgendaCheck(editionId: string): Promise<AgendaCheck | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_agenda_check")
    .select("published, drone_sessions, checked_at, source_item:source_item_id(url)")
    .eq("edition_id", editionId)
    .maybeSingle();
  if (error) throw new Error(`programme check: ${error.message}`);
  if (!data) return null;
  const r = z
    .object({ published: z.boolean(), drone_sessions: z.number().int().nullable(), checked_at: z.string(), source_item: z.object({ url: z.string().nullable() }).nullable() })
    .parse(data);
  return { published: r.published, droneSessions: r.drone_sessions, pageUrl: r.source_item?.url && /^https?:\/\//.test(r.source_item.url) ? r.source_item.url : null, checkedAt: r.checked_at };
}

/** S-local-108: how the series' cadence is proven (null = the create-time default, not proven). RLS applies. */
export type CadenceProof = { basis: "words" | "editions"; words: string; pageUrl: string | null };

export async function getSeriesCadenceProof(seriesId: string): Promise<CadenceProof | null> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_series")
    .select("cadence_basis, cadence_words, source_item:cadence_source_item_id(url)")
    .eq("id", seriesId)
    .maybeSingle();
  if (error) throw new Error(`cadence proof: ${error.message}`);
  const r = z
    .object({ cadence_basis: z.enum(["words", "editions"]).nullable(), cadence_words: z.string().nullable(), source_item: z.object({ url: z.string().nullable() }).nullable() })
    .nullable()
    .parse(data);
  if (!r?.cadence_basis) return null;
  return { basis: r.cadence_basis, words: r.cadence_words ?? "", pageUrl: r.source_item?.url && /^https?:\/\//.test(r.source_item.url) ? r.source_item.url : null };
}
