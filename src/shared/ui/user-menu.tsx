import { requireUser } from "@/shared/auth/session";
import { signOut } from "@/shared/auth/actions";
import { UserMenuView } from "./user-menu-view";

/** Signed-in email + sign out. Reads the session: render inside <Suspense>. */
export async function UserMenu() {
  const user = await requireUser();
  return <UserMenuView email={user.email} signOutAction={signOut} />;
}
