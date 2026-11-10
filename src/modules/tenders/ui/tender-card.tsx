"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  ActionListItemIcon,
  ActionListSection,
  Badge,
  Box,
  Button,
  BookmarkIcon,
  Dropdown,
  DropdownIconButton,
  DropdownOverlay,
  ExternalLinkIcon,
  MoreHorizontalIcon,
  Text,
  TrashIcon,
} from "@razorpay/blade/components";
import { createBidAction } from "@/modules/bids";
import { triagePageAction } from "@/modules/collectors";
import { AppLink } from "@/shared/ui/app-link";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { BID_WORDS, TENDER_WORDS } from "@/shared/ui/words";
import { compactMoney } from "../rules/format";
import type { TenderRow } from "../server/types";

/**
 * One tender on the board (P9c audit, 2 Nov 2026; Jira/Linear card anatomy):
 * status in words + "More actions" menu, a two-line left-aligned title (English
 * when translated, the original under it), the buyer on one line, a row of
 * badges, the awarded supplier on one line, and one primary action. Words come
 * from TENDER_WORDS; color never carries meaning alone.
 */
const W = TENDER_WORDS;
const LANE_COLOR = { early: "information", closing_soon: "notice", open: "positive", closed: "neutral", awarded: "primary", cancelled: "neutral" } as const;

const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

function statusWords(r: TenderRow): string | null {
  if (r.daysLeft !== null) return W.closesIn(r.daysLeft);
  if (r.lane === "awarded") return W.awardedOn(formatDate(r.awardedOn));
  if (r.deadlineAt) return W.closingDate(formatDate(r.deadlineAt) ?? "");
  if (r.lane === "open") return W.closingNotStated;
  return null;
}

/** "More actions": Save for later, Dismiss, and View notice for every notice of the procedure. */
function CardMenu({ r }: { r: TenderRow }) {
  const router = useRouter();
  const [, start] = useTransition();
  const triage = (status: "watching" | "dismissed") =>
    start(async () => {
      const res = await triagePageAction({ itemId: r.sourceItemId, status });
      if (res.ok) router.refresh();
    });
  return (
    <Dropdown selectionType="single">
      <DropdownIconButton icon={MoreHorizontalIcon} accessibilityLabel={`${W.moreActions}: ${r.title}`} size="small" />
      <DropdownOverlay>
        <ActionList>
          {[
            <ActionListSection key="notices" title={W.noticesOfProcedure}>
              {r.notices.map((n) => (
                <ActionListItem
                  key={n.id}
                  value={`notice-${n.id}`}
                  title={`${W.viewNotice}${r.notices.length > 1 && n.publishedOn ? ` · ${formatDate(n.publishedOn)}` : ""}`}
                  leading={<ActionListItemIcon icon={ExternalLinkIcon} />}
                  onClick={() => window.open(n.url, "_blank", "noopener")}
                />
              ))}
            </ActionListSection>,
            // Blade's ActionList takes only ActionListItem / ActionListSection children: no fragments, no `false`.
            ...(r.hiddenWhy
              ? []
              : [
                  <ActionListItem key="save" value="save" title={W.saveForLater} leading={<ActionListItemIcon icon={BookmarkIcon} />} onClick={() => triage("watching")} />,
                  <ActionListItem key="dismiss" value="dismiss" title={W.dismiss} intent="negative" leading={<ActionListItemIcon icon={TrashIcon} />} onClick={() => triage("dismissed")} />,
                ]),
          ]}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
}

function BidButton({ tenderId }: { tenderId: string }) {
  const [isPending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1">
      <Button
        size="xsmall"
        variant="secondary"
        isLoading={isPending}
        onClick={() =>
          start(async () => {
            const res = await createBidAction({ tenderId });
            if (res.ok) router.push(`/tenders?tab=bids#bid-${res.id ?? ""}`);
            else setError(res.message);
          })
        }
      >
        {BID_WORDS.bidNoBid}
      </Button>
      {error && (
        <Text size="xsmall" color="feedback.text.negative.intense">
          {error}
        </Text>
      )}
    </Box>
  );
}

/** One line that never wraps (CSS truncation: screen readers still read the full text). */
function OneLine({ children, muted }: { children: string; muted?: boolean }) {
  return (
    <Text size="xsmall" color={muted ? "surface.text.gray.muted" : "surface.text.gray.normal"} truncateAfterLines={1}>
      {children}
    </Text>
  );
}

export function TenderCard({ r, canBid }: { r: TenderRow; canBid: boolean }) {
  const status = statusWords(r);
  const money = compactMoney(r.amount, r.currency);
  const biddable = r.lane === "open" || r.lane === "closing_soon" || r.lane === "early";
  const suppliers = r.supplierNames.length ? `${W.awardedSupplier}: ${r.supplierNames[0]}${r.supplierNames.length > 1 ? ` ${W.moreSuppliers(r.supplierNames.length - 1)}` : ""}` : null;
  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.3"
      padding="spacing.4"
      borderRadius="medium"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
      backgroundColor="surface.background.gray.moderate"
      minWidth="0px"
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.2" minWidth="0px">
        <Box display="flex" gap="spacing.2" flexWrap="wrap" minWidth="0px">
          {status && (
            <Badge size="small" color={LANE_COLOR[r.lane]}>
              {status}
            </Badge>
          )}
          {r.notices.length > 1 && (
            <Badge size="small" color="neutral">
              {W.noticeCount(r.notices.length)}
            </Badge>
          )}
        </Box>
        <CardMenu r={r} />
      </Box>

      <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
        <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.sourceItemId}`} size="small" />
        {r.titleOriginal && <OneLine muted>{`${W.originalTitle}: ${r.titleOriginal}`}</OneLine>}
      </Box>

      <Box display="flex" alignItems="center" gap="spacing.2" minWidth="0px">
        {r.accountId ? (
          <Box minWidth="0px" flex="1">
            <AppLink href={`/accounts/${r.accountId}`} size="xsmall">
              {r.accountName ?? r.buyerName}
            </AppLink>
          </Box>
        ) : (
          <Box minWidth="0px" flex="1">
            <OneLine muted>{`${r.buyerName} · ${W.unmatched}`}</OneLine>
          </Box>
        )}
        {r.tier !== null && (
          <Badge size="small" color="primary">
            {`Tier ${r.tier}`}
          </Badge>
        )}
        {r.country && (
          <Badge size="small" color="neutral">
            {r.country}
          </Badge>
        )}
      </Box>

      {(money || r.dockWords.length > 0 || r.parsedBy === "ai_suggestion") && (
        <Box display="flex" gap="spacing.2" flexWrap="wrap">
          {money && (
            <Badge size="small" color="neutral">
              {money}
            </Badge>
          )}
          {r.dockWords.map((d) => (
            <Badge key={d.vendor} size="small" color={d.vendor === "DJI" ? "positive" : "neutral"}>
              {`${W.technologies}: ${d.vendor}`}
            </Badge>
          ))}
          {r.parsedBy === "ai_suggestion" && (
            <Badge size="small" color="information">
              {W.sourceAi}
            </Badge>
          )}
        </Box>
      )}

      {suppliers && <OneLine>{suppliers}</OneLine>}
      {r.hiddenWhy && <OneLine muted>{r.hiddenWhy === "dismissed" ? W.dismissed : r.relevanceReason ? W.lowRelevanceWhy(r.relevanceReason) : W.lowRelevance}</OneLine>}

      {(r.bidStage || (canBid && biddable)) && (
        <Box display="flex" alignItems="center" gap="spacing.3">
          {r.bidStage ? (
            <AppLink href={`/tenders?tab=bids#bid-${r.bidId ?? ""}`} size="xsmall">
              {`${BID_WORDS.title}: ${BID_WORDS.stages[r.bidStage as keyof typeof BID_WORDS.stages] ?? r.bidStage}`}
            </AppLink>
          ) : (
            <BidButton tenderId={r.id} />
          )}
        </Box>
      )}
    </Box>
  );
}
