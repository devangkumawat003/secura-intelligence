"use client";

import { useState } from "react";
import { Button, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { Card } from "@/shared/ui/card";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { QuoteTranslate } from "@/shared/ui/english";
import { OriginMarker } from "@/shared/ui/origin-marker";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { internalSourceLabel, STANCE_WORDS, TIER_WORDS } from "@/shared/ui/words";
import { removeEvidenceAction } from "../../server/read/actions";
import type { EvidenceItem } from "../../server/read/types";
import c from "../claims.module.css";
import { FeedbackAlert } from "./claim-actions";
import { useClaimAction } from "./use-action";

const DERIVED_AS = { copy: "Copy", translation: "Translation", summary: "Summary" } as const;

/** Source tier in plain words, with what it means in a tooltip. */
export function TierBadge({ tier }: { tier: keyof typeof TIER_WORDS }) {
  return (
    <span className={k.small} title={TIER_WORDS[tier].hint} style={{ fontWeight: 500, color: "var(--ink)" }}>
      {TIER_WORDS[tier].label}
    </span>
  );
}

/** One piece of proof: the quote, its page, how trusted the page is, who added it. */
export function ProofCard({ evidence, onRemove }: { evidence: EvidenceItem; onRemove: (e: EvidenceItem) => void }) {
  const e = evidence;
  const added = [e.capturedBy ? `Added by ${e.capturedBy}` : "Added", e.capturedDate ? `on ${e.capturedDate}` : null]
    .filter(Boolean)
    .join(" ");
  return (
    <Card>
      <p style={{ margin: 0, overflowWrap: "anywhere" }}>
        {e.prefix && <span className={k.muted}>{`…${e.prefix} `}</span>}
        <b>{`“${e.quote}”`}</b>
        {e.suffix && <span className={k.muted}>{` ${e.suffix}…`}</span>}
      </p>
      <QuoteTranslate text={e.quote} english={e.translation} />
      <div className={c.wrap}>
        <TierBadge tier={e.page.tier} />
        <PageTitleLink title={e.page.title} url={e.page.url} href={`/pages/${e.page.id}?evidence=${e.id}`} size="xsmall" />
        {e.page.publishDate && <span className={k.small}>{`published ${e.page.publishDate}`}</span>}
      </div>
      {e.copyOf && (
        <div className={c.wrap}>
          <span className={k.small}>{`${DERIVED_AS[e.derivation ?? "copy"]} of`}</span>
          {e.copyOf.url ? (
            <PageTitleLink title={e.copyOf.title} url={e.copyOf.url} href={`/pages/${e.copyOf.id}`} size="xsmall" />
          ) : (
            <span className={k.small}>{e.copyOf.title}</span>
          )}
          <span className={k.small}>(counts once with it)</span>
        </div>
      )}
      <div className={c.between}>
        <div className={c.wrap}>
          <OriginMarker origin={e.origin} />
          <span className={k.small}>{added}</span>
          {e.page.url && internalSourceLabel(e.page.url) && <span className={k.small}>{internalSourceLabel(e.page.url)}</span>}
          {e.page.url && !internalSourceLabel(e.page.url) && (
            <a className={k.small} href={e.page.url} target="_blank" rel="noreferrer">
              Open the live page
            </a>
          )}
        </div>
        <Button variant="text" onClick={() => onRemove(e)} aria-label={`Remove the proof from ${e.page.title}`}>
          Remove
        </Button>
      </div>
    </Card>
  );
}

function Column({ title, items, empty, onRemove }: { title: string; items: EvidenceItem[]; empty: string; onRemove: (e: EvidenceItem) => void }) {
  return (
    <div className={c.col} style={{ gap: "var(--s3)" }}>
      <b>{`${title} (${items.length})`}</b>
      {items.length === 0 ? <span className={k.muted}>{empty}</span> : items.map((e) => <ProofCard key={e.id} evidence={e} onRemove={onRemove} />)}
    </div>
  );
}

/** Proof in two columns: what agrees and what disagrees. */
export function ProofSection({ evidence }: { evidence: EvidenceItem[] }) {
  const [removing, setRemoving] = useState<EvidenceItem | null>(null);
  const { run, isPending, feedback } = useClaimAction();
  const agrees = evidence.filter((e) => e.stance === "supports");
  const disagrees = evidence.filter((e) => e.stance === "contradicts");

  if (evidence.length === 0) {
    return (
      <EmptyState
        title="No proof yet"
        action={
          <AppLink href="/pages" size="small">
            Open saved pages
          </AppLink>
        }
      >
        Open a saved page, select the sentence that proves this, and choose “A fact”.
      </EmptyState>
    );
  }

  return (
    <div className={c.panel}>
      <FeedbackAlert feedback={feedback} />
      <div className={c.twoCols}>
        <Column title={STANCE_WORDS.supports.label} items={agrees} empty="Nothing agrees yet." onRemove={setRemoving} />
        <Column title={STANCE_WORDS.contradicts.label} items={disagrees} empty="No source disagrees." onRemove={setRemoving} />
      </div>
      <div>
        <AppLink href="/pages" size="small">
          Find more proof in saved pages
        </AppLink>
      </div>
      <ConfirmWithReasonModal
        isOpen={removing !== null}
        title="Remove this proof — why?"
        subtitle={removing ? `From ${removing.page.title}. The status is worked out again without it.` : undefined}
        reasonLabel="Why is it wrong?"
        reasonHelp="For example: the quote is about another agency. Your reason is kept."
        confirmText="Remove proof"
        isLoading={isPending}
        onDismiss={() => setRemoving(null)}
        onConfirm={(reason) => {
          if (!removing) return;
          run(() => removeEvidenceAction({ evidenceId: removing.id, reason }), () => setRemoving(null));
        }}
      />
    </div>
  );
}
