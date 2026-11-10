// Client-safe public entry of the admin module.
// Server-only queries and panels live in ./server.ts (`@/modules/admin/server`).
export { isAllowedEmail } from "./rules/email-domain";
export type { AppUser, CurrentAppUser } from "./server/users";
