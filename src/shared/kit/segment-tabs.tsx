import { SEGMENT_LABELS, type Segment } from "@/shared/segment";
import type { ListParams } from "./list-params";
import { Tabs } from "./primitives";

/**
 * All | DFR | SSP tabs (S-local-107, owner, 20 Nov 2026: "just like the Events page … a different view of each page").
 * Each tab keeps the page's other filters; `seg` absent = All.
 */
export function SegmentTabs({ lp, segment }: { lp: ListParams; segment: Segment | null }) {
  const items = [
    { label: "All", href: lp.href({ seg: null }) },
    { label: SEGMENT_LABELS.dfr, href: lp.href({ seg: "dfr" }) },
    { label: SEGMENT_LABELS.ssp, href: lp.href({ seg: "ssp" }) },
  ];
  const active = items[segment === "dfr" ? 1 : segment === "ssp" ? 2 : 0]?.href ?? "";
  return <Tabs label="Segment" items={items} active={active} />;
}
