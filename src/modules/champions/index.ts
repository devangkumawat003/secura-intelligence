// Public entry of the champions module. Other modules and routes import only this.
export * from "./rules/vocab";
export {
  canCreateCandidate,
  canTransition,
  CHAMPION_ACTORS,
  type ChampionActor,
  type ProposalOutcome,
  type TransitionResult,
} from "./rules/promotion";
export {
  checkStillInRole,
  DEFAULT_STILL_IN_ROLE_PARAMS,
  type StillInRoleParams,
  type StillInRoleResult,
} from "./rules/still-in-role";
export {
  CHAMPION_GROUP_BYS,
  groupChampionRows,
  type ChampionGroupBy,
  type ChampionRowGroup,
  type GroupableChampionRow,
} from "./rules/group";
export {
  contactStatusWord,
  emailStateWord,
  roleLastConfirmedWord,
  contactStatusLine,
  type ContactView,
} from "./rules/contacts";
export {
  groupOrgUnits,
  orgUnitOf,
  placeKeys,
  ORG_FUNCTION_WORDS,
  type OrgChart,
  type OrgContact,
  type OrgFunction,
  type OrgUnit,
  type OrgUnitGroup,
} from "./rules/org-units";
