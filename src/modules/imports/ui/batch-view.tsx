"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banner, Breadcrumb, Button, EmptyState, kitStyles as k, TableCard } from "@/shared/kit";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard } from "@/shared/ui/done-card";
import { KeyFigure, KeyFigures } from "@/shared/ui/key-figure";
import { IMPORT_STATUS_WORDS, PREVIEW_FILTER_WORDS, PREVIEW_FILTERS, PREVIEW_STATE_WORDS, matchWords, type PreviewFilter } from "../rules/vocab";
import { approveImportRowsAction, checkImportRowsAction, decideImportRowAction, discardImportAction } from "../server/actions";
import type { ImportActionResult, ImportBatchSummary, ImportRowList, ImportRowParams, ImportRowView } from "../server/types";
import { formatDay } from "./format";

type Key = "show" | "q" | "page";

function hrefFor(batchId: string, params: ImportRowParams, overrides: Partial<Record<Key, string | null>>): string {
  const merged: Record<Key, string | null> = {
    show: params.filter === "open" ? null : params.filter,
    q: params.q || null,
    page: null, // any filter change starts again at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return `/imports/universe/${batchId}${s ? `?${s}` : ""}`;
}

const n = (x: number) => x.toLocaleString("en-GB");

/** Header + key figures of one import. */
export function ImportBatchHeader({ batch }: { batch: ImportBatchSummary }) {
  return (
    <div className={k.stack} style={{ gap: "var(--s4)", marginBottom: "var(--s6)" }}>
      <div className={k.stack} style={{ gap: "var(--s2)" }}>
        <Breadcrumb items={[{ label: "All imports", href: "/imports/universe" }, { label: batch.fileName }]} />
        <h1 className={k.headline} style={{ overflowWrap: "anywhere" }}>
          {batch.fileName}
        </h1>
        <span className={k.small}>{`${IMPORT_STATUS_WORDS[batch.status]}, uploaded ${formatDay(batch.createdAt)}, ${n(batch.rowCount)} rows`}</span>
      </div>
      <KeyFigures>
        <KeyFigure label="New" value={n(batch.openNew)} hint="Will be added" />
        <KeyFigure label="Matches" value={n(batch.openMatched)} hint="Agencies we have" />
        <KeyFigure label="Needs a decision" value={n(batch.openReview)} hint="Match, new or skip" />
        <KeyFigure label="Invalid" value={n(batch.invalid)} hint="Fix in the file" />
        <KeyFigure
          label="Done"
          value={n(batch.added + batch.linked + batch.skipped)}
          hint={`${n(batch.added)} added · ${n(batch.linked)} matched · ${n(batch.skipped)} skipped`}
        />
      </KeyFigures>
    </div>
  );
}

function FilterSelect({ value, onChange }: { value: PreviewFilter; onChange: (v: PreviewFilter) => void }) {
  return (
    <label className={k.field} style={{ width: "100%", maxWidth: 240 }}>
      <span className={k.small}>Show</span>
      <select
        className={k.control}
        value={value}
        onChange={(e) => {
          const v = PREVIEW_FILTERS.find((f) => f === e.target.value);
          if (v) onChange(v);
        }}
      >
        {PREVIEW_FILTERS.map((f) => (
          <option key={f} value={f}>
            {PREVIEW_FILTER_WORDS[f]}
          </option>
        ))}
      </select>
    </label>
  );
}

const Muted = ({ children }: { children: string }) => <span className={k.small}>{children}</span>;

function details(r: ImportRowView): string {
  const parts = [r.countryCode, r.agencyType ? AGENCY_TYPE_LABELS[r.agencyType] : null, r.region, r.domain].filter((p): p is string => !!p);
  return parts.join(" · ");
}

function rawLine(r: ImportRowView): string {
  return Object.entries(r.raw)
    .filter(([, v]) => v.trim() !== "")
    .map(([k, v]) => `${k}: ${v}`)
    .join(" · ");
}

const isOpen = (r: ImportRowView) => r.state === "new" || r.state === "matched" || r.state === "review";
const isApprovable = (r: ImportRowView) => r.state === "new" || r.state === "matched";

/** The preview: filters, the rows (100 a page), approve all / a selection, decide one row. */
export function ImportBatchView({
  batch,
  result,
  params,
  doneMessage,
}: {
  batch: ImportBatchSummary;
  result: ImportRowList;
  params: ImportRowParams;
  doneMessage: string | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(doneMessage);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => new Set());
  const [newFor, setNewFor] = useState<ImportRowView | null>(null);
  /** Bumped after each action so the table forgets its ticked rows. */
  const [tableKey, setTableKey] = useState(0);

  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: Key, value: string | null) => go(hrefFor(batch.id, params, { [key]: value }));
  const closed = batch.status === "discarded" || batch.status === "approved";

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);
  const range = `${n(firstRow)}–${n(lastRow)} of ${n(total)}`;
  const approvableOnPage = rows.filter(isApprovable);
  const openApprovable = batch.openNew + batch.openMatched;

  function run(id: string, action: () => Promise<ImportActionResult>, after?: () => void) {
    setBusy(id);
    setError(null);
    startTransition(async () => {
      const res = await action();
      setBusy(null);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDone(res.message);
      setSelected(new Set());
      setTableKey((x) => x + 1);
      after?.();
      router.refresh();
    });
  }

  const allTicked = approvableOnPage.length > 0 && approvableOnPage.every((r) => selected.has(r.id));
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className={k.stack} style={{ gap: "var(--s5)" }}>
      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
      {error && (
        <div className={k.row} role="alert">
          <span className={k.errorText}>{error}</span>
          <button type="button" className={k.textBtn} onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}
      {batch.status === "discarded" && <Banner>This import was thrown away. Agencies already added from it stay.</Banner>}

      {!closed && (
        <div className={k.row}>
          <Button
            variant="primary"
            disabled={openApprovable === 0 || busy !== null}
            aria-busy={busy === "all"}
            onClick={() => run("all", () => approveImportRowsAction({ batchId: batch.id }))}
          >
            {`Approve all new and matches (${n(openApprovable)})`}
          </Button>
          <Button
            disabled={selected.size === 0 || busy !== null}
            aria-busy={busy === "selected"}
            onClick={() =>
              run("selected", () =>
                approveImportRowsAction({
                  batchId: batch.id,
                  rowIds: [...selected],
                }),
              )
            }
          >
            {`Approve selected (${n(selected.size)})`}
          </Button>
          {batch.unchecked > 0 && (
            <Button disabled={busy !== null} aria-busy={busy === "check"} onClick={() => run("check", () => checkImportRowsAction({ batchId: batch.id }))}>
              {`Check ${n(batch.unchecked)} rows`}
            </Button>
          )}
          <Button
            variant="text"
            disabled={busy !== null}
            aria-busy={busy === "discard"}
            onClick={() => run("discard", () => discardImportAction({ batchId: batch.id }))}
          >
            Throw away this import
          </Button>
        </div>
      )}
      {!closed && (
        <span className={k.small}>
          New rows become agencies, &ldquo;Not researched yet&rdquo;. Matches are linked to the agency we have and the name is kept as another spelling. Rows
          that need a decision are never approved in bulk, even when ticked.
        </span>
      )}

      <div className={k.row} style={{ alignItems: "flex-end", gap: "var(--s4)" }}>
        <form
          className={k.row}
          style={{ alignItems: "flex-end" }}
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("q");
            set("q", typeof v === "string" && v.trim() ? v.trim() : null);
          }}
        >
          <label className={k.field} style={{ flex: "1 1 200px", maxWidth: 260 }}>
            <span className={k.small}>Find</span>
            <input className={k.control} name="q" defaultValue={params.q} placeholder="Agency name" />
          </label>
          <Button type="submit">Search</Button>
        </form>
        <FilterSelect value={params.filter} onChange={(v) => set("show", v === "open" ? null : v)} />
      </div>

      {total === 0 ? (
        <EmptyState title={params.filter === "open" && !params.q ? "Nothing left to decide" : "No rows match"}>
          {params.filter === "open" && !params.q
            ? "Every row of this import is decided or invalid. Pick Done or Invalid under Show to see them."
            : "Change what to show or clear the search."}
        </EmptyState>
      ) : (
        <>
          <div key={tableKey} aria-busy={isPending}>
            <p className={k.small}>{`${range} · in file order`}</p>
            <TableCard>
              <div className={k.tableWrap}>
                <table className={k.table}>
                  <thead>
                    <tr>
                      {closed ? null : (
                        <th scope="col" style={{ width: 44 }}>
                          <label className={k.cb}>
                            <input
                              type="checkbox"
                              aria-label="Select all"
                              checked={allTicked}
                              disabled={approvableOnPage.length === 0}
                              onChange={() => setSelected(allTicked ? new Set() : new Set(approvableOnPage.map((r) => r.id)))}
                            />
                          </label>
                        </th>
                      )}
                      <th scope="col">Line</th>
                      <th scope="col">Agency</th>
                      <th scope="col">State</th>
                      <th scope="col">What we found</th>
                      <th scope="col">
                        <span className={k.visuallyHidden}>Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const word = PREVIEW_STATE_WORDS[r.state];
                      return (
                        <tr key={r.id}>
                          {closed ? null : (
                            <td>
                              {isApprovable(r) ? (
                                <label className={k.cb}>
                                  <input
                                    type="checkbox"
                                    aria-label={`Select ${r.name ?? `line ${r.rowNumber}`}`}
                                    checked={selected.has(r.id)}
                                    onChange={() => toggle(r.id)}
                                  />
                                </label>
                              ) : null}
                            </td>
                          )}
                          <td className={k.num}>{String(r.rowNumber)}</td>
                          <td>
                            {r.state === "invalid" ? (
                              <span className={k.small} style={{ overflowWrap: "anywhere" }}>
                                {rawLine(r) || "Empty row"}
                              </span>
                            ) : (
                              <div className={k.stack} style={{ gap: 2 }}>
                                <b>{r.name ?? "—"}</b>
                                {r.nativeName && <span className={k.small}>{r.nativeName}</span>}
                                <span className={k.small}>{details(r)}</span>
                                <ParentLine row={r} />
                              </div>
                            )}
                          </td>
                          <td>{word.label}</td>
                          <td>
                            <FoundCell row={r} />
                          </td>
                          <td>
                            {!closed && isOpen(r) && (
                              <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "nowrap" }}>
                                {r.state === "review" && r.matchAccountId && (
                                  <Button
                                    aria-busy={busy === `${r.id}:match`}
                                    disabled={busy !== null}
                                    aria-label={`Match ${r.name ?? ""} to ${r.matchName ?? "the agency we have"}`}
                                    onClick={() =>
                                      run(`${r.id}:match`, () =>
                                        decideImportRowAction({
                                          rowId: r.id,
                                          decision: "match",
                                        }),
                                      )
                                    }
                                  >
                                    Match
                                  </Button>
                                )}
                                {r.state !== "new" && (
                                  <Button
                                    variant="text"
                                    disabled={busy !== null}
                                    aria-label={`Add ${r.name ?? ""} as a new agency`}
                                    onClick={() => setNewFor(r)}
                                  >
                                    New
                                  </Button>
                                )}
                                <Button
                                  variant="text"
                                  aria-busy={busy === `${r.id}:skip`}
                                  disabled={busy !== null}
                                  aria-label={`Skip ${r.name ?? ""}`}
                                  onClick={() =>
                                    run(`${r.id}:skip`, () =>
                                      decideImportRowAction({
                                        rowId: r.id,
                                        decision: "skip",
                                      }),
                                    )
                                  }
                                >
                                  Skip
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </TableCard>
          </div>
          {pageCount > 1 && (
            <div className={k.row} style={{ justifyContent: "center", gap: "var(--s5)" }}>
              <Button
                variant="text"
                disabled={page <= 1 || isPending}
                onClick={() =>
                  go(
                    hrefFor(batch.id, params, {
                      page: page - 1 > 1 ? String(page - 1) : null,
                    }),
                  )
                }
              >
                Previous
              </Button>
              <span className={`${k.small} ${k.num}`}>{`Page ${page} of ${pageCount} · ${range}`}</span>
              <Button variant="text" disabled={page >= pageCount || isPending} onClick={() => go(hrefFor(batch.id, params, { page: String(page + 1) }))}>
                Next
              </Button>
            </div>
          )}
        </>
      )}

      <ConfirmWithReasonModal
        isOpen={newFor !== null}
        title="Add as a new agency?"
        subtitle={newFor?.matchName ? `It looks like ${newFor.matchName}, which we already have.` : undefined}
        reasonLabel="Why is it a different agency?"
        reasonHelp="Kept in the history with your name."
        confirmText="Add as new"
        isLoading={newFor !== null && busy === `${newFor.id}:new`}
        onDismiss={() => setNewFor(null)}
        onConfirm={(reason) => {
          const row = newFor;
          if (!row) return;
          run(
            `${row.id}:new`,
            () => decideImportRowAction({ rowId: row.id, decision: "new", reason }),
            () => setNewFor(null),
          );
        }}
      />
    </div>
  );
}

/** "Matches <agency> (92% alike)" with a link; for done rows, what it became. */
function FoundCell({ row: r }: { row: ImportRowView }) {
  if (r.state === "invalid") {
    return <span className={k.errorText}>{r.error ?? "This row has a problem."}</span>;
  }
  if (r.state === "unchecked") return <Muted>Not checked yet</Muted>;
  if (r.state === "skipped") {
    return (
      <Muted>{r.blockStrength === "never" ? "Skipped: this name is blocked (Never)" : r.decisionReason ? `Skipped: ${r.decisionReason}` : "Skipped"}</Muted>
    );
  }
  if ((r.state === "added" || r.state === "linked") && r.accountId) {
    return (
      <div className={k.stack} style={{ gap: 2 }}>
        <span className={k.small}>{r.state === "added" ? "Added as" : "Linked to"}</span>
        <Link href={`/accounts/${r.accountId}`}>{r.accountName ?? "the agency"}</Link>
        {r.decisionReason && <span className={k.small}>{`Reason: ${r.decisionReason}`}</span>}
      </div>
    );
  }
  const blocked =
    r.blockStrength === "block" ? (
      <span className={k.small} style={{ fontWeight: 600, color: "var(--ink)" }}>
        This name was blocked before. Decide if it should come in.
      </span>
    ) : null;
  if (r.matchAccountId && r.matchName) {
    const words = matchWords(r.matchKind, r.matchScore);
    return (
      <div className={k.stack} style={{ gap: 2 }}>
        <span className={k.small}>{r.state === "review" ? "Looks a bit like" : "Matches"}</span>
        <Link href={`/accounts/${r.matchAccountId}`}>{r.matchName}</Link>
        {words && <span className={k.small}>{`(${words})`}</span>}
        {blocked}
      </div>
    );
  }
  return (
    <div className={k.stack} style={{ gap: 2 }}>
      <Muted>No agency like it yet</Muted>
      {blocked}
    </div>
  );
}

/** "Parent account: X" (linked or found), or the named parent that is not found yet. */
function ParentLine({ row: r }: { row: ImportRowView }) {
  if (!r.parentName && !r.parentAccountId) return null;
  if (r.parentAccountId) {
    return (
      <span className={k.small}>
        Parent account: <Link href={`/accounts/${r.parentAccountId}`}>{r.parentAccountName ?? r.parentName ?? "the parent"}</Link>
      </span>
    );
  }
  const done = r.state === "added" || r.state === "linked" || r.state === "skipped";
  return (
    <span className={k.small} style={done ? undefined : { fontWeight: 600, color: "var(--ink)" }}>
      {done
        ? `Parent account "${r.parentName}" was not found; added without a parent.`
        : `Parent account "${r.parentName}" is not in Secura yet. Add it first, or this agency comes in without a parent.`}
    </span>
  );
}
