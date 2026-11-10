"use client";

import { Badge, Box, Text } from "@razorpay/blade/components";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import type { ClaimPageData, OriginGroup } from "../../server/read/types";
import { TierBadge } from "./evidence";

function Origins({ title, groups }: { title: string; groups: OriginGroup[] }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2">
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted">
        {`${title}: ${groups.length} independent origin${groups.length === 1 ? "" : "s"}`}
      </Text>
      {groups.map((g) => (
        <Box key={g.originId} display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
          <TierBadge tier={g.tier} />
          {g.root ? (
            <PageTitleLink title={g.root.title} url={g.root.url} href={`/pages/${g.root.id}`} size="xsmall" />
          ) : (
            <Text size="xsmall">Original page</Text>
          )}
          <Text size="xsmall" color="surface.text.gray.muted">
            {`${g.pages.length} page${g.pages.length === 1 ? "" : "s"} · ${g.quoteCount} quote${g.quoteCount === 1 ? "" : "s"}`}
          </Text>
        </Box>
      ))}
    </Box>
  );
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <Text size="xsmall" color="surface.text.gray.muted">
    {`${label}: ${value}`}
  </Text>
);

/**
 * "Technical details" under More on the fact page: the only place where the
 * technical names (claim type, claim key, rule version, origins) appear.
 */
export function TechnicalDetails({ claim }: { claim: ClaimPageData }) {
  const why = claim.why;
  const v = why.ruleVersion;
  const s = why.supportingOrigins;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Row label="Claim type" value={`${claim.typeLabel} (${claim.claimType})`} />
      <Row label="Program" value={claim.program.toUpperCase()} />
      {claim.valueFields.map((f) => (
        <Row key={f.key} label={f.key} value={f.value} />
      ))}
      <Row label="Claim key" value={claim.claimKey ?? "none"} />
      <Row label="Created" value={claim.createdDate ?? "—"} />
      <Row
        label="Rule version"
        value={v ? `${v.rule} v${v.version}${v.validFrom ? `, valid from ${v.validFrom}` : ""}` : "not recomputed under a rule version yet"}
      />
      <Row label="Computed label" value={`${why.computed} (${CONFIDENCE_WORDS[why.computed].label})${why.disputed ? ", disputed" : ""}`} />
      {claim.computedConfidence !== why.computed && (
        <Box>
          <Badge size="xsmall" color="notice">
            {`Stored label is ${claim.computedConfidence}; it updates on the next recompute`}
          </Badge>
        </Box>
      )}
      <Row label="Supporting origins" value={`primary ${s.primary} · strong ${s.strong} · weak ${s.weak}`} />
      <Row
        label="Best tiers"
        value={`supporting ${why.bestSupportingTier ?? "none"} · contradicting ${why.bestContradictingTier ?? "none"} · strong origins to confirm ${why.strongOriginsToConfirm}`}
      />
      <Origins title="Supporting" groups={why.supporting} />
      {why.contradicting.length > 0 && <Origins title="Contradicting" groups={why.contradicting} />}
    </Box>
  );
}
