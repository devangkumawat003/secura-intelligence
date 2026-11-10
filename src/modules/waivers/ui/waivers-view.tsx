"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Box, Button, Divider, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { KeyFigure } from "@/shared/ui/key-figure";
import { SelectField } from "@/shared/ui/select-field";
import { WAIVER_WORDS as W } from "@/shared/ui/words";
import { addWaiverFactAction, type WaiverActionResult } from "../server/actions";
import type { WaiverFilter, WaiverRow, WaiversPage } from "../server/queries";

const fmt = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "—");

function WaiverItem({ r }: { r: WaiverRow }) {
  const [isPending, start] = useTransition();
  const [msg, setMsg] = useState<WaiverActionResult | null>(null);
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        {r.accountId ? (
          <AppLink href={`/accounts/${r.accountId}`} size="medium">
            {r.accountName ?? r.operator}
          </AppLink>
        ) : (
          <Text weight="semibold">{r.operator}</Text>
        )}
        {!r.accountId && <Badge size="small" color="notice">{W.unmatchedChip}</Badge>}
        {r.tier && <Badge size="small" color="neutral">{`Tier ${r.tier}`}</Badge>}
        {r.tags.map((t) => (
          <Badge key={t} size="small" color="information">
            {W.tags[t]}
          </Badge>
        ))}
        {r.expired && <Badge size="small" color="neutral">{W.expired}</Badge>}
      </Box>
      <Text size="small" color="surface.text.gray.muted">
        {`${W.columns.waiver}: ${r.reference ?? "—"} · ${W.columns.issued}: ${fmt(r.issuedOn)} · ${W.columns.expires}: ${fmt(r.expiresOn)}`}
      </Text>
      {r.sections.length > 0 && (
        <Text size="small">{`${W.columns.regulations}: ${r.sections.map((s) => `${s.title} (§ ${s.code})`).join("; ")}`}</Text>
      )}
      {r.docks.length > 0 && (
        <Text size="small">{`${W.columns.technologies}: ${r.docks.map((d) => `${d.vendor} — “${d.words}”`).join("; ")}`}</Text>
      )}
      <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
        <AppLink href={`/pages/${r.sourceItemId}`} size="small">
          {W.viewCertificate}
        </AppLink>
        <Button
          size="xsmall"
          variant="tertiary"
          icon={ACTION_ICONS.add}
          isLoading={isPending}
          isDisabled={!r.accountId}
          onClick={() =>
            start(async () => {
              const res = await addWaiverFactAction({ waiverId: r.id });
              setMsg(res);
              if (res.ok) router.refresh();
            })
          }
          accessibilityLabel={`${W.addFact}: ${r.operator}`}
        >
          {W.addFact}
        </Button>
        {!r.accountId && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {W.needsAccount}
          </Text>
        )}
      </Box>
      {msg && <Alert color={msg.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={msg.message} />}
    </Box>
  );
}

/** `/waivers` (P9d). */
export function WaiversView({ page }: { page: WaiversPage }) {
  const router = useRouter();
  const go = (f: WaiverFilter) => router.push(f === "all" ? "/waivers" : `/waivers?filter=${f}`);
  const i = page.insights;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Alert color="information" emphasis="subtle" isFullWidth isDismissible={false} description={W.coverage} />
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <KeyFigure label={W.insights.issued30} value={i.issued30} />
        <KeyFigure label={W.insights.expiring} value={i.expiring} />
        <KeyFigure label={W.insights.dji} value={i.dji} />
        <KeyFigure label={W.insights.competitor} value={i.competitor} />
        <KeyFigure label={W.insights.unmatched} value={i.unmatched} />
        <KeyFigure label={W.insights.nearCustomer} value={i.nearCustomer} />
      </Box>
      <Box width={{ base: "100%", s: "300px" }}>
        <SelectField label="Show" value={page.filter} items={(Object.keys(W.filters) as WaiverFilter[]).map((f) => ({ value: f, title: W.filters[f] }))} onChange={(v) => go(v as WaiverFilter)} />
      </Box>
      {page.rows.length === 0 ? (
        <Text color="surface.text.gray.muted">{page.filter === "all" ? W.empty : "No waiver matches this view."}</Text>
      ) : (
        <Box>
          {page.rows.map((r, idx) => (
            <Box key={r.id}>
              {idx > 0 && <Divider />}
              <WaiverItem r={r} />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
