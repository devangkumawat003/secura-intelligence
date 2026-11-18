// Client-safe public entry of the admin module.
// Server-only queries and panels live in ./server.ts (`@/modules/admin/server`).
export { isAllowedEmail } from "./rules/email-domain";
export type { AppUser, CurrentAppUser } from "./server/users";
// S-local-37 saved views: rules, the Server Actions and the client menu (no server-only imports).
export { cleanFilters, viewHref, SAVED_VIEW_PAGES, type SavedViewItem, type SavedViewPage, type SavedViewFilters } from "./rules/saved-view";
export { saveViewAction, deleteViewAction } from "./server/saved-view-actions";
export { SavedViewsMenu } from "./ui/saved-views-menu";
// S-local-36: watch Server Action and client leaves.
export { setWatchAction } from "./server/notification-actions";
export { WatchToggle } from "./ui/watch-toggle";
