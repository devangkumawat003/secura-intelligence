"use client";

import { CollectedLine, TriageButtons } from "@/modules/collectors";
import { EmptyState, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import type { UnreadPageRow } from "../../server/pages/types";
import e from "../evidence.module.css";
import { TIER_HELP, TIER_LABELS, pageByline } from "./labels";

/** To do › ① Read new pages: one card per unread page, oldest first. */
export function ReadPagesCards({ rows }: { rows: readonly UnreadPageRow[] }) {
  if (rows.length === 0) {
    return <EmptyState title="All pages are read">Add a page to find new facts.</EmptyState>;
  }
  return (
    <div className={e.list}>
      {rows.map((r) => (
        <Card key={r.id}>
          <div className={e.cardRow}>
            <div className={e.grow}>
              <div className={e.titleLine}>
                <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.id}`} size="medium" />
                {r.tier ? (
                  <span className={k.small} title={TIER_HELP[r.tier]}>
                    {TIER_LABELS[r.tier]}
                  </span>
                ) : null}
              </div>
              <span className={k.small}>{pageByline(r)}</span>
              {r.collected ? <CollectedLine info={r.collected} /> : null}
              <span>Highlight the agency, the people and the facts in it.</span>
            </div>
            <div className={e.actionsCol}>
              <LinkButton href={`/pages/${r.id}`}>Open and read</LinkButton>
              {r.collected ? <TriageButtons itemId={r.id} /> : null}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
