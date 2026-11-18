"use client";

import { EmptyState, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { TIER_HELP, TIER_LABELS, pageByline } from "../pages/labels";
import e from "../evidence.module.css";
import type { UnassignedPageRow } from "./queries";

/** To do › Unassigned pages: saved pages with no agency on them yet. */
export function UnassignedPagesCards({ rows, capped }: { rows: readonly UnassignedPageRow[]; capped: boolean }) {
  if (rows.length === 0) {
    return (
      <EmptyState title="Every page has an agency">
        {capped ? "The newest saved pages all have an agency marked." : "Each saved page has an agency marked on it."}
      </EmptyState>
    );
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
              <span>{r.unread ? "Nothing marked yet. Mark the agency, the people and the facts in it." : "No agency marked yet. Mark the agency it is about."}</span>
            </div>
            <LinkButton href={`/pages/${r.id}`}>Open and mark names</LinkButton>
          </div>
        </Card>
      ))}
    </div>
  );
}
