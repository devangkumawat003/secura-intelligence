"use client";

import { AiMark, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageEvidence } from "../../server/write/types";
import c from "../claims.module.css";
import { STANCE_LABELS, describeClaim } from "./form-model";

/** Side card on a saved page: the facts this page is proof for, with their status in plain words. */
export function PageEvidenceCard({ evidence }: { evidence: readonly PageEvidence[] }) {
  return (
    <SectionCard
      title={`Facts from this page (${evidence.length})`}
      about="Underlined in the text: a solid line where this page agrees, a wavy red line where it disagrees."
    >
      {evidence.length === 0 ? (
        <EmptyState title="No facts yet">Select a sentence in the text and choose “A fact”.</EmptyState>
      ) : (
        <div>
          {evidence.map((e) => (
            <div key={e.id} className={c.item}>
              <AppLink href={`/claims/${e.claimId}`} size="small">
                {e.claim ? describeClaim(e.claim) : "Open the fact"}
              </AppLink>
              <div className={c.wrap}>
                {e.claim && <ConfidenceBadge confidence={e.claim.confidence} isManual={e.claim.isManual} disputed={e.claim.disputed} size="xsmall" />}
                <span className={k.small}>{STANCE_LABELS[e.stance]}</span>
                {e.capturedVia === "ai_extract" && (
                  <span className={k.small} style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                    <AiMark />
                    Suggested by AI
                  </span>
                )}
                {e.claim?.status === "archived" && <span className={k.small}>Set aside</span>}
              </div>
              <span className={k.muted}>{`“${e.quote.length > 220 ? `${e.quote.slice(0, 217)}…` : e.quote}”`}</span>
              {e.translation && <span className={k.small}>{e.translation}</span>}
              {!e.range && <span className={k.errorText}>Not found in the text</span>}
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
