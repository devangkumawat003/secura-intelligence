// Public entry of the outreach module (S-local-39, V7-8): client-safe rules and the
// Server Actions (a "use server" file is safe to import from client code).
// Server reads and panels live in `@/modules/outreach/server`.
export * from "./rules/before-launch";
export * from "./rules/eu-eea";
export * from "./rules/playbook";
export * from "./rules/schedule";
export * from "./rules/sending-state";
export * from "./rules/vocab";
export {
  saveAudienceAction,
  savePlaybookChoiceAction,
  saveScheduleAction,
  saveDraftAction,
  savePlaybookVersionAction,
  uploadResourceAction,
  resourceLinkAction,
  recordGdprSignoffAction,
} from "./server/actions";
export type * from "./server/types";
