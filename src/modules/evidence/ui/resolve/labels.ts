/** Plain words for matching names (To do › Match names). Client-safe: type-only imports. */
import type { AccountKind, AgencyType } from "@/modules/accounts";
import type { EventCadence, EventType } from "../../server/resolve/types";

export const ACCOUNT_KIND_LABELS: Record<AccountKind, string> = {
  agency: "Agency",
  parent_body: "Parent body (ministry, region…)",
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
};

export const CADENCE_LABELS: Record<EventCadence, string> = {
  annual: "Every year",
  biennial: "Every two years",
  irregular: "Now and then",
  one_off: "Only once",
};

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  conference: "Conference",
  expo: "Expo",
  webinar: "Webinar",
  roundtable: "Roundtable",
  summit: "Summit",
};

export const MONTH_LABELS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

export const keysOf = <K extends string>(r: Record<K, string>) => Object.keys(r) as K[];
