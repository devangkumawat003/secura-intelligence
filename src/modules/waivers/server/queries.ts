import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { sectionTitle, typeTags, type WaiverTypeTag } from "../rules/sections";

/**
 * `/waivers` (P9d): Certificates of Waiver from v_waiver_list (public-safety
 * operators only, register data parsed by code), newest first, with the
 * insight strip counts. Read only; facts are added by a person.
 */
export const WAIVER_FILTERS = ["all", "issued30", "expiring", "dock", "unmatched", "matched"] as const;
export type WaiverFilter = (typeof WAIVER_FILTERS)[number];
export const WAIVERS_PAGE_SIZE = 100;

export type WaiverRow = {
  id: string;
  sourceItemId: string;
  reference: string | null;
  operator: string;
  accountId: string | null;
  accountName: string | null;
  tier: number | null;
  wayIn: string | null;
  issuedOn: string | null;
  expiresOn: string | null;
  sections: { code: string; title: string }[];
  tags: WaiverTypeTag[];
  docks: { vendor: string; words: string }[];
  expired: boolean;
};
export type WaiversPage = {
  rows: WaiverRow[];
  total: number;
  filter: WaiverFilter;
  insights: { issued30: number; expiring: number; dji: number; competitor: number; unmatched: number; nearCustomer: number };
};

const row = z.object({
  id: z.uuid(),
  source_item_id: z.uuid(),
  reference: z.string().nullable(),
  operator_name: z.string(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  tier: z.number().nullable(),
  way_in: z.string().nullable(),
  issued_on: z.string().nullable(),
  expires_on: z.string().nullable(),
  waiver_sections: z.array(z.string()).nullable(),
  dock_words: z.array(z.object({ vendor: z.string(), words: z.string() }).loose()).nullable().catch([]),
  triage_status: z.string().nullable(),
});
type Row = z.infer<typeof row>;

const day = (d: Date) => d.toISOString().slice(0, 10);

export function waiverInsights(rows: readonly Row[], now: Date): WaiversPage["insights"] {
  const today = day(now);
  const ago30 = day(new Date(now.getTime() - 30 * 86_400_000));
  const in90 = day(new Date(now.getTime() + 90 * 86_400_000));
  return {
    issued30: rows.filter((r) => r.issued_on && r.issued_on >= ago30).length,
    expiring: rows.filter((r) => r.expires_on && r.expires_on >= today && r.expires_on <= in90).length,
    dji: rows.filter((r) => (r.dock_words ?? []).some((d) => d.vendor === "DJI")).length,
    competitor: rows.filter((r) => (r.dock_words ?? []).some((d) => d.vendor !== "DJI")).length,
    unmatched: rows.filter((r) => !r.account_id).length,
    nearCustomer: rows.filter((r) => r.way_in === "warm" || r.way_in === "nearby" || r.way_in === "set").length,
  };
}

const COLUMNS = "id, source_item_id, reference, operator_name, account_id, account_name, tier, way_in, issued_on, expires_on, waiver_sections, dock_words, triage_status";

export async function getWaiversPage(input: { filter?: string; page?: string }): Promise<WaiversPage> {
  await requireUser();
  const filter = (WAIVER_FILTERS as readonly string[]).includes(input.filter ?? "") ? (input.filter as WaiverFilter) : "all";
  const page = Math.max(1, Number(input.page) || 1);
  const supabase = await createClient();
  const now = new Date();
  // Insights over everything not dismissed (≤ 1000 rows: the public-safety subset of the FAA list).
  const all = await supabase.from("v_waiver_list").select(COLUMNS).neq("triage_status", "dismissed").order("issued_on", { ascending: false, nullsFirst: false }).limit(1000);
  if (all.error) throw new Error(`Could not load the waivers: ${all.error.message}`);
  const rows = z.array(row).parse(all.data ?? []).filter((r) => r.triage_status !== "dismissed");
  const today = day(now);
  const ago30 = day(new Date(now.getTime() - 30 * 86_400_000));
  const in90 = day(new Date(now.getTime() + 90 * 86_400_000));
  const shown = rows.filter((r) => {
    switch (filter) {
      case "issued30":
        return !!r.issued_on && r.issued_on >= ago30;
      case "expiring":
        return !!r.expires_on && r.expires_on >= today && r.expires_on <= in90;
      case "dock":
        return (r.dock_words ?? []).length > 0;
      case "unmatched":
        return !r.account_id;
      case "matched":
        return !!r.account_id;
      default:
        return true;
    }
  });
  const from = (page - 1) * WAIVERS_PAGE_SIZE;
  return {
    filter,
    total: shown.length,
    insights: waiverInsights(rows, now),
    rows: shown.slice(from, from + WAIVERS_PAGE_SIZE).map((r) => ({
      id: r.id,
      sourceItemId: r.source_item_id,
      reference: r.reference,
      operator: r.operator_name,
      accountId: r.account_id,
      accountName: r.account_name,
      tier: r.tier,
      wayIn: r.way_in,
      issuedOn: r.issued_on,
      expiresOn: r.expires_on,
      sections: (r.waiver_sections ?? []).map((code) => ({ code, title: sectionTitle(code) })),
      tags: typeTags(r.waiver_sections ?? []),
      docks: (r.dock_words ?? []).map((d) => ({ vendor: d.vendor, words: d.words })),
      expired: !!r.expires_on && r.expires_on < today,
    })),
  };
}

/** Researcher: the waivers in short lines. */
export async function summarizeWaivers(filter: WaiverFilter = "all"): Promise<{ summary: string; count: number }> {
  const p = await getWaiversPage({ filter });
  const line = (r: WaiverRow) =>
    `${r.operator}${r.accountName ? ` (account: ${r.accountName})` : " (unmatched)"}: ${r.reference ?? "waiver"}, ${r.sections.map((s) => s.title).join("; ") || "sections not listed"}, issued ${r.issuedOn ?? "?"}, expires ${r.expiresOn ?? "?"}${r.docks.length ? `, names ${r.docks.map((d) => d.vendor).join(", ")}` : ""}`;
  return { summary: p.rows.length ? p.rows.slice(0, 30).map(line).join("\n") : "No waivers saved yet.", count: p.total };
}
