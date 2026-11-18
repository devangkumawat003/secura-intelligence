"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banner, Button, Muted, Small, Stack, Tag, kitStyles as k } from "@/shared/kit";
import { KeyFigure, KeyFigures } from "@/shared/ui/key-figure";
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
    <li>
      <Stack gap={2}>
        <div className={k.row} style={{ flexWrap: "wrap" }}>
          {r.accountId ? <Link href={`/accounts/${r.accountId}`}>{r.accountName ?? r.operator}</Link> : <b>{r.operator}</b>}
          {!r.accountId && <Small>{W.unmatchedChip}</Small>}
          {r.tier && <Small>{`Tier ${r.tier}`}</Small>}
          {r.tags.map((t) => (
            <Tag key={t}>{W.tags[t]}</Tag>
          ))}
          {r.expired && <Small>{W.expired}</Small>}
        </div>
        <Small>{`${W.columns.waiver}: ${r.reference ?? "—"}, ${W.columns.issued}: ${fmt(r.issuedOn)}, ${W.columns.expires}: ${fmt(r.expiresOn)}`}</Small>
        {r.sections.length > 0 && <Small>{`${W.columns.regulations}: ${r.sections.map((s) => `${s.title} (§ ${s.code})`).join("; ")}`}</Small>}
        {r.docks.length > 0 && <Small>{`${W.columns.technologies}: ${r.docks.map((d) => `${d.vendor} — “${d.words}”`).join("; ")}`}</Small>}
        <div className={k.row} style={{ flexWrap: "wrap" }}>
          <Link href={`/pages/${r.sourceItemId}`}>{W.viewCertificate}</Link>
          <Button
            variant="text"
            disabled={!r.accountId || isPending}
            aria-busy={isPending}
            onClick={() =>
              start(async () => {
                const res = await addWaiverFactAction({ waiverId: r.id });
                setMsg(res);
                if (res.ok) router.refresh();
              })
            }
            aria-label={`${W.addFact}: ${r.operator}`}
          >
            {W.addFact}
          </Button>
          {!r.accountId && <Small>{W.needsAccount}</Small>}
        </div>
        {msg && (
          <p className={msg.ok ? k.small : k.errorText} role={msg.ok ? "status" : "alert"}>
            {msg.message}
          </p>
        )}
      </Stack>
    </li>
  );
}

/** `/waivers` (P9d). */
export function WaiversView({ page }: { page: WaiversPage }) {
  const router = useRouter();
  const go = (f: WaiverFilter) => router.push(f === "all" ? "/waivers" : `/waivers?filter=${f}`);
  const i = page.insights;
  return (
    <Stack gap={5}>
      <Banner>{W.coverage}</Banner>
      <KeyFigures>
        <KeyFigure label={W.insights.issued30} value={i.issued30} />
        <KeyFigure label={W.insights.expiring} value={i.expiring} />
        <KeyFigure label={W.insights.dji} value={i.dji} />
        <KeyFigure label={W.insights.competitor} value={i.competitor} />
        <KeyFigure label={W.insights.unmatched} value={i.unmatched} />
        <KeyFigure label={W.insights.nearCustomer} value={i.nearCustomer} />
      </KeyFigures>
      <div style={{ width: "100%", maxWidth: 300 }}>
        <SelectField label="Show" value={page.filter} items={(Object.keys(W.filters) as WaiverFilter[]).map((f) => ({ value: f, title: W.filters[f] }))} onChange={(v) => go(v as WaiverFilter)} />
      </div>
      {page.rows.length === 0 ? (
        <Muted>{page.filter === "all" ? W.empty : "No waiver matches this view."}</Muted>
      ) : (
        <ul className={k.plainList}>
          {page.rows.map((r) => (
            <WaiverItem key={r.id} r={r} />
          ))}
        </ul>
      )}
    </Stack>
  );
}
