"use client";

import { Box, Divider, EmptyState, UsersIcon } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { DoneOr, useDoneItems } from "@/shared/ui/done-card";
import type { WarmPathView } from "../server/types";
import { WarmPathRow } from "./ways-in-card";

const pathId = (p: WarmPathView) => p.id;

/** Person page › "Who can introduce them": the paths that name this person. */
export function IntroducersView({ paths }: { paths: WarmPathView[] }) {
  const { rows, markDone, forget } = useDoneItems(paths, pathId);
  if (rows.length === 0) {
    return (
      <EmptyState asset={<EmptyStateIcon icon={UsersIcon} />}
        size="small"
        title="Nobody found yet"
        description="A former employer that is a Secura customer, a shared group or panel, or being in our CRM already would show here after the CRM sync."
      />
    );
  }
  return (
    <Box display="flex" flexDirection="column">
      {rows.map((row, i) => (
        <Box key={row.id}>
          {i > 0 && <Divider />}
          <DoneOr row={row} onGone={forget}>
            <WarmPathRow path={row.item} hasProfile onDone={(m) => markDone(row.item, m)} />
          </DoneOr>
        </Box>
      ))}
    </Box>
  );
}
