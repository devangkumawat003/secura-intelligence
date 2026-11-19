import Link from "next/link";
import { Banner, DataTable, EmptyState, Muted, Small, Stack, Tabs, kitStyles as k } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { SectionCard } from "@/shared/ui/section-card";
import { ORIGIN_WORDS, SUGGESTION_WORDS, TENDER_WORDS } from "@/shared/ui/words";
import type { OtherTenderFind, TenderFilters, TenderRow, TendersPage } from "../server/types";
import { TenderBoard } from "./board";
import { TendersFilters } from "./filters";
import { TenderCard } from "./tender-card";
import s from "./tenders.module.css";

/**
 * `/tenders` (owner decision 13; UI/UX audit 2 Nov 2026): Notices · Bids tabs,
 * the Accounts-style filter bar, the Kanban board, Awarded suppliers and the
 * tender AI suggestions. Words: TENDER_WORDS (named conventions only).
 */
const W = TENDER_WORDS;

/** Notices · Bids as tabs, each its own address (route tabs). */
export function TendersTabs({ current }: { current: "notices" | "bids" }) {
  return (
    <div style={{ marginBottom: "var(--s5)" }}>
      <Tabs
        label="Tenders"
        active={current === "bids" ? "/tenders?tab=bids" : "/tenders"}
        items={[
          { label: W.tabs.notices, href: "/tenders" },
          { label: W.tabs.bids, href: "/tenders?tab=bids" },
        ]}
      />
    </div>
  );
}

/** Awarded suppliers over the last 12 months, as a compact table. */
function AwardedSuppliers({ page }: { page: TendersPage }) {
  const { suppliers } = page.insights;
  if (suppliers.length === 0) return null;
  const T = W.supplierTable;
  return (
    <SectionCard title={W.awardedSuppliers} about={W.awardedSuppliersHint} icon={<Icon name="signals" size={16} />}>
      <DataTable
        rows={suppliers.slice(0, 20)}
        rowKey={(r) => r.supplier}
        columns={[
          { key: "supplier", header: T.supplier, cell: (r) => r.supplier },
          { key: "awards", header: T.awards, align: "right", cell: (r) => String(r.wins) },
          { key: "countries", header: T.countries, cell: (r) => r.countries.join(", ") || "—" },
          { key: "tech", header: T.technologies, cell: (r) => r.dockVendors.join(", ") || "—" },
        ]}
        howToRead={[
          { term: T.supplier, text: "A company named as the winner on a contract award notice from the last 12 months, before the filters above. The 20 with the most awards are shown." },
          { term: T.awards, text: "How many awarded tenders name this supplier, most first; a notice and its updates count once." },
          { term: T.countries, text: "The countries of those tenders." },
          { term: T.technologies, text: "Dock makers named in the words of those notices; a dash when none is named." },
        ]}
      />
    </SectionCard>
  );
}

function OtherFinds({ others }: { others: OtherTenderFind[] }) {
  if (others.length === 0) return null;
  return (
    <SectionCard title={W.aiSuggestions} about={W.aiSuggestionsHint}>
      <ul className={k.plainList}>
        {others.slice(0, 50).map((o) => (
          <li key={o.key}>
            <Stack gap={1}>
              <div className={k.row}>
                <Link href={`/pages/${o.sourceItemId}`}>{o.title ?? o.pageTitle ?? W.title}</Link>
                <Small>{SUGGESTION_WORDS.status[o.status as keyof typeof SUGGESTION_WORDS.status] ?? o.status}</Small>
                <Small>{ORIGIN_WORDS[o.origin as keyof typeof ORIGIN_WORDS] ?? o.origin}</Small>
              </div>
              <Small>
                {[
                  o.accountName ?? (o.pendingName ? `${o.pendingName} · ${W.unmatched}` : null),
                  o.deadline ? W.closingDate(o.deadline) : null,
                  o.portal,
                  o.estimatedValue,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </Small>
              {o.accountId && o.status === "proposed" && (
                <Link className={k.small} href={`/accounts/${o.accountId}/review`}>
                  {W.reviewOnAccount}
                </Link>
              )}
            </Stack>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

export function TendersView({ page, filters }: { page: TendersPage; filters: TenderFilters }) {
  // One tender opened by its link (`?record=`, owner 18 Nov 2026): just that tender, with a way back to the list.
  if (filters.record) {
    return (
      <div className={k.stack} style={{ gap: "var(--s4)", minWidth: 0 }}>
        <Link href="/tenders">{W.allTenders}</Link>
        {page.rows.length === 0 ? (
          <EmptyState title={W.recordGone} />
        ) : (
          <div style={{ maxWidth: 720 }}>
            {page.rows.map((r) => (
              <TenderCard key={r.id} r={r} canBid={page.canBid} />
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={k.stack} style={{ gap: "var(--s5)", minWidth: 0 }}>
      <TendersFilters page={page} filters={filters} />
      {page.truncated && <Banner>{W.truncated}</Banner>}
      {page.total === 0 ? <EmptyState title={W.emptyTitle}>{W.empty}</EmptyState> : <TenderBoard page={page} filters={filters} />}
      <AwardedSuppliers page={page} />
      <OtherFinds others={page.others} />
    </div>
  );
}

/** Account page › Tenders: the same cards, in a grid. */
export function AccountTendersCard({ rows }: { rows: TenderRow[] }) {
  return (
    <SectionCard title={`${W.title} · ${rows.length}`} about={W.accountCard}>
      {rows.length === 0 ? (
        <Muted>{W.accountEmpty}</Muted>
      ) : (
        <div className={s.grid}>
          {rows.map((r) => (
            <TenderCard key={r.id} r={r} canBid />
          ))}
        </div>
      )}
    </SectionCard>
  );
}
