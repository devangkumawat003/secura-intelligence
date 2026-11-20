/** Display labels for the accounts UI (glossary words). */
import type { AgencyType } from "../rules/agency-type";
import type { AccountKind } from "../server/types";

export const KIND_LABELS: Record<AccountKind, string> = {
  agency: "Agency",
  parent_body: "Parent body",
  si: "Systems integrator",
  dsp: "Drone service provider",
  vendor: "Vendor",
  association: "Association",
  enterprise: "Enterprise",
  other: "Other",
};

export const AGENCY_TYPE_LABELS: Record<AgencyType, string> = {
  police_local: "Local police",
  police_national: "National police",
  ministry_of_interior: "Ministry of interior",
  fire: "Fire",
  ministry_of_defence: "Ministry of defence",
  emergency_management: "Emergency management",
  search_and_rescue: "Search and rescue",
  corrections: "Corrections",
  campus_public_safety: "Campus public safety",
  ems: "EMS",
  border_guard: "Border guard",
  coast_guard: "Coast guard",
  customs: "Customs",
  military_police: "Military police",
  port_authority: "Port authority",
  airport_operator: "Airport operator",
  municipality: "Municipality",
  regional_government: "Regional government",
  environment_agency: "Environment agency",
  forestry: "Forestry",
  // S-local-102: private security firms (words from NACE 80.10/80.20, EN 50518, EU 300/2008, UK SIA sectors).
  security_guarding: "Guarding",
  security_monitoring: "Remote monitoring / ARC",
  security_integrator: "Security systems integrator",
  drone_security_operator: "Drone security operator",
  aviation_security: "Aviation security",
  close_protection: "Close protection / event security",
  fire_and_security: "Fire and security systems",
};

export const SIZE_BAND_LABELS: Record<string, string> = {
  unit: "Unit",
  local: "Local",
  regional: "Regional",
  national: "National",
};

export const CLAIM_TYPE_LABELS: Record<string, string> = {
  stage: "Stage",
  tender: "Tender",
  grant: "Grant",
  initiative: "Initiative",
  dock_deployment: "Dock deployment",
  person_role: "Person role",
  appearance: "Appearance",
  membership: "Membership",
  "kundali.statement": "Said in public",
  "kundali.past_work": "Past work",
  "kundali.team": "Team",
  "kundali.network_path": "Warm introductions",
};

/** Relationship label from this account's point of view. */
export function relationshipLabel(relType: string, direction: "out" | "in"): string {
  const out: Record<string, string> = {
    integrator_for: "Integrator for",
    dsp_for: "Drone service provider for",
    uses_vendor: "Uses vendor",
    partner_case_study: "Partner case study with",
    resells_for: "Resells",
    resells_in: "Resells in",
  };
  const inbound: Record<string, string> = {
    integrator_for: "Integrator",
    dsp_for: "Drone service provider",
    uses_vendor: "Customer",
    partner_case_study: "Partner case study with",
    resells_for: "Reseller",
    resells_in: "Reseller",
  };
  return (direction === "out" ? out : inbound)[relType] ?? "Related account"; // never the raw type
}
