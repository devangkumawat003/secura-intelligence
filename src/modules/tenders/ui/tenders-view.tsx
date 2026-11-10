"use client";

import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  ClipboardIcon,
  Divider,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  TabItem,
  TabList,
  Tabs,
  Text,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { ORIGIN_WORDS, SUGGESTION_WORDS, TENDER_WORDS } from "@/shared/ui/words";
import type { OtherTenderFind, TenderFilters, TenderRow, TendersPage } from "../server/types";
import { TenderBoard } from "./board";
import { TendersFilters } from "./filters";
import { TenderCard } from "./tender-card";

/**
 * `/tenders` (owner decision 13; UI/UX audit 2 Nov 2026): Notices · Bids tabs,
 * the Accounts-style filter bar, the Kanban board, Awarded suppliers and the
 * tender AI suggestions. Words: TENDER_WORDS (named conventions only).
 */
const W = TENDER_WORDS;

/** Notices · Bids as tabs, each its own address (Blade Tabs; TabNav's indicator spilled past the page edge, smoke 2 Nov 2026). */
export function TendersTabs({ current }: { current: "notices" | "bids" }) {
  const router = useRouter();
  return (
    <Box marginBottom="spacing.5">
      <Tabs value={current} onChange={(v) => router.push(v === "bids" ? "/tenders?tab=bids" : "/tenders")}>
        <TabList>
          <TabItem value="notices">{W.tabs.notices}</TabItem>
          <TabItem value="bids">{W.tabs.bids}</TabItem>
        </TabList>
      </Tabs>
    </Box>
  );
}

/** Awarded suppliers over the last 12 months, as a compact table. */
function AwardedSuppliers({ page }: { page: TendersPage }) {
  const { suppliers } = page.insights;
  if (suppliers.length === 0) return null;
  const T = W.supplierTable;
  return (
    <SectionCard title={W.awardedSuppliers} about={W.awardedSuppliersHint}>
      <Table data={{ nodes: suppliers.slice(0, 20).map((s) => ({ ...s, id: s.supplier })) }} rowDensity="compact">
        {(rows) => (
          <>
            <TableHeader>
              <TableHeaderRow>
                <TableHeaderCell>{T.supplier}</TableHeaderCell>
                <TableHeaderCell>{T.awards}</TableHeaderCell>
                <TableHeaderCell>{T.countries}</TableHeaderCell>
                <TableHeaderCell>{T.technologies}</TableHeaderCell>
              </TableHeaderRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <TableRow key={s.id} item={s}>
                  <TableCell>{s.supplier}</TableCell>
                  <TableCell>{String(s.wins)}</TableCell>
                  <TableCell>{s.countries.join(", ") || "—"}</TableCell>
                  <TableCell>{s.dockVendors.join(", ") || "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </>
        )}
      </Table>
    </SectionCard>
  );
}

function OtherFinds({ others }: { others: OtherTenderFind[] }) {
  if (others.length === 0) return null;
  return (
    <SectionCard title={W.aiSuggestions} about={W.aiSuggestionsHint}>
      <Box display="flex" flexDirection="column">
        {others.slice(0, 50).map((o, i) => (
          <Box key={o.key}>
            {i > 0 && <Divider />}
            <Box paddingY="spacing.3" display="flex" flexDirection="column" gap="spacing.1">
              <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                <AppLink href={`/pages/${o.sourceItemId}`}>{o.title ?? o.pageTitle ?? W.title}</AppLink>
                <Badge size="small" color={o.status === "proposed" ? "notice" : "positive"}>
                  {SUGGESTION_WORDS.status[o.status as keyof typeof SUGGESTION_WORDS.status] ?? o.status}
                </Badge>
                <Text size="small" color="surface.text.gray.muted">
                  {ORIGIN_WORDS[o.origin as keyof typeof ORIGIN_WORDS] ?? o.origin}
                </Text>
              </Box>
              <Text size="small">
                {[
                  o.accountName ?? (o.pendingName ? `${o.pendingName} · ${W.unmatched}` : null),
                  o.deadline ? W.closingDate(o.deadline) : null,
                  o.portal,
                  o.estimatedValue,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              {o.accountId && o.status === "proposed" && (
                <AppLink href={`/accounts/${o.accountId}/review`} size="small">
                  {W.reviewOnAccount}
                </AppLink>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}

export function TendersView({ page, filters }: { page: TendersPage; filters: TenderFilters }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5" minWidth="0px">
      <TendersFilters page={page} filters={filters} />
      {page.truncated && <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} description={W.truncated} />}
      {page.total === 0 ? <EmptyState asset={<EmptyStateIcon icon={ClipboardIcon} />} title={W.emptyTitle} description={W.empty} /> : <TenderBoard page={page} filters={filters} />}
      <AwardedSuppliers page={page} />
      <OtherFinds others={page.others} />
    </Box>
  );
}

/** Account page › Tenders: the same cards, in a grid. */
export function AccountTendersCard({ rows }: { rows: TenderRow[] }) {
  return (
    <SectionCard title={`${W.title} · ${rows.length}`} about={W.accountCard}>
      {rows.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {W.accountEmpty}
        </Text>
      ) : (
        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(260px, 1fr))" gap="spacing.4">
          {rows.map((r) => (
            <TenderCard key={r.id} r={r} canBid />
          ))}
        </Box>
      )}
    </SectionCard>
  );
}
