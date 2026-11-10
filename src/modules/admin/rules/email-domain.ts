/**
 * NFR-9: sign-in is restricted to the company domain.
 * Mirrors public.guard_auth_user_domain() in the P1 migration.
 */
export function isAllowedEmail(
  email: string | null | undefined,
  allowedDomain: string,
): boolean {
  if (!email) return false;
  const at = email.lastIndexOf("@");
  if (at <= 0 || at === email.length - 1) return false;
  const domain = email.slice(at + 1).trim().toLowerCase();
  return domain === allowedDomain.trim().toLowerCase();
}
