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
