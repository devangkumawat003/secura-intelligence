import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/shared/supabase/server";
import type { Role } from "@/shared/auth/roles";
import { isRole } from "@/shared/auth/roles";

export type SessionUser = {
  id: string;
  email: string | null;
  /** Role from the JWT (custom access token hook). Null if the hook is off. */
  tokenRole: Role | null;
};

/**
 * Data Access Layer entry: the verified signed-in user, or a redirect to
 * /sign-in. Reads cookies, so call it only inside a <Suspense> boundary.
 * React cache(): one claims check per request (a dashboard load called it ~20 times).
 */
export const requireUser = cache(async (): Promise<SessionUser> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/sign-in");
  }

  const tokenRole = claims.user_role;
  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    tokenRole: isRole(tokenRole) ? tokenRole : null,
  };
});
