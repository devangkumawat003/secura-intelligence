// Public, client-safe entry of the partners module (S-local-58): vocab and pure rules.
// Server-only queries and page panels live in ./server.ts (`@/modules/partners/server`).
export * from "./rules/vocab";
export { countryCodeFor, decodeEntities, integrationLabelsFromHtml, parseIntegrationLabels, parseWebsitePartners, partnerTypeFromRole, type IntegrationPartner, type WebsiteParse, type WebsitePartner } from "./rules/website";
export { groupByEdition, isUpcoming, nextEdition, researchAppearanceRole, researchEventRoles, type PartnerEdition, type PartnerEventRow, type ResearchRoles } from "./rules/events";
