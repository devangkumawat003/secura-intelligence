/**
 * Where the person is when they ask (owner: "a panel on every page that knows
 * the account or page you are on"). From the path only; pure.
 */
export type PageContext = { route: string; accountId: string | null; itemId: string | null; leadId: string | null; screen: string };

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const SCREENS: [RegExp, string][] = [
  [new RegExp(`^/accounts/${UUID}/review`, "i"), "the account's review"],
  [new RegExp(`^/accounts/${UUID}`, "i"), "an account"],
  [new RegExp(`^/pages/${UUID}`, "i"), "a saved page"],
  [new RegExp(`^/leads/${UUID}`, "i"), "a lead"],
  [/^\/accounts/, "the accounts list"],
  [/^\/inbox/, "the Inbox"],
  [/^\/leads/, "the leads list"],
  [/^\/researcher/, "the Researcher"],
  [/^\/research/, "Research"],
  [/^\/todo/, "Manual steps"],
  [/^\/pages/, "saved pages"],
  [/^\/briefs/, "briefs"],
];

export function pageContext(pathname: string | null | undefined): PageContext {
  const route = (pathname ?? "/").split(/[?#]/)[0] || "/";
  const id = (prefix: string) => new RegExp(`^/${prefix}/(${UUID})`, "i").exec(route)?.[1]?.toLowerCase() ?? null;
  return {
    route,
    accountId: id("accounts"),
    itemId: id("pages"),
    leadId: id("leads"),
    screen: SCREENS.find(([re]) => re.test(route))?.[1] ?? "the app",
  };
}
