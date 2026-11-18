"use client";

import type { ReactNode } from "react";
import { Banner, Disclosure, EmptyState } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { StageChip } from "@/shared/ui/stage-chip";
import c from "../claims.module.css";
import { proofExplanation } from "../../rules/fact-words";
import type { ClaimPageData, TeamMember, Viewer } from "../../server/read/types";
import { EditFactButton } from "./edit-fact";
import { CombinePanel, FollowUpPanel, SetByHandPanel, STATUS_TEXT } from "./claim-actions";
import { ProofSection } from "./evidence";
import { TechnicalDetails } from "./why-panel";

function BackLink({ claim }: { claim: Pick<ClaimPageData, "account"> | null }) {
  return claim?.account ? (
    <AppLink href={`/accounts/${claim.account.id}`} size="small">
      {claim.account.name}
    </AppLink>
  ) : (
    <AppLink href="/todo#check" size="small">
      To do
    </AppLink>
  );
}

/** "What would make this proven", from the proof (not from a hand-set status). */
function proofLine(claim: ClaimPageData): string {
  return proofExplanation({
    label: claim.why.computed,
    disputed: claim.why.disputed,
    supportingOrigins: claim.why.supportingOrigins,
    strongOriginsToConfirm: claim.why.strongOriginsToConfirm,
  });
}

function Masthead({ claim }: { claim: ClaimPageData }) {
  return (
    <div className={c.masthead}>
      <div className={k.small}>
        <BackLink claim={claim} />
      </div>
      <div className={k.stack}>
        <span className={k.small}>
          {`Fact, ${STATUS_TEXT[claim.status]}${claim.ownerName ? `, followed up by ${claim.ownerName}` : ""}`}
        </span>
        <h1 className={c.title}>{claim.sentence}</h1>
        <div className={c.wrap}>
          <ConfidenceBadge
            confidence={claim.confidence}
            computed={claim.computedConfidence}
            isManual={claim.override !== null}
            disputed={claim.disputed}
            size="medium"
          />
          {claim.stage && <StageChip stage={claim.stage} size="medium" />}
          {claim.person && claim.account && <span className={k.small}>{`About ${claim.person.name}`}</span>}
        </div>
        {claim.overrideSetBy && <SetByLine who={claim.overrideSetBy.who} when={claim.overrideSetBy.when} />}
        <When claim={claim} />
        {claim.setByHand.fields && (
          <SetByLine who={claim.setByHand.fields.who} when={claim.setByHand.fields.when} reason={claim.setByHand.fields.reason} />
        )}
        {claim.status !== "archived" && !claim.mergedIntoId && (
          <div>
            <EditFactButton key={`${claim.eventDateIso}-${claim.stage}-${JSON.stringify(claim.valueRaw)}`} claim={claim} />
          </div>
        )}
      </div>

      <div className={k.stack} style={{ gap: 4, maxWidth: 720 }}>
        <b className={k.small}>What would make this proven</b>
        <span className={k.muted}>{proofLine(claim)}</span>
      </div>

      {claim.mergedIntoId && (
        <Banner title="This fact was combined with another">
          Its proof moved to the fact that was kept.{" "}
          <AppLink href={`/claims/${claim.mergedIntoId}`} size="small">
            Open the fact that was kept
          </AppLink>
        </Banner>
      )}
      {claim.status === "archived" && !claim.mergedIntoId && (
        <Banner>This fact was set aside as not relevant. It no longer counts for the agency&apos;s stage or your to-do list.</Banner>
      )}
    </div>
  );
}

/**
 * When it happened: "since …" only when a page says so (with its words and a
 * link to that page), otherwise when it was seen.
 */
function When({ claim }: { claim: ClaimPageData }) {
  return (
    <div className={k.stack} style={{ gap: 4 }}>
      <b>{claim.when.charAt(0).toUpperCase() + claim.when.slice(1)}</b>
      {claim.dateWords && (
        <div className={c.wrap}>
          <span className={k.small}>{`The page says “${claim.dateWords.words}”:`}</span>
          <PageTitleLink
            title={claim.dateWords.page.title}
            url={claim.dateWords.page.url}
            href={`/pages/${claim.dateWords.page.id}`}
            size="small"
          />
        </div>
      )}
      {claim.setByHand.date && (
        <SetByLine who={claim.setByHand.date.who} when={claim.setByHand.date.when} reason={claim.setByHand.date.reason} />
      )}
    </div>
  );
}

function Columns({ main, side }: { main: ReactNode; side: ReactNode }) {
  return (
    <div className={c.columns}>
      <div className={c.col}>{main}</div>
      <div className={c.col}>{side}</div>
    </div>
  );
}

function More({ claim, viewer }: { claim: ClaimPageData; viewer: Viewer }) {
  const showCombine = claim.duplicates.length > 0 && claim.status !== "archived";
  return (
    <div>
      {viewer.canOverride ? (
        <Disclosure summary="Set by hand: approvers only. Override what the sources say.">
          <SetByHandPanel key={claim.override ?? "none"} claim={claim} viewer={viewer} />
        </Disclosure>
      ) : null}
      {showCombine ? (
        <Disclosure
          summary={`Same fact entered twice? Combine. ${claim.duplicates.length} look${claim.duplicates.length === 1 ? "s" : ""} the same: same agency, same kind, same month.`}
        >
          <CombinePanel claim={claim} />
        </Disclosure>
      ) : null}
      <Disclosure summary="Technical details: for admins, rule version, origins, keys.">
        <TechnicalDetails claim={claim} />
      </Disclosure>
    </div>
  );
}

/** `/claims/[id]`, the fact page: sentence + status, proof, follow-up, and "More" (collapsed). */
export function ClaimView({ claim, team, viewer }: { claim: ClaimPageData; team: TeamMember[]; viewer: Viewer }) {
  return (
    <>
      <Masthead claim={claim} />
      <Columns
        main={
          <SectionCard title="Proof" about="Quotes from saved pages. Copies and translations count once with their original.">
            <ProofSection evidence={claim.evidence} />
          </SectionCard>
        }
        side={
          <SectionCard title="Follow-up" about="Who checks this, what's next, and by when.">
            <FollowUpPanel
              key={`${claim.ownerId}-${claim.status}-${claim.dueDateIso}-${claim.nextAction}`}
              claim={claim}
              team={team}
              viewer={viewer}
            />
          </SectionCard>
        }
      />
      <SectionCard title="More">
        <More claim={claim} viewer={viewer} />
      </SectionCard>
    </>
  );
}

export function ClaimPageSkeleton() {
  return <LoadingBlock rows={8} />;
}

export function ClaimNotFound() {
  return (
    <div className={k.stack}>
      <div className={k.small}>
        <BackLink claim={null} />
      </div>
      <EmptyState title="Fact not found">This fact does not exist, or you do not have access to it.</EmptyState>
    </div>
  );
}
