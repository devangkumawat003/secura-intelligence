"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Checkbox, EmptyState, PageHeader, TableCard } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { LoadingBlock } from "@/shared/ui/loading";
import { OriginMarker } from "@/shared/ui/origin-marker";
import { StageChip } from "@/shared/ui/stage-chip";
import { CLAIM_TYPE_SPECS } from "../../rules/claim-types";
import { CLAIM_TYPES, CONFIDENCE_LABELS } from "../../rules/vocab";
import { markFactCheckedAction } from "../../server/read/actions";
import type { SignalListResult, SignalParams } from "../../server/read/types";
import { CONFIDENCE_TEXT } from "../claim/claim-actions";
import { FeedbackAlert } from "../claim/claim-actions";
import { useClaimAction } from "../claim/use-action";
import c from "../claims.module.css";

const ALL = "all";

function hrefFor(base: string, params: SignalParams, overrides: Partial<Record<"type" | "confidence" | "unassigned" | "disputed" | "page", string | null>>) {
  const merged: Record<string, string | null> = {
    type: params.type,
    confidence: params.confidence,
    unassigned: params.unassigned ? "1" : null,
    disputed: params.disputed ? "1" : null,
    page: null, // a filter change starts at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

function FilterSelect({
  label,
  value,
  allLabel,
  options,
  onChange,
}: {
  label: string;
  value: string | null;
  allLabel: string;
  options: { value: string; title: string }[];
  onChange: (v: string | null) => void;
}) {
  return (
    <label className={k.field} style={{ width: "100%", maxWidth: 220 }}>
      <span className={k.small}>{label}</span>
      <select className={k.control} value={value ?? ALL} onChange={(e) => onChange(!e.target.value || e.target.value === ALL ? null : e.target.value)}>
        {[{ value: ALL, title: allLabel }, ...options].map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
    </label>
  );
}

function Masthead({ total }: { total: number | null }) {
  return (
    <PageHeader
      eyebrow="To do, Check facts"
      title={
        <>
          Facts to check
          {total !== null ? <span className={k.muted}>{` ${total.toLocaleString("en-GB")}`}</span> : null}
        </>
      }
      description="Every fact nobody has checked yet, oldest first. If it looks right, mark it checked. If not, open it to find more proof."
    />
  );
}

/** "Show all" for ③ Check facts: every fact to check, with filters and pages, in plain words. */
export function SignalsView({
  result,
  params,
  basePath = "/signals",
}: {
  result: SignalListResult;
  params: SignalParams;
  /** The route this list lives on (filters and pages link back to it). */
  basePath?: string;
}) {
  const router = useRouter();
  const [isNavigating, startTransition] = useTransition();
  const { run, isPending, feedback } = useClaimAction();
  const go = (href: string) => startTransition(() => router.push(href));

  const { rows, total, page, pageSize, viewerId } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);

  const chips: {
    key: "type" | "confidence" | "unassigned" | "disputed";
    label: string;
  }[] = [];
  if (params.type)
    chips.push({
      key: "type",
      label: `Kind: ${CLAIM_TYPE_SPECS[params.type].label}`,
    });
  if (params.confidence)
    chips.push({
      key: "confidence",
      label: `Status: ${CONFIDENCE_TEXT[params.confidence]}`,
    });
  if (params.unassigned) chips.push({ key: "unassigned", label: "Nobody on it yet" });
  if (params.disputed) chips.push({ key: "disputed", label: "A weaker source disagrees" });

  return (
    <div className={k.stack} style={{ gap: "var(--s5)" }} aria-busy={isNavigating || isPending}>
      <Masthead total={total} />

      {chips.length > 0 && (
        <div className={c.wrap}>
          {chips.map((ch) => (
            <span key={ch.key} className={k.tag} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {ch.label}
              <button
                type="button"
                className={k.textBtn}
                style={{ minHeight: 0, padding: 0 }}
                aria-label={`Remove filter ${ch.label}`}
                onClick={() => go(hrefFor(basePath, params, { [ch.key]: null }))}
              >
                ×
              </button>
            </span>
          ))}
          <Button variant="text" onClick={() => go(basePath)}>
            Clear all
          </Button>
        </div>
      )}

      <div className={c.wrap} style={{ alignItems: "flex-end", gap: "var(--s4)" }}>
        <FilterSelect
          label="Kind of fact"
          allLabel="All kinds"
          value={params.type}
          options={CLAIM_TYPES.map((t) => ({
            value: t,
            title: CLAIM_TYPE_SPECS[t].label,
          }))}
          onChange={(v) => go(hrefFor(basePath, params, { type: v }))}
        />
        <FilterSelect
          label="Status"
          allLabel="Any status"
          value={params.confidence}
          options={CONFIDENCE_LABELS.map((cl) => ({
            value: cl,
            title: CONFIDENCE_TEXT[cl],
          }))}
          onChange={(v) => go(hrefFor(basePath, params, { confidence: v }))}
        />
        <Checkbox
          label="Nobody on it yet"
          checked={params.unassigned}
          onChange={(e) =>
            go(
              hrefFor(basePath, params, {
                unassigned: e.target.checked ? "1" : null,
              }),
            )
          }
        />
        <Checkbox
          label="A weaker source disagrees"
          checked={params.disputed}
          onChange={(e) =>
            go(
              hrefFor(basePath, params, {
                disputed: e.target.checked ? "1" : null,
              }),
            )
          }
        />
      </div>

      <FeedbackAlert feedback={feedback} />

      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState
            title="No facts match these filters"
            action={
              <Button variant="secondary" onClick={() => go(basePath)}>
                Clear filters
              </Button>
            }
          >
            Clear a filter to see the rest.
          </EmptyState>
        ) : (
          <EmptyState title="Every fact is checked.">New facts appear here when you take them from a saved page.</EmptyState>
        )
      ) : (
        <div>
          <p className={k.small} style={{ marginBottom: "var(--s2)" }}>
            <span
              className={k.num}
            >{`${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")}, oldest first`}</span>
          </p>
          <TableCard>
            <div className={k.tableWrap}>
              <table className={k.table}>
                <thead>
                  <tr>
                    <th scope="col">Fact</th>
                    <th scope="col">Status</th>
                    <th scope="col">Proof</th>
                    <th scope="col">Waiting</th>
                    <th scope="col">Who follows up</th>
                    <th scope="col">Next</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.claimId}>
                      <td>
                        <div className={k.stack} style={{ gap: 2, maxWidth: 480 }}>
                          <AppLink href={`/claims/${r.claimId}`} size="small">
                            {r.sentence}
                          </AppLink>
                          <span className={k.small}>{r.when}</span>
                          <span className={k.small}>{r.proofLine}</span>
                          <div className={c.wrap}>
                            {r.stage && <StageChip stage={r.stage} size="xsmall" />}
                            {r.status === "new" && <span className={k.small}>Not checked yet</span>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <ConfidenceBadge confidence={r.confidence} isManual={r.isManual} disputed={r.disputed} size="xsmall" />
                      </td>
                      <td>
                        <div className={k.stack} style={{ gap: 2 }}>
                          <span className={k.num}>
                            {`${r.evidenceCount} quote${r.evidenceCount === 1 ? "" : "s"}, ${r.supportingOrigins} independent source${r.supportingOrigins === 1 ? "" : "s"}`}
                          </span>
                          <div className={c.wrap}>
                            {r.contradictingCount > 0 && (
                              <span className={k.errorText}>{`${r.contradictingCount} disagree${r.contradictingCount === 1 ? "s" : ""}`}</span>
                            )}
                            {r.hasAiEvidence && <OriginMarker origin="ai" />}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={k.num}>{r.ageDays === 0 ? "today" : `${r.ageDays} day${r.ageDays === 1 ? "" : "s"}`}</span>
                      </td>
                      <td>
                        {r.ownerName ? (
                          <div className={k.stack} style={{ gap: 2 }}>
                            <span>{r.ownerId === viewerId ? `${r.ownerName} (you)` : r.ownerName}</span>
                            {r.dueDate && <span className={k.small}>{`due ${r.dueDate}`}</span>}
                          </div>
                        ) : (
                          <span className={k.muted}>Nobody yet</span>
                        )}
                      </td>
                      <td>
                        <div className={c.wrap}>
                          <Button
                            variant="secondary"
                            disabled={isPending}
                            onClick={() => run(() => markFactCheckedAction({ claimId: r.claimId }))}
                            aria-label={`Looks right: ${r.sentence}`}
                          >
                            Looks right
                          </Button>
                          <AppLink href={`/claims/${r.claimId}`} size="xsmall">
                            Find proof
                          </AppLink>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TableCard>
          <div className={k.tableFoot} style={{ justifyContent: "center", gap: "var(--s4)" }}>
            <Button
              variant="text"
              disabled={page <= 1 || isNavigating}
              onClick={() =>
                go(
                  hrefFor(basePath, params, {
                    page: page - 1 > 1 ? String(page - 1) : null,
                  }),
                )
              }
            >
              Previous
            </Button>
            <span className={k.small}>{`Page ${page} of ${pageCount}`}</span>
            <Button variant="text" disabled={page >= pageCount || isNavigating} onClick={() => go(hrefFor(basePath, params, { page: String(page + 1) }))}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Static shell for `/signals` while the queue streams in. */
export function SignalsSkeleton() {
  return (
    <div className={k.stack} style={{ gap: "var(--s5)" }} aria-busy="true">
      <Masthead total={null} />
      <LoadingBlock rows={8} />
    </div>
  );
}
