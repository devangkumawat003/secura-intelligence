import "server-only";
import { getAccountCore } from "@/modules/accounts/server";
import { getSavedPage } from "@/modules/evidence/server";
import { isCrmAddress } from "../rules/no-crm";
import type { PageContext } from "../rules/page-context";

/** One line for the model about where the person is ("You are looking at: Politiet (NO) …"). Never fails the turn. */
export async function contextLine(ctx: PageContext): Promise<string> {
  try {
    if (ctx.accountId) {
      const a = await getAccountCore(ctx.accountId);
      if (a.status === "found") {
        const c = a.account;
        const parts = [
          `${c.name}${c.nativeName && c.nativeName !== c.name ? ` (${c.nativeName})` : ""}`,
          c.countryCode,
          c.agencyType?.replace(/_/g, " "),
          c.tier ? `Tier ${c.tier}` : "no tier yet",
          `${c.claimCount} accepted fact${c.claimCount === 1 ? "" : "s"}`,
          c.stage ? `stage ${c.stage}` : null,
        ].filter(Boolean);
        return `The person is on ${ctx.screen}: ${parts.join(" · ")} (account id ${c.id}).`;
      }
    }
    if (ctx.itemId) {
      const p = await getSavedPage(ctx.itemId);
      // A CRM record's title and address are CRM data (S-local-82): never in the Researcher's context.
      if (p.status === "ok" && isCrmAddress(p.page.url)) return `The person is on a saved CRM record (page id ${p.page.id}); the Researcher does not read CRM records.`;
      if (p.status === "ok") return `The person is on a saved page: "${p.page.title}" (${p.page.url}, language ${p.page.language ?? "unknown"}, page id ${p.page.id}).`;
    }
  } catch {
    // the context is a hint; the turn goes on without it
  }
  return `The person is on ${ctx.screen} (${ctx.route}).`;
}

/** A short name for the chat's "Looking at" chip: the account or page name, else the screen. */
export async function contextName(ctx: PageContext): Promise<string> {
  try {
    if (ctx.accountId) {
      const a = await getAccountCore(ctx.accountId);
      if (a.status === "found") return `${a.account.name}${a.account.countryCode ? ` (${a.account.countryCode})` : ""}`;
    }
    if (ctx.itemId) {
      const p = await getSavedPage(ctx.itemId);
      if (p.status === "ok") return p.page.title;
    }
  } catch {
    // a label only
  }
  return ctx.screen;
}
