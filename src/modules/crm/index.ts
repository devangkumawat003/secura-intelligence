// Client-safe public entry of the crm module (P6c): rules, vocab, types, the chip.
// Server-only queries, actions and panels live in ./server.ts (`@/modules/crm/server`).
export {
  CRM_KINDS,
  CRM_KIND_WORDS,
  CRM_STATUSES,
  CRM_STATUS_WORDS,
  CRM_SYSTEMS,
  CRM_SYSTEM_WORDS,
  DEFAULT_WARM_PATH_PARAMS,
  jobFor,
  suppressionSourceFor,
  LINK_TYPES,
  LINK_TYPE_WORDS,
  PATH_STRENGTHS,
  STRENGTH_RANK,
  STRENGTH_WORDS,
  WARM_PATH_STATUSES,
  WARM_PATH_STATUS_WORDS,
  WAY_INS,
  WAY_IN_WORDS,
  warmPathParamsSchema,
  type CrmKind,
  type CrmStatus,
  type CrmSystem,
  type LinkType,
  type PathStrength,
  type WarmPathParams,
  type WarmPathStatus,
  type WayIn,
} from "./rules/vocab";
export {
  bestStrength,
  checkedRecently,
  suggestWarmPaths,
  type WarmPathAccount,
  type WarmPathAppearance,
  type WarmPathCrmAccount,
  type WarmPathCrmContact,
  type WarmPathEvidence,
  type WarmPathInput,
  type WarmPathJob,
  type WarmPathMembership,
  type WarmPathRelationship,
  type WarmPathSuggestion,
} from "./rules/warm-paths";
export {
  companyFromArgus,
  contactFromArgus,
  crmCompanySchema,
  crmContactSchema,
  crmFixtureSchema,
  normaliseCountry,
  normaliseDomain,
  type CrmCompany,
  type CrmContact,
} from "./rules/argus-map";
export {
  SUPPRESS_POLICIES,
  SUPPRESS_POLICY_WORDS,
  suppressPolicySchema,
  suppressionReasonFor,
  type CrmSuppressionReason,
  type SuppressPolicy,
} from "./rules/suppression-policy";
export {
  FLYTFORCE_STAGE_MAP,
  companyFromFlytForce,
  contactFromFlytForce,
  dealFromFlytForce,
  inboundCompanyFromLead,
  partnerFromFlytForce,
  statusFromDeals,
} from "./rules/flytforce-map";
export type * from "./server/types";
export { HiddenCrmLine } from "./ui/hidden-crm-line";
export { crmNameKey, crmMatchParamsSchema, DEFAULT_CRM_MATCH_PARAMS, type CrmMatchParams } from "./rules/name-key";
export {
  CRM_RECORD_KINDS,
  CRM_RECORD_TYPES,
  CRM_RECORD_TYPE_WORDS,
  crmRecordAddress,
  scrubContactDetails,
  type CrmRecordKind,
  type CrmRecordType,
} from "./rules/crm-records";
