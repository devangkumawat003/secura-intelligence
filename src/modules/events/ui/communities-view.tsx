import { DataTable, PageHeader, Stack, kitStyles as k } from "@/shared/kit";
import { EVENT_WORDS as W } from "@/shared/ui/words";
import type { CommunityReachRow } from "../server/reach";

const n = (v: number) => <span className={k.num}>{v.toLocaleString("en-GB")}</span>;

/** /events/communities: communities ranked by who of ours belongs to them (plain counts). */
export function CommunitiesView({ communities }: { communities: CommunityReachRow[] }) {
  return (
    <Stack gap={5}>
      <PageHeader title={W.tabs.communities} />
      <DataTable<CommunityReachRow>
        caption={W.tabs.communities}
        rows={communities}
        rowKey={(r) => r.communityId}
        empty={<p className={k.muted}>{W.emptyCommunities}</p>}
        howToRead={[
          { term: W.columns.community, text: "The community; opens its own website when one is saved. Every count covers current members only; the account counts go through each member's current job." },
          { term: `${W.columns.champions} (${W.columns.tier1})`, text: "Members whose contact status is Champion; the number in brackets is how many of them work at Tier 1 accounts. The table is sorted by Tier 1 champions, then champions, MQLs and target accounts." },
          { term: W.columns.leads, text: "Accounts with an open MQL that have a member here." },
          { term: W.columns.customers, text: "Live customers in the CRM that have a member here." },
          { term: W.columns.targetAccounts, text: "Tier 1 and Tier 2 accounts that have a member here." },
          { term: W.columns.members, text: "Current members, each counted once." },
        ]}
        columns={[
          {
            key: "name",
            header: W.columns.community,
            cell: (r) =>
              r.url ? (
                <a href={r.url} target="_blank" rel="noreferrer noopener">
                  {r.name}
                </a>
              ) : (
                r.name
              ),
          },
          { key: "champions", header: `${W.columns.champions} (${W.columns.tier1})`, align: "right", cell: (r) => <span className={k.num}>{`${r.champions} (${r.tier1Champions})`}</span> },
          { key: "leads", header: W.columns.leads, align: "right", cell: (r) => n(r.leads) },
          { key: "customers", header: W.columns.customers, align: "right", cell: (r) => n(r.customers) },
          { key: "targets", header: W.columns.targetAccounts, align: "right", cell: (r) => n(r.targetAccounts) },
          { key: "members", header: W.columns.members, align: "right", cell: (r) => n(r.people) },
        ]}
      />
    </Stack>
  );
}
