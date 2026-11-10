import { getAuditPage, getJobsPage, getRuleVersions } from "../server/console";
import { getCurrentAppUser, listAppUsers } from "../server/users";
import { AuditLogView, JobsView, RuleVersionsView } from "./console-views";
import { CurrentUserView, TeamView } from "./settings-views";

/** Your user, your role, and whether the role reaches the JWT (G.6). */
export async function CurrentUserPanel() {
  const { user, tokenRole } = await getCurrentAppUser();
  return <CurrentUserView user={user} tokenRole={tokenRole} />;
}

/** Team list; admins can change roles (4.1, audited). */
export async function TeamPanel() {
  const [{ user: me }, users] = await Promise.all([getCurrentAppUser(), listAppUsers()]);
  return <TeamView users={users} canManage={me?.role === "admin"} />;
}

/** Settings › Audit log (P12). Render inside <Suspense>. */
export async function AuditLogPanel({ searchParams }: { searchParams: Promise<{ page?: string; table?: string; source?: string }> }) {
  return <AuditLogView page={await getAuditPage(await searchParams)} />;
}

/** Settings › Jobs (P12). Render inside <Suspense>. */
export async function JobsPanel() {
  return <JobsView page={await getJobsPage()} />;
}

/** Settings › Rule versions (P12). Render inside <Suspense>. */
export async function RuleVersionsPanel() {
  return <RuleVersionsView rows={await getRuleVersions()} />;
}
