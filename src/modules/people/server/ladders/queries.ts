import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { LADDER_STATUSES, SENIORITY_LEVELS } from "../../rules";
import type { LadderView } from "./types";

const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const REGION = new Intl.DisplayNames(["en"], { type: "region" });

function formatDay(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : DAY.format(d);
}

export function countryLabel(code: string): string {
  try {
    return REGION.of(code) ?? code;
  } catch {
    return code;
  }
}

const ladderRowSchema = z.object({
  id: z.uuid(),
  country_code: z.string(),
  agency_type: z.string().nullable(),
  name: z.string(),
  status: z.enum(LADDER_STATUSES),
  sources: z.array(z.string()),
  notes: z.string().nullable(),
  drafted_via: z.string(),
  approved_at: z.string().nullable(),
  updated_at: z.string(),
  rank_ladder_step: z.array(
    z.object({
      id: z.uuid(),
      sort_order: z.number(),
      rank_title: z.string(),
      rank_title_en: z.string().nullable(),
      aliases: z.array(z.string()),
      level: z.enum(SENIORITY_LEVELS),
    }),
  ),
});

const STATUS_ORDER = { approved: 0, draft: 1, retired: 2 } as const;

/** Every rank list (≤ 500), by country, approved first, with its ranks in order. */
export async function listLadders(): Promise<LadderView[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rank_ladder")
    .select(
      "id, country_code, agency_type, name, status, sources, notes, drafted_via, approved_at, updated_at, rank_ladder_step(id, sort_order, rank_title, rank_title_en, aliases, level)",
    )
    .order("country_code")
    .order("updated_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`Could not load rank lists: ${error.message}`);

  return z
    .array(ladderRowSchema)
    .parse(data)
    .map<LadderView>((l) => ({
      id: l.id,
      countryCode: l.country_code,
      countryName: countryLabel(l.country_code),
      agencyType: l.agency_type,
      name: l.name,
      status: l.status,
      sources: l.sources,
      notes: l.notes,
      approvedOn: formatDay(l.approved_at),
      updatedOn: formatDay(l.updated_at) ?? "",
      steps: [...l.rank_ladder_step]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((s) => ({ id: s.id, rankTitle: s.rank_title, rankTitleEn: s.rank_title_en, aliases: s.aliases, level: s.level })),
    }))
    .sort(
      (a, b) =>
        a.countryName.localeCompare(b.countryName) ||
        STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
        (a.agencyType ?? "").localeCompare(b.agencyType ?? ""),
    );
}
