import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { editionTitle } from "../rules/format";
import { APPEARANCE_ROLES, PRESENCE_ROLES } from "../rules/vocab";
import { check, englishNames, readAll } from "./v7-queries";

// S-local-63: event rows written by research and not yet kept or undone ("Pending review").

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type PendingEventRow = {
  kind: "appearance" | "presence";
  id: string;
  editionId: string;
  editionTitle: string;
  role: string;
  personId: string | null;
  personName: string | null;
  accountId: string | null;
  accountName: string | null;
  sourceItemId: string | null;
  words: string | null;
};

const appearanceSchema = z.object({
  id: z.uuid(),
  edition_id: z.uuid(),
  role: z.enum(APPEARANCE_ROLES),
  person_id: z.uuid(),
  source_item_id: z.uuid().nullable(),
  words: z.string().nullable(),
  person: z.object({ full_name: z.string() }).nullable(),
});
const presenceSchema = z.object({
  id: z.uuid(),
  edition_id: z.uuid(),
  role: z.enum(PRESENCE_ROLES),
  account_id: z.uuid(),
  source_item_id: z.uuid(),
  words: z.string(),
  account: z.object({ canonical_name: z.string() }).nullable(),
});
const APPEARANCE_COLUMNS = "id, edition_id, role, person_id, source_item_id, words, person:person_id(full_name)";
const PRESENCE_COLUMNS = "id, edition_id, role, account_id, source_item_id, words, account:account_id(canonical_name)";

async function editionTitles(supabase: Supabase, ids: string[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const want = [...new Set(ids)];
  for (let i = 0; i < want.length; i += 100) {
    const r = check(await supabase.from("event_edition").select("id, edition_label, series:series_id(name)").in("id", want.slice(i, i + 100)), "events");
    const rows = z.array(z.object({ id: z.uuid(), edition_label: z.string(), series: z.object({ name: z.string() }).nullable() })).parse(r.data ?? []);
    const english = await englishNames(rows.map((e) => e.series?.name ?? ""));
    for (const e of rows) {
      const original = e.series?.name ?? "";
      out.set(e.id, editionTitle(english.get(original) ?? original, e.edition_label, original));
    }
  }
  return out;
}

function toRows(apps: z.infer<typeof appearanceSchema>[], pres: z.infer<typeof presenceSchema>[], titles: Map<string, string>): PendingEventRow[] {
  return [
    ...apps.map((a) => ({
      kind: "appearance" as const,
      id: a.id,
      editionId: a.edition_id,
      editionTitle: titles.get(a.edition_id) ?? "",
      role: a.role,
      personId: a.person_id,
      personName: a.person?.full_name ?? null,
      accountId: null,
      accountName: null,
      sourceItemId: a.source_item_id,
      words: a.words,
    })),
    ...pres.map((p) => ({
      kind: "presence" as const,
      id: p.id,
      editionId: p.edition_id,
      editionTitle: titles.get(p.edition_id) ?? "",
      role: p.role,
      personId: null,
      personName: null,
      accountId: p.account_id,
      accountName: p.account?.canonical_name ?? null,
      sourceItemId: p.source_item_id,
      words: p.words,
    })),
  ].sort((x, y) => x.editionTitle.localeCompare(y.editionTitle) || (x.personName ?? x.accountName ?? "").localeCompare(y.personName ?? y.accountName ?? ""));
}

/** Rows pending review at one edition (the edition page's Pending review card and Keep all). */
export async function getEditionPendingRows(editionId: string): Promise<PendingEventRow[]> {
  await requireUser();
  const supabase = await createClient();
  const [apps, pres] = await Promise.all([
    readAll((f, t) => supabase.from("event_appearance").select(APPEARANCE_COLUMNS).eq("edition_id", editionId).eq("review_status", "pending").order("id").range(f, t), appearanceSchema, "pending appearances"),
    readAll((f, t) => supabase.from("event_presence").select(PRESENCE_COLUMNS).eq("edition_id", editionId).eq("review_status", "pending").order("id").range(f, t), presenceSchema, "pending presences"),
  ]);
  return toRows(apps, pres, await editionTitles(supabase, [editionId]));
}

/** Rows pending review for one account: its own presences and the appearances of people in a current job there. */
export async function getAccountPendingRows(accountId: string): Promise<PendingEventRow[]> {
  await requireUser();
  const supabase = await createClient();
  const jobs = check(await supabase.from("employment").select("person_id").eq("account_id", accountId).is("end_date", null).limit(1000), "jobs");
  const people = [...new Set(z.array(z.object({ person_id: z.uuid() })).parse(jobs.data ?? []).map((j) => j.person_id))];
  const apps: z.infer<typeof appearanceSchema>[] = [];
  for (let i = 0; i < people.length; i += 150) {
    const chunk = people.slice(i, i + 150);
    apps.push(...(await readAll((f, t) => supabase.from("event_appearance").select(APPEARANCE_COLUMNS).in("person_id", chunk).eq("review_status", "pending").order("id").range(f, t), appearanceSchema, "pending appearances")));
  }
  const pres = await readAll((f, t) => supabase.from("event_presence").select(PRESENCE_COLUMNS).eq("account_id", accountId).eq("review_status", "pending").order("id").range(f, t), presenceSchema, "pending presences");
  return toRows(apps, pres, await editionTitles(supabase, [...apps, ...pres].map((r) => r.edition_id)));
}

export type EditionPendingCount = { editionId: string; title: string; pending: number };

/** Review queue › Events: editions with rows pending review, most first. */
export async function listEditionsWithPendingRows(scope: string | null = null): Promise<{ rows: EditionPendingCount[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  const edition = z.object({ edition_id: z.uuid() });
  // Scope country (S-local-80): the edition's country, the same filter as review_counts().
  const cols = scope ? "edition_id, event_edition!inner(country_code)" : "edition_id";
  const [apps, pres] = await Promise.all([
    readAll((f, t) => {
      const q = supabase.from("event_appearance").select(cols).eq("review_status", "pending");
      return (scope ? q.eq("event_edition.country_code", scope) : q).order("id").range(f, t);
    }, edition, "pending appearances"),
    readAll((f, t) => {
      const q = supabase.from("event_presence").select(cols).eq("review_status", "pending");
      return (scope ? q.eq("event_edition.country_code", scope) : q).order("id").range(f, t);
    }, edition, "pending presences"),
  ]);
  const counts = new Map<string, number>();
  for (const r of [...apps, ...pres]) counts.set(r.edition_id, (counts.get(r.edition_id) ?? 0) + 1);
  const titles = await editionTitles(supabase, [...counts.keys()]);
  const rows = [...counts]
    .map(([editionId, pending]) => ({ editionId, title: titles.get(editionId) ?? "", pending }))
    .sort((a, b) => b.pending - a.pending || a.title.localeCompare(b.title));
  return { rows, total: apps.length + pres.length };
}

/** Count only (Review queue tab badge). Two head counts, no rows. */
export async function countPendingEventRows(): Promise<number> {
  await requireUser();
  const supabase = await createClient();
  const [a, p] = await Promise.all([
    supabase.from("event_appearance").select("id", { count: "exact", head: true }).eq("review_status", "pending"),
    supabase.from("event_presence").select("id", { count: "exact", head: true }).eq("review_status", "pending"),
  ]);
  check(a, "pending appearances");
  check(p, "pending presences");
  return (a.count ?? 0) + (p.count ?? 0);
}
