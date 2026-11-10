/** View models for events and communities. Plain, serialisable, client-safe. */
import type { AppearanceRole, CommunityType } from "../rules/vocab";

export type AppearanceView = {
  id: string;
  title: string;
  placeAndDate: string | null;
  role: AppearanceRole;
  topic: string | null;
  proofClaimId: string | null;
};

export type MembershipView = {
  id: string;
  communityName: string;
  communityType: CommunityType | null;
  role: string | null;
  period: string | null;
  proofClaimId: string | null;
};

/** A fact about the person that can be used as proof (id + its sentence). */
export type ProofFactOption = { id: string; sentence: string };

export type EditionOption = { id: string; name: string; detail: string | null };
export type CommunityOption = { id: string; name: string; detail: string | null };

export type EventsActionResult = { ok: true; message: string } | { ok: false; message: string };
