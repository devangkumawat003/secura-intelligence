/** Roles from PRD 4.1 ("lead" renamed "approver", owner decision 29 Oct 2026); must match app_user.role CHECK. */
export const ROLES = ["member", "approver", "admin"] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}
