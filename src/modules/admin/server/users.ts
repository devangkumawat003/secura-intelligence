import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { ROLES } from "@/shared/auth/roles";
import { createClient } from "@/shared/supabase/server";

const appUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  display_name: z.string().nullable(),
  role: z.enum(ROLES),
  region: z.string().nullable(),
  active: z.boolean(),
});
export type AppUser = z.infer<typeof appUserSchema>;

const COLUMNS = "id, email, display_name, role, region, active";

export type CurrentAppUser = {
  user: AppUser | null;
  /** Role in the JWT; null means the access token hook is not enabled yet. */
  tokenRole: AppUser["role"] | null;
};

/** The signed-in user's app_user row (read through RLS). */
export async function getCurrentAppUser(): Promise<CurrentAppUser> {
  const session = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("app_user")
    .select(COLUMNS)
    .eq("id", session.id)
    .maybeSingle();
  if (error) throw new Error(`Could not load your user: ${error.message}`);

  return {
    user: data ? appUserSchema.parse(data) : null,
    tokenRole: session.tokenRole,
  };
}

/** Everyone on the team, for owner pickers and Settings. */
export async function listAppUsers(): Promise<AppUser[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("app_user")
    .select(COLUMNS)
    .order("email")
    .limit(200);
  if (error) throw new Error(`Could not load users: ${error.message}`);
  return z.array(appUserSchema).parse(data);
}
