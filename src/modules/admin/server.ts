// Server-only public entry of the admin module.
import "server-only";

export { getCurrentAppUser, listAppUsers } from "./server/users";
export { AuditLogPanel, CurrentUserPanel, JobsPanel, RuleVersionsPanel } from "./ui/settings-panels";
export { recordHref } from "./server/console";
export { SettingsPageTitle } from "./ui/settings-views";
export { listSavedViews, getSavedView } from "./server/saved-views";
export { SavedViewsMenu } from "./ui/saved-views-menu";
// S-local-36: notifications and watch.
export { isWatching } from "./server/notifications";
export { WatchButton } from "./ui/watch-button";
export { WatchToggle } from "./ui/watch-toggle";
export { SettingsFrameKit } from "./ui/settings-nav-kit"; // V7-7
export { SettingsAiView, SettingsMembersView } from "./ui/settings-v7"; // V7-7
export { JobsBoardView, JobsAllAiSwitch } from "./ui/jobs-view"; // V8 Jobs
export { getJobsBoard, type JobsBoard } from "./server/jobs-board"; // read by the Researcher (get_jobs)
export { AutoAcceptSwitchesView } from "./ui/auto-accept-switches"; // V8, owner decision 23
