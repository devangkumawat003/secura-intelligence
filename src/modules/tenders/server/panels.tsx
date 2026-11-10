import "server-only";
import { AccountTendersCard, TendersTabs, TendersView } from "../ui/tenders-view";
import { getAccountTenders, getTendersPage, parseTenderFilters } from "./queries";

type SearchParams = Record<string, string | string[] | undefined>;

/** `/tenders` Notices tab. Render inside <Suspense>. */
export async function TendersPanel({ searchParams }: { searchParams: SearchParams }) {
  const filters = parseTenderFilters(searchParams);
  return <TendersView page={await getTendersPage(filters)} filters={filters} />;
}

/** Notices · Bids switch (no data). */
export function TendersTabsBar({ current }: { current: "notices" | "bids" }) {
  return <TendersTabs current={current} />;
}

/** Account page › Tenders. Render inside <Suspense>. */
export async function AccountTendersPanel({ accountId }: { accountId: string }) {
  const rows = await getAccountTenders(accountId);
  return rows.length ? <AccountTendersCard rows={rows} /> : null;
}
