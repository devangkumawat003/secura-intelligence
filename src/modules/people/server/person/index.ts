// Person page (P6a): queries and page panels, re-exported by `@/modules/people/server`.
// Server actions are imported by the client views directly (./actions, "use server").
export { getPersonCore, getPersonEmails, getPersonFacts, getPersonJobs } from "./queries";
export { PersonPagePanel } from "./panels";
export { PersonNotFound, PersonPageSkeleton } from "../../ui/person/skeletons";
export type {
  EmailView,
  JobView,
  OrganisationOption,
  PersonActionResult,
  PersonCore,
  PersonFactView,
  PersonLookup,
} from "./types";
