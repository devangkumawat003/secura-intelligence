// Server-only public entry of the outreach module (S-local-39, V7-8): reads and page panels.
// Client code imports `@/modules/outreach` (rules + Server Actions).
import "server-only";

export {
  getGdprSignoff,
  listCampaigns,
  getCampaign,
  listPlaybooks,
  getPlaybook,
  listResources,
  audienceContacts,
  audienceAccountIds,
  campaignContacts,
  AUDIENCE_ACCOUNT_CAP,
} from "./server/queries";
export { CampaignsPanel, PlaybooksPanel, ResourcesPanel, ComplianceSettingsPanel } from "./ui/panels";
export { CampaignWizardPanel } from "./ui/wizard";
export { PlaybookEditorPanel } from "./ui/playbook-panel";
