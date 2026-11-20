import "server-only";
import { cache } from "react";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { editionDate, editionTitle, membershipPeriod, placeAndDate } from "../rules/format";
import { APPEARANCE_ROLES, COMMUNITY_TYPES } from "../rules/vocab";
import type { AppearanceView, MembershipView } from "./types";
import { englishNames } from "./v7-queries";

// Read-only queries for a person's events and communities (P6a). Each checks
// the session first and Zod-parses what the database returns.

const appearanceRowSchema = z.object({
  id: z.uuid(),
  role: z.enum(APPEARANCE_ROLES),
  topic: z.string().nullable(),
  evidence_claim_id: z.uuid().nullable(),
  event_edition: z.object({
    edition_label: z.string(),
    city: z.string().nullable(),
    start_date: z.string().nullable(),
    date_precision: z.string().nullable(),
    year: z.number().int().nullable(),
    event_series: z.object({ name: z.string() }),
  }),
});

/** The person's event appearances, newest event first (≤ 200). */
export const getPersonAppearances = cache(async (personId: string): Promise<AppearanceView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_appearance")
    .select(
      "id, role, topic, evidence_claim_id, event_edition(edition_label, city, start_date, date_precision, year, event_series(name))",
    )
    .eq("person_id", personId)
    .neq("review_status", "undone")
    .limit(200);
  if (error) throw new Error("Could not load events. Try again.");
  const rows = z.array(appearanceRowSchema).parse(data);
  // Owner, 19 Nov 2026: English event names always (S-local-70 cache); the label's original name is swapped too.
  const en = await englishNames(rows.map((r) => r.event_edition.event_series.name));
  const sortKey = (r: z.infer<typeof appearanceRowSchema>) =>
    r.event_edition.start_date ?? (r.event_edition.year ? `${r.event_edition.year}` : "");
  return [...rows]
    .sort((a, b) => sortKey(b).localeCompare(sortKey(a)))
    .map((r) => {
      const ed = r.event_edition;
      return {
        id: r.id,
        title: editionTitle(en.get(ed.event_series.name) ?? ed.event_series.name, ed.edition_label, ed.event_series.name),
        placeAndDate: placeAndDate(ed.city, editionDate(ed.start_date, ed.date_precision, ed.year)),
        role: r.role,
        topic: r.topic,
        proofClaimId: r.evidence_claim_id,
      };
    });
});

const membershipRowSchema = z.object({
  id: z.uuid(),
  role: z.string().nullable(),
  since: z.string().nullable(),
  until: z.string().nullable(),
  evidence_claim_id: z.uuid().nullable(),
  community: z.object({ name: z.string(), community_type: z.enum(COMMUNITY_TYPES).nullable().catch(null) }),
});

/** The person's community memberships, current first (≤ 200). */
export const getPersonMemberships = cache(async (personId: string): Promise<MembershipView[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("community_membership")
    .select("id, role, since, until, evidence_claim_id, community(name, community_type)")
    .eq("person_id", personId)
    .order("until", { ascending: false, nullsFirst: true })
    .order("since", { ascending: false, nullsFirst: false })
    .limit(200);
  if (error) throw new Error("Could not load communities. Try again.");
  return z
    .array(membershipRowSchema)
    .parse(data)
    .map((r) => ({
      id: r.id,
      communityName: r.community.name,
      communityType: r.community.community_type,
      role: r.role,
      period: membershipPeriod(r.since, r.until),
      proofClaimId: r.evidence_claim_id,
    }));
});
