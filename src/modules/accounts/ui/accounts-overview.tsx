"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Card,
  CardBody,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  Heading,
  Text,
  Tooltip,
  TooltipInteractiveWrapper,
  VisuallyHidden,
} from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { STAGE_TEXT } from "@/shared/ui/stage-chip";
import { ACCOUNTS_OVERVIEW_WORDS as W, SCUBA_TIER_WORDS } from "@/shared/ui/words";
import type { AccountListParams, AccountOverview, FunnelStep } from "../server/types";
import { hrefFor } from "./list-href";

/**
 * The summary above the Accounts list (S-local-18): the pipeline toward a
 * qualified lead as one row of stages (count and conversion from the stage
 * before; click to filter the list), and a Breakdown section card (closed by default)
 * with one bordered panel per breakdown.
 */
type StepKey = "universe" | FunnelStep;
const STEPS: { key: StepKey; count: (o: AccountOverview) => number }[] = [
  { key: "universe", count: (o) => o.funnel.universe },
  { key: "facts", count: (o) => o.funnel.researched },
  { key: "dji", count: (o) => o.funnel.dji },
  { key: "champion", count: (o) => o.funnel.champion },
  { key: "tier12", count: (o) => o.funnel.tier12 },
  { key: "qualified", count: (o) => o.funnel.qualified },
];
const n = (v: number) => v.toLocaleString("en-GB");
const stageLabel = (k: string) => (k === "none" ? "No stage" : (STAGE_TEXT[k as keyof typeof STAGE_TEXT] ?? k));
const tierLabel = (k: string) => (k === "none" ? "Not scored" : (SCUBA_TIER_WORDS[Number(k) as 1 | 2 | 3]?.label ?? `Tier ${k}`));
const weekLabel = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(new Date(iso));

/** One breakdown: a bordered panel with a title, and rows of label, bar (on a visible track) and count. */
function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" padding="spacing.5" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium" minWidth="0px">
      <Text size="medium" weight="semibold">
        {title}
      </Text>
      {children}
    </Box>
  );
}

function Bars({ title, rows, hrefOf }: { title: string; rows: { key: string; label: string; n: number }[]; hrefOf: (key: string) => string | null }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <Panel title={title}>
      <Box display="flex" flexDirection="column" gap="spacing.3">
        {rows.map((r) => {
          const href = hrefOf(r.key);
          return (
            <Box key={r.key} display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
              <Box display="flex" justifyContent="space-between" alignItems="baseline" gap="spacing.3" minWidth="0px">
                {href ? (
                  <AppLink href={href} size="small">
                    {r.label}
                  </AppLink>
                ) : (
                  <Text size="small">{r.label}</Text>
                )}
                <Text size="small" weight="semibold">
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>{n(r.n)}</span>
                </Text>
              </Box>
              <Box height="6px" borderRadius="small" backgroundColor="surface.background.gray.moderate" overflow="hidden">
                <Box height="6px" borderRadius="small" width={`${Math.max(2, (r.n / max) * 100)}%`} backgroundColor="surface.background.primary.intense" />
              </Box>
            </Box>
          );
        })}
      </Box>
    </Panel>
  );
}

export function AccountsOverview({ overview: o, params }: { overview: AccountOverview; params: AccountListParams }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [showBreakdown, setShowBreakdown] = useState(false);
  const go = (href: string) => startTransition(() => router.push(href));
  if (o.funnel.universe === 0) return null;

  const active: StepKey = params.has ?? "universe";
  const stepHref = (key: StepKey) => (key === "universe" ? hrefFor(params, { has: null }) : key === "qualified" ? "/leads" : hrefFor(params, { has: key, view: null }));
  const weekMax = Math.max(1, ...o.addedWeekly.map((w) => w.n));

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Box display="grid" gridTemplateColumns={{ base: "repeat(2, minmax(0, 1fr))", m: "repeat(3, minmax(0, 1fr))", xl: "repeat(6, minmax(0, 1fr))" }} gap="spacing.3">
        {STEPS.map((s, i) => {
          const count = s.count(o);
          const prev = i > 0 ? (STEPS[i - 1]?.count(o) ?? 0) : null;
          const rate = prev === null ? null : prev > 0 ? `${Math.round((count / prev) * 100)}% of previous stage` : "—";
          const words = W.steps[s.key];
          return (
            <Card key={s.key} padding="spacing.4" isSelected={active === s.key} onClick={() => go(stepHref(s.key))} accessibilityLabel={`${words.label}: ${n(count)}. ${words.help}.${rate ? ` ${rate}.` : ""}`}>
              <CardBody>
                <Box display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
                  <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.2">
                    <Tooltip content={words.help}>
                      <TooltipInteractiveWrapper>
                        <Text size="small" color="surface.text.gray.muted" truncateAfterLines={1}>
                          {words.label}
                        </Text>
                      </TooltipInteractiveWrapper>
                    </Tooltip>
                    {i < STEPS.length - 1 && (
                      <Box display={{ base: "none", xl: "flex" }}>
                        <ChevronRightIcon size="small" color="surface.icon.gray.muted" />
                      </Box>
                    )}
                  </Box>
                  <Heading as="span" size="medium">
                    <span style={{ fontVariantNumeric: "tabular-nums" }}>{n(count)}</span>
                  </Heading>
                  <Text size="small" color="surface.text.gray.muted" truncateAfterLines={1}>
                    {rate ?? " "}
                  </Text>
                </Box>
              </CardBody>
            </Card>
          );
        })}
      </Box>
      {o.hiddenCrm > 0 && (
        <Text size="small" color="surface.text.gray.muted">
          {W.hiddenCrm(o.hiddenCrm)}
        </Text>
      )}

      <SectionCard
        title={W.breakdown}
        about="By stage, tier, country and week added."
        actions={
          <Button
            size="small"
            variant="tertiary"
            icon={showBreakdown ? ChevronUpIcon : ChevronDownIcon}
            accessibilityLabel={showBreakdown ? "Hide breakdown" : "Show breakdown"}
            onClick={() => setShowBreakdown((v) => !v)}
          />
        }
      >
        {showBreakdown ? (
          <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", m: "repeat(2, minmax(0, 1fr))", xl: "repeat(4, minmax(0, 1fr))" }} gap="spacing.4">
            <Bars title={W.byStage} rows={o.byStage.map((st) => ({ key: st.key, label: stageLabel(st.key), n: st.n }))} hrefOf={(k) => hrefFor(params, { stage: k })} />
            <Bars title={W.byTier} rows={o.byTier.map((t) => ({ key: t.key, label: tierLabel(t.key), n: t.n }))} hrefOf={(k) => hrefFor(params, { tier: k })} />
            <Bars
              title={W.byCountry}
              rows={[...o.byCountry.map((c) => ({ key: c.key, label: c.name, n: c.n })), ...(o.otherCountries > 0 ? [{ key: "other", label: "Other", n: o.otherCountries }] : [])]}
              hrefOf={(k) => (k === "other" || k === "—" ? null : hrefFor(params, { country: k }))}
            />
            <Panel title={W.addedWeekly}>
              <Box display="flex" alignItems="flex-end" gap="spacing.1" height="64px" borderBottomWidth="thin" borderBottomColor="surface.border.gray.muted">
                {o.addedWeekly.map((w) => (
                  <Tooltip key={w.week} content={`Week of ${weekLabel(w.week)}: ${n(w.n)}`}>
                    <TooltipInteractiveWrapper flex="1" height="100%" display="flex" alignItems="flex-end">
                      <Box width="100%" height={`${w.n === 0 ? 0 : Math.max(4, Math.round((w.n / weekMax) * 64))}px`} borderTopLeftRadius="small" borderTopRightRadius="small" backgroundColor="surface.background.primary.intense" />
                    </TooltipInteractiveWrapper>
                  </Tooltip>
                ))}
              </Box>
              <Box display="flex" justifyContent="space-between">
                <Text size="small" color="surface.text.gray.muted">
                  {o.addedWeekly[0] ? weekLabel(o.addedWeekly[0].week) : ""}
                </Text>
                <Text size="small" color="surface.text.gray.muted">
                  {`This week: ${n(o.addedWeekly[o.addedWeekly.length - 1]?.n ?? 0)}`}
                </Text>
              </Box>
              <VisuallyHidden>{o.addedWeekly.map((w) => `Week of ${weekLabel(w.week)}: ${w.n}`).join(". ")}</VisuallyHidden>
            </Panel>
          </Box>
        ) : (
          <Text size="small" color="surface.text.gray.muted">
            {`${o.byCountry.length + (o.otherCountries > 0 ? 1 : 0)} countries · ${o.byStage.filter((st) => st.key !== "none").reduce((m, st) => m + st.n, 0)} with a stage · ${o.byTier.filter((t) => t.key !== "none").reduce((m, t) => m + t.n, 0)} scored`}
          </Text>
        )}
      </SectionCard>
    </Box>
  );
}
