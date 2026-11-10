"use client";

import { DockVendorBadges } from "./dock-vendor-badges";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  AlertTriangleIcon,
  ArrowLeftIcon,
  Badge,
  Box,
  BuildingIcon,
  Button,
  Card,
  CardBody,
  Divider,
  EmptyState,
  Heading,
  LayersIcon,
  Link,
  Text,
  Tooltip,
  TooltipInteractiveWrapper,
  UserIcon,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { KeyFigure } from "@/shared/ui/key-figure";
import { OriginMarker } from "@/shared/ui/origin-marker";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { StageChip, STAGE_TEXT } from "@/shared/ui/stage-chip";
import { BlockButton } from "@/modules/blocking";
import { CrmChips, WayInChip } from "@/modules/crm";
import {
  BLOCK_STRENGTH_WORDS,
  CHAMPION_STATUS_WORDS,
  LEVEL_SOURCE_WORDS,
  LEVEL_WORDS,
  PARENT_WORDS,
  SCUBA_TIER_WORDS,
  TIER_WORDS,
} from "@/shared/ui/words";
import type { Disagreement } from "../rules/disagreements";
import type {
  AccountCore,
  AccountRelations,
  ClaimView,
  DockStanding,
  EvidenceView,
  LikelyStage,
  PeopleGroup,
  PersonView,
} from "../server/types";
import { AGENCY_TYPE_LABELS, CLAIM_TYPE_LABELS, KIND_LABELS, SIZE_BAND_LABELS, relationshipLabel } from "./labels";
import { ParentPicker } from "./parent-picker";
import { ResearchStatusChip } from "./research-status-chip";
import { RESEARCH_STATUS_LABELS, REVIEW_LABELS } from "./review/labels";

const DOCK_COLOR = {
  dji_confirmed: "positive",
  dji_unconfirmed: "neutral",
  competitor: "notice",
  other_vendor: "neutral",
  none: "neutral",
} as const;

const Tnum = ({ children }: { children: string }) => (
  <span style={{ fontVariantNumeric: "tabular-nums" }}>{children}</span>
);

// ---------------------------------------------------------------------------
// Masthead
// ---------------------------------------------------------------------------

/**
 * "Where sources disagree" band: each real disagreement with its sides
 * ("text — from X · date") and a link to the fact. Shown only when there is one.
 */
export function DisagreementBand({ items }: { items: Disagreement[] }) {
  if (items.length === 0) return null;
  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Box display="flex" alignItems="center" gap="spacing.3">
            <AlertTriangleIcon size="medium" color="feedback.icon.notice.intense" />
            <Heading as="h2" size="small">
              {`Where sources disagree (${items.length})`}
            </Heading>
          </Box>
          {items.map((d, i) => (
            <Box key={`${d.factId}-${i}`} display="flex" flexDirection="column" gap="spacing.2">
              {i > 0 && <Divider />}
              <Box display="flex" flexWrap="wrap" alignItems="baseline" justifyContent="space-between" gap="spacing.3">
                <Box minWidth="0px" flex="1 1 240px">
                  <Text size="medium" weight="semibold">
                    {d.what}
                  </Text>
                </Box>
                <AppLink href={`/claims/${d.factId}`} size="small">
                  Open the fact
                </AppLink>
              </Box>
              <Box display="flex" flexDirection="column" gap="spacing.1" paddingLeft="spacing.4">
                {d.sides.map((side, j) => (
                  <Text key={j} size="small">
                    {side.text}
                    <Text as="span" size="small" color="surface.text.gray.muted">
                      {` — from ${side.from}${side.when ? ` · ${side.when}` : ""}`}
                    </Text>
                  </Text>
                ))}
              </Box>
            </Box>
          ))}
          <Text size="small" color="surface.text.gray.muted">
            Nothing here has been settled. Decide on the fact page.
          </Text>
        </Box>
      </CardBody>
    </Card>
  );
}

/** Account page masthead (docs/design.md §6.2): back link, eyebrow, H1, tiles, standing strip, rifts. */
export function AccountMasthead({
  account,
  anchor,
  likelyStage,
  dock,
  disagreements,
}: {
  account: AccountCore;
  anchor: Pick<ClaimView, "confidence" | "computedConfidence" | "isManual" | "disputed"> | null;
  likelyStage: LikelyStage | null;
  dock: DockStanding;
  disagreements: Disagreement[];
}) {
  const eyebrow = [
    KIND_LABELS[account.kind],
    account.countryName ?? "No country",
    account.agencyType ? AGENCY_TYPE_LABELS[account.agencyType] : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const tierWords =
    account.hasFacts && (account.tier === 1 || account.tier === 2 || account.tier === 3) ? SCUBA_TIER_WORDS[account.tier] : null;
  const router = useRouter();

  return (
    <Box display="flex" flexDirection="column" gap="spacing.5" marginBottom="spacing.7">
      <Box>
        <AppLink href="/accounts" size="small" icon={ArrowLeftIcon}>
          All accounts
        </AppLink>
      </Box>

      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          {eyebrow}
        </Text>
        <Box marginTop="spacing.2" display="flex" alignItems="center" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" minWidth="0px">
            <Heading as="h1" size="xlarge">
              {account.name}
            </Heading>
            {account.block && (
              <Tooltip content={BLOCK_STRENGTH_WORDS[account.block.strength].hint}>
                <TooltipInteractiveWrapper>
                  <Badge size="medium" color={account.block.strength === "never" ? "negative" : "notice"}>
                    {BLOCK_STRENGTH_WORDS[account.block.strength].label}
                  </Badge>
                </TooltipInteractiveWrapper>
              </Tooltip>
            )}
          </Box>
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Button
              variant={account.openAnswers > 0 ? "primary" : "secondary"}
              size="small"
              icon={ACTION_ICONS.review}
              onClick={() => router.push(`/accounts/${account.id}/review`)}
            >
              {REVIEW_LABELS.reviewButton(account.openAnswers)}
            </Button>
            <BlockButton target={{ kind: "account", accountId: account.id, label: account.name }} current={account.block} />
          </Box>
        </Box>
        {account.nativeName && account.nativeName !== account.name && (
          <Text color="surface.text.gray.muted">{account.nativeName}</Text>
        )}
        <Box display="flex" flexWrap="wrap" alignItems="center" gap="spacing.3" marginTop="spacing.3">
          {account.domain && (
            <Link href={`https://${account.domain}`} target="_blank" rel="noreferrer" size="small" icon={ACTION_ICONS.external} iconPosition="right">
              {account.domain}
            </Link>
          )}
          {account.parent && (
            <Box display="flex" gap="spacing.2" alignItems="center">
              <Text size="small" color="surface.text.gray.muted">
                part of
              </Text>
              <AppLink href={`/accounts/${account.parent.id}`} size="small">
                {account.parent.name}
              </AppLink>
            </Box>
          )}
          {account.aliases.length > 0 && (
            <Text size="small" color="surface.text.gray.muted">
              {`aliases: ${account.aliases.map((a) => a.alias).join(", ")}`}
            </Text>
          )}
          {!account.domain && !account.parent && account.aliases.length === 0 && (
            <Text size="small" color="surface.text.gray.muted">
              No domain, parent or aliases recorded yet
            </Text>
          )}
        </Box>
      </Box>

      {/* Key-figure tiles */}
      <Box display="flex" flexWrap="wrap" gap="spacing.4">
        <KeyFigure
          label="Stage"
          value={
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <StageChip stage={account.stage} isStale={account.stageStale} size="medium" />
              {account.anchorClaimId && (
                <AppLink href={`/claims/${account.anchorClaimId}`} size="xsmall">
                  The fact behind it
                </AppLink>
              )}
              {likelyStage && (
                <Box display="flex" flexDirection="column" gap="spacing.1">
                  <Badge size="xsmall" color="information">
                    {likelyStage.label}
                  </Badge>
                  <AppLink href={`/claims/${likelyStage.claimId}`} size="xsmall">
                    Open that fact
                  </AppLink>
                </Box>
              )}
            </Box>
          }
          hint={
            likelyStage
              ? `${account.stageWhen ? `${account.stageWhen} · ` : ""}“Probably true” never sets the stage`
              : account.stage
                ? (account.stageWhen ?? "No date on any page yet")
                : "No proven stage yet"
          }
        />
        <KeyFigure
          label="Confidence"
          value={
            anchor ? (
              <ConfidenceBadge
                confidence={anchor.confidence}
                computed={anchor.computedConfidence}
                isManual={anchor.isManual}
                disputed={anchor.disputed}
                size="medium"
              />
            ) : (
              "—"
            )
          }
          hint={anchor ? "of the stage fact" : "No proven stage yet"}
        />
        <KeyFigure
          label="Tier"
          value={
            tierWords
              ? `${tierWords.label}${account.score === null ? "" : ` · ${account.score}/15`}`
              : account.hasFacts
                ? "Not scored"
                : RESEARCH_STATUS_LABELS[account.researchStatus].label
          }
          hint={
            tierWords
              ? `${tierWords.hint}${account.scuba?.parts.some((p) => p.setByHand) ? " Some parts set by hand." : ""}`
              : !account.hasFacts
                ? REVIEW_LABELS.notResearchedHint
                : account.hasProfile
                  ? "Not scored yet"
                  : "Set the agency type to score this agency."
          }
        />
        <KeyFigure
          label="Dock vendor"
          value={<DockVendorBadges vendors={dock.vendors ?? []} size="medium" empty="—" />}
          hint={(dock.vendors ?? []).length > 0 ? "from accepted dock facts" : "No dock fact yet"}
        />
        <KeyFigure label="Champions" value={String(account.championCount)} hint="possible champions and champions" />
        <KeyFigure label="Facts" value={String(account.claimCount)} hint="not set aside" />
        <KeyFigure
          label="Last fact"
          value={account.lastClaimAgo ?? "—"}
          hint={account.lastClaimDate ?? "No facts yet"}
        />
      </Box>

      {/* Standing strip */}
      <Box display="flex" flexWrap="wrap" gap="spacing.3" alignItems="center">
        <ResearchStatusChip status={account.researchStatus} researchedOn={account.researchedOn} />
        <WayInChip wayIn={account.wayIn} />
        <CrmChips systems={account.crmSystems} size="medium" />
        {account.stage ? (
          <Badge color="primary" size="medium">
            {`${STAGE_TEXT[account.stage]}${account.stageWhen ? ` · ${account.stageWhen}` : ""}`}
          </Badge>
        ) : (
          <Badge color="neutral" size="medium">
            No Confirmed stage
          </Badge>
        )}
        <Badge color={DOCK_COLOR[dock.kind]} size="medium">
          {dock.label}
        </Badge>
        {account.hasOwner ? (
          <Badge color="neutral" size="medium">{`Owner: ${account.ownerName ?? "set"}`}</Badge>
        ) : (
          <Badge color="notice" size="medium">
            No owner
          </Badge>
        )}
      </Box>

      <DisagreementBand items={disagreements} />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Body layout
// ---------------------------------------------------------------------------

/** Two responsive columns of section cards; one column under ~1200px. */
export function AccountBody({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 1fr) minmax(0, 1fr)" }} gap="spacing.6">
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {left}
      </Box>
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {right}
      </Box>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Claims & evidence
// ---------------------------------------------------------------------------

function Quote({ evidence, more }: { evidence: EvidenceView; more: number }) {
  const tier = TIER_WORDS[evidence.sourceTier];
  return (
    <Box
      paddingLeft="spacing.4"
      borderLeftWidth="thick"
      borderLeftColor={evidence.stance === "contradicts" ? "surface.border.gray.normal" : "surface.border.gray.muted"}
      display="flex"
      flexDirection="column"
      gap="spacing.2"
      minWidth="0px"
    >
      {evidence.stance === "contradicts" && (
        <Text size="xsmall" weight="semibold" color="feedback.text.negative.intense">
          Disagrees
        </Text>
      )}
      <Text size="small">
        <em>{`“${evidence.quote}”`}</em>
      </Text>
      {evidence.translation && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {`Translation: ${evidence.translation}`}
        </Text>
      )}
      <Box display="flex" flexWrap="wrap" gap="spacing.3" alignItems="center">
        <OriginMarker origin={evidence.origin} />
        <Tooltip content={tier.hint}>
          <TooltipInteractiveWrapper>
            <Badge size="xsmall" color="neutral">
              {tier.label}
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
        {evidence.publishDate && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {evidence.publishDate}
          </Text>
        )}
        {more > 0 && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {`+${more} more`}
          </Text>
        )}
      </Box>
      <Box minWidth="0px">
        <PageTitleLink title={evidence.sourceTitle ?? evidence.sourceUrl} url={evidence.sourceUrl} href={`/pages/${evidence.sourceId}?evidence=${evidence.id}`} size="xsmall" />
      </Box>
    </Box>
  );
}

export function ClaimsList({ claims }: { claims: ClaimView[] }) {
  if (claims.length === 0) {
    return (
      <EmptyState
        size="small"
        asset={<EmptyStateIcon icon={LayersIcon} />}
        title="No facts yet"
        description="Facts come from saved pages: open a page, select a sentence and choose “A fact”."
      />
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      {claims.map((c, i) => (
        <Box key={c.id} display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
          {i > 0 && <Divider />}
          <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
            <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
              {CLAIM_TYPE_LABELS[c.claimType] ?? "Fact"}
            </Text>
            <AppLink href={`/claims/${c.id}`} size="medium">
              {c.sentence}
            </AppLink>
          </Box>
          <Box display="flex" flexWrap="wrap" alignItems="center" gap="spacing.3">
            {c.stage && <StageChip stage={c.stage} size="xsmall" />}
            <ConfidenceBadge
              confidence={c.confidence}
              computed={c.computedConfidence}
              isManual={c.isManual}
              disputed={c.disputed}
              size="xsmall"
            />
            {c.origin && !c.bestQuote && <OriginMarker origin={c.origin} />}
            <Box minWidth="0px">
              <Text size="small" color="surface.text.gray.muted">
                {`${c.when ?? "No date on any page"} · ${c.evidenceCount} proof${c.evidenceCount === 1 ? "" : "s"}${c.contradictingCount > 0 ? ` · ${c.contradictingCount} disagree` : ""}`}
              </Text>
            </Box>
          </Box>
          {c.bestQuote ? (
            <Quote evidence={c.bestQuote} more={Math.max(0, c.evidenceCount - 1 - (c.contradictingQuote ? 1 : 0))} />
          ) : (
            <Text size="small" color="surface.text.gray.muted">
              No supporting quote
            </Text>
          )}
          {c.contradictingQuote && <Quote evidence={c.contradictingQuote} more={0} />}
        </Box>
      ))}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

const CHAMPION_COLOR = { candidate: "information", engaged: "primary", champion: "positive" } as const;

function LevelChip({ person }: { person: PersonView }) {
  if (!person.level) return null;
  const words = LEVEL_WORDS[person.level];
  const source = person.levelSource ? LEVEL_SOURCE_WORDS[person.levelSource] : null;
  return (
    <Tooltip content={source ? `${words.hint} ${source}.` : words.hint}>
      <TooltipInteractiveWrapper>
        <Badge size="xsmall" color="neutral">
          {person.levelSource === "manual" ? `${words.label} · set by hand` : words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}

function ChampionChip({ status }: { status: NonNullable<PersonView["championStatus"]> }) {
  const words = CHAMPION_STATUS_WORDS[status];
  return (
    <Tooltip content={words.hint}>
      <TooltipInteractiveWrapper>
        <Badge size="xsmall" color={CHAMPION_COLOR[status]}>
          {words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}

export function PeopleList({ groups }: { groups: PeopleGroup[] }) {
  if (groups.length === 0) {
    return (
      <EmptyState
        size="small"
        asset={<EmptyStateIcon icon={UserIcon} />}
        title="No people yet"
        description="People are added when you match a name on a saved page."
      />
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      {groups.map((g) => (
        <Box key={g.level ?? "unknown"} display="flex" flexDirection="column" gap="spacing.3">
          <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
            {`${g.level ? LEVEL_WORDS[g.level].label : "Level not known"} · ${g.people.length}`}
          </Text>
          {g.people.map((p) => (
            <Box key={p.employmentId} display="flex" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
              <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px" flex="1 1 200px">
                <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
                  <AppLink href={`/people/${p.personId}`} size="medium">
                    {p.name}
                  </AppLink>
                  {p.championStatus && <ChampionChip status={p.championStatus} />}
                </Box>
                {p.nativeName && p.nativeName !== p.name && (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {p.nativeName}
                  </Text>
                )}
                <Text size="small">{[p.title, p.unit].filter(Boolean).join(" · ") || "No job title"}</Text>
                {p.titleNative && p.titleNative !== p.title && (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {p.titleNative}
                  </Text>
                )}
              </Box>
              <Box display="flex" flexDirection="column" alignItems="flex-end" gap="spacing.2">
                <LevelChip person={p} />
                {p.lastVerified ? (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    <Tnum>{`Last checked in role ${p.lastVerified}`}</Tnum>
                  </Text>
                ) : (
                  <Badge size="xsmall" color="notice">
                    Never checked in role
                  </Badge>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// DFR profile
// ---------------------------------------------------------------------------

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box display="flex" gap="spacing.5" paddingY="spacing.2">
      <Box width="140px" flexShrink={0}>
        <Text size="small" color="surface.text.gray.muted">
          {label}
        </Text>
      </Box>
      <Box minWidth="0px">{children}</Box>
    </Box>
  );
}

export function DfrProfileView({ account }: { account: AccountCore }) {
  const hasProfile = account.agencyType !== null;
  return (
    <Box>
      {!hasProfile && (
        <Box marginBottom="spacing.4">
          <Alert
            color="information"
            emphasis="subtle"
            isDismissible={false}
            isFullWidth
            description="No DFR profile yet. Set the agency type to score this agency."
          />
        </Box>
      )}
      <Row label="Agency type">
        <Text size="small">{account.agencyType ? AGENCY_TYPE_LABELS[account.agencyType] : "—"}</Text>
      </Row>
      <Row label="Size band">
        <Text size="small">{account.sizeBand ? (SIZE_BAND_LABELS[account.sizeBand] ?? account.sizeBand) : "—"}</Text>
      </Row>
      <Row label="Region">
        <Text size="small">{account.region ?? "—"}</Text>
      </Row>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Relationships
// ---------------------------------------------------------------------------

export function RelationsView({ relations }: { relations: AccountRelations }) {
  const { parent, children, links, canChangeParent, parentSetBy, accountId } = relations;
  if (!parent && children.length === 0 && links.length === 0) {
    return (
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <EmptyState
          size="small"
          asset={<EmptyStateIcon icon={BuildingIcon} />}
          title="No relationships yet"
          description="Parent bodies, child units, integrators and drone service providers appear here once recorded."
        />
        {canChangeParent && (
          <Box display="flex" justifyContent="center" gap="spacing.3" alignItems="center" flexWrap="wrap">
            <ParentPicker accountId={accountId} parent={null} />
            {parentSetBy && (
              <Text size="xsmall" color="surface.text.gray.muted">
                {PARENT_WORDS.setByHand(parentSetBy.name, parentSetBy.date)}
              </Text>
            )}
          </Box>
        )}
      </Box>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2">
      {(parent || canChangeParent) && (
        <Row label={PARENT_WORDS.partOf}>
          <Box display="flex" flexDirection="column" gap="spacing.1">
            <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
              {parent ? (
                <AppLink href={`/accounts/${parent.id}`} size="small">
                  {parent.name}
                </AppLink>
              ) : (
                <Text size="small" color="surface.text.gray.muted">
                  {PARENT_WORDS.none}
                </Text>
              )}
              {canChangeParent && <ParentPicker accountId={accountId} parent={parent} />}
            </Box>
            {parentSetBy && (
              <Text size="xsmall" color="surface.text.gray.muted">
                {PARENT_WORDS.setByHand(parentSetBy.name, parentSetBy.date)}
              </Text>
            )}
          </Box>
        </Row>
      )}
      {children.length > 0 && (
        <Row label={`Units (${children.length})`}>
          <Box display="flex" flexDirection="column" gap="spacing.2">
            {children.map((c) => (
              <AppLink key={c.id} href={`/accounts/${c.id}`} size="small">
                {c.name}
              </AppLink>
            ))}
          </Box>
        </Row>
      )}
      {links.map((l) => (
        <Row key={l.id} label={relationshipLabel(l.relType, l.direction)}>
          <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
            <AppLink href={`/accounts/${l.other.id}`} size="small">
              {l.other.name}
            </AppLink>
            <Badge size="xsmall" color="neutral">
              {KIND_LABELS[l.other.kind]}
            </Badge>
            {(l.since || l.until) && (
              <Text size="xsmall" color="surface.text.gray.muted">
                {`${l.since ?? "?"} – ${l.until ?? "now"}`}
              </Text>
            )}
          </Box>
        </Row>
      ))}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Activity
// ---------------------------------------------------------------------------

export function ActivityView() {
  return (
    <Alert
      color="information"
      emphasis="subtle"
      isDismissible={false}
      isFullWidth
      title="Outreach is on hold"
      description="Scope ends at Qualified (owner decision, 29 Oct 2026). Emails, replies and meetings are not tracked here until the owner reopens outreach."
    />
  );
}
