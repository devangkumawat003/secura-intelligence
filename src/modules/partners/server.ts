import "server-only";
// Server entry of the partners module (S-local-58): queries and page panels.
// Client code must import `@/modules/partners` instead.
export { getEditionPartners, getPartnersByEdition, partnersByEditionWith, getPartner, listPartners, listPriorityPartners, type EditionPartnerRow, type PartnerListRow, type PartnerRecord, type PriorityPartnerSummary } from "./server/queries";
export { PartnerRecordPanel, PartnersListPanel } from "./server/panels";
