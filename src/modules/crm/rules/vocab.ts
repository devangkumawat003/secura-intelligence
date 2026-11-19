import { z } from "zod";

/**
 * Closed vocabularies of the crm module (P6c, owner decision 8, S-local-10).
 * The DB CHECKs list the same values. Words on screen live here too (plain
 * English, docs/design.md § 7.1b): "Warm path available", "Nearby customer",
 * "Ways in", "Use as way in", "Not useful".
 */

export const LINK_TYPES = [
  "former_colleague",
  "partner_selling",
  "crm_contact",
  "formal_tie",
  "same_community",
  "same_panel",
  "same_event",
  "nearby_customer",
] as const;
export type LinkType = (typeof LINK_TYPES)[number];

export const PATH_STRENGTHS = ["strong", "medium", "weak", "nearby"] as const;
export type PathStrength = (typeof PATH_STRENGTHS)[number];

export const WARM_PATH_STATUSES = ["suggested", "used", "not_useful", "gone"] as const;
export type WarmPathStatus = (typeof WARM_PATH_STATUSES)[number];

export const CRM_KINDS = ["customer", "partner", "prospect", "contact"] as const;
export type CrmKind = (typeof CRM_KINDS)[number];

export const CRM_STATUSES = ["live", "open_deal", "prospect", "inbound", "churned", "lost", "none", "other"] as const;
export type CrmStatus = (typeof CRM_STATUSES)[number];

/** The CRMs we read (S-local-15). Argus is Secura's; FlytForce is FlytBase's sales CRM. */
export const CRM_SYSTEMS = ["argus", "flytforce"] as const;
export type CrmSystem = (typeof CRM_SYSTEMS)[number];
export const CRM_SYSTEM_WORDS = { argus: "Argus", flytforce: "FlytForce" } as const satisfies Record<CrmSystem, string>;
/** `suppression.source` of a CRM's customer / open-deal / other-CRM rows (9.9). */
export const suppressionSourceFor = (system: CrmSystem) => `crm:${system}` as const;
/** `job_switch.job` / `job_run.job` of a CRM's sync. */
export const jobFor = (system: CrmSystem) => `crm_sync_${system}` as const;

/** `v_dfr_account_profile.way_in`: what the list column and the chip show. */
export const WAY_INS = ["set", "warm", "nearby"] as const;
export type WayIn = (typeof WAY_INS)[number];


// ---------------------------------------------------------------------------
// Rule params (rule_version `warm_path_weights`)
// ---------------------------------------------------------------------------

export const warmPathParamsSchema = z.object({
  strength: z.record(z.enum(LINK_TYPES), z.enum(PATH_STRENGTHS)),
  /** A person's job counts only when checked within this many months (FR-CHAMP-6). */
  verifiedMonths: z.number().int().positive(),
  /** CRM statuses that make a customer "live". */
  liveStatuses: z.array(z.enum(CRM_STATUSES)).min(1),
  /** CRM statuses that make a partner count. */
  partnerStatuses: z.array(z.enum(CRM_STATUSES)).min(1),
});
export type WarmPathParams = z.infer<typeof warmPathParamsSchema>;

export const DEFAULT_WARM_PATH_PARAMS: WarmPathParams = {
  strength: {
    former_colleague: "strong",
    partner_selling: "strong",
    crm_contact: "strong",
    formal_tie: "strong",
    same_community: "medium",
    same_panel: "medium",
    same_event: "weak",
    nearby_customer: "nearby",
  },
  verifiedMonths: 12,
  liveStatuses: ["live"],
  partnerStatuses: ["live"],
};

// ---------------------------------------------------------------------------
// Words on screen
// ---------------------------------------------------------------------------

export const WAY_IN_WORDS = {
  set: { label: "Warm introduction set", hint: "A person wrote the warm introduction for this agency." },
  warm: { label: "Warm path available", hint: "Someone who already trusts Secura can introduce us." },
  nearby: { label: "Nearby customer", hint: "A Secura customer in the same region: a peer to mention, nobody to introduce us." },
} as const satisfies Record<WayIn, { label: string; hint: string }>;

export const LINK_TYPE_WORDS = {
  former_colleague: { label: "Worked at a customer", hint: "Someone at this agency used to work at a Secura customer." },
  partner_selling: { label: "Partner already there", hint: "A Secura partner works with this agency." },
  crm_contact: { label: "Already in our CRM", hint: "This person is a contact in Argus." },
  formal_tie: { label: "Linked to a customer", hint: "A formal link (parent body, integrator, case study) with a Secura customer." },
  same_community: { label: "Same group", hint: "Someone here and someone at a customer belong to the same group." },
  same_panel: { label: "Spoke on the same panel", hint: "Someone here and someone at a customer spoke at the same event." },
  same_event: { label: "Same event", hint: "Someone here and someone at a customer were at the same event." },
  nearby_customer: { label: "Nearby customer", hint: "A Secura customer in the same region. A peer to mention, nobody to introduce us." },
} as const satisfies Record<LinkType, { label: string; hint: string }>;

export const STRENGTH_WORDS = {
  strong: { label: "Strong", hint: "A direct, personal link. Ask for an introduction." },
  medium: { label: "Medium", hint: "A shared group or panel. Mention it when you reach out." },
  weak: { label: "Weak", hint: "They were in the same room once. A talking point at best." },
  nearby: { label: "Nearby", hint: "A peer agency nearby uses Secura. A reference to mention, not an introduction." },
} as const satisfies Record<PathStrength, { label: string; hint: string }>;

export const WARM_PATH_STATUS_WORDS = {
  suggested: "Suggested",
  used: "Used as the warm introduction",
  not_useful: "Not useful",
  gone: "No longer found",
} as const satisfies Record<WarmPathStatus, string>;

export const CRM_KIND_WORDS = {
  customer: "Customer",
  partner: "Partner",
  prospect: "Prospect",
  contact: "Contact",
} as const satisfies Record<CrmKind, string>;

export const CRM_STATUS_WORDS = {
  live: "Live customer",
  open_deal: "Open deal",
  prospect: "Prospect (deal at prospect stage)",
  inbound: "Inbound lead",
  churned: "Former customer",
  lost: "Lost",
  none: "No deal",
  other: "Other",
} as const satisfies Record<CrmStatus, string>;

/** Ranking of strengths, strongest first (also the view's order). */
export const STRENGTH_RANK: Record<PathStrength, number> = { strong: 0, medium: 1, weak: 2, nearby: 3 };
