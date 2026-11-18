"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Checkbox, EmptyState, PageHeader, TableCard } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { DoneCard } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS, NAME_KIND_WORDS } from "@/shared/ui/words";
import { BLOCK_STRENGTHS, BLOCK_TARGET_KINDS, blockTargetHref, formatDay, reasonWord } from "../rules/vocab";
import { unblockAction } from "../server/actions";
import type { BlockListParams, BlockListResult, BlockRow } from "../server/types";
import b from "./blocking.module.css";

const ALL = "all";
type Key = "kind" | "strength" | "undone" | "q" | "page";

function hrefFor(params: BlockListParams, overrides: Partial<Record<Key, string | null>>): string {
  const merged: Record<Key, string | null> = {
    kind: params.kind,
    strength: params.strength,
    undone: params.showUndone ? "1" : null,
    q: params.q || null,
    page: null, // any filter change starts again at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/blocked?${s}` : "/blocked";
}

/** `/blocked` header: eyebrow, H1 + muted count, Block vs Never in one line each. */
export function BlockedHeader({ total }: { total?: number }) {
  return (
    <PageHeader
      eyebrow="Library"
      title={
        <>
          Blocked
          {total !== undefined ? <span className={k.muted}>{` ${total.toLocaleString("en-GB")}`}</span> : null}
        </>
      }
      description={
        <span className={b.stack} style={{ gap: 2, maxWidth: 760 }}>
          <span>
            <b>{`${BLOCK_STRENGTH_WORDS.block.action}: `}</b>
            {BLOCK_STRENGTH_WORDS.block.hint}
          </span>
          <span>
            <b>{`${BLOCK_STRENGTH_WORDS.never.action}: `}</b>
            {BLOCK_STRENGTH_WORDS.never.hint}
          </span>
          <span className={k.small}>Anyone can unblock. Every change is kept in the history.</span>
        </span>
      }
    />
  );
}

function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onChange,
}: {
  label: string;
  value: string | null;
  options: { value: string; title: string }[];
  allLabel: string;
  onChange: (value: string | null) => void;
}) {
  return (
    <label className={k.field} style={{ width: "100%", maxWidth: 200 }}>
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

const Muted = ({ children }: { children: string }) => <span className={k.muted}>{children}</span>;

const Num = ({ children }: { children: string }) => <span className={k.num}>{children}</span>;

function kindText(r: BlockRow): string {
  if (r.targetKind === "name_spelling" && r.entityKind) return `${BLOCK_TARGET_WORDS.name_spelling}, ${NAME_KIND_WORDS[r.entityKind]}`;
  return BLOCK_TARGET_WORDS[r.targetKind];
}

/** `/blocked`: everything blocked, filtered and paged (Dock Radar operating table). */
export function BlockedListView({ result, params }: { result: BlockListResult; params: BlockListParams }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: Key, value: string | null) => go(hrefFor(params, { [key]: value }));

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);
  const range = `${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")}`;
  const clearAll = () => go(hrefFor(params, { kind: null, strength: null, q: null }));

  function unblock(r: BlockRow) {
    setBusyId(r.id);
    setError(null);
    startTransition(async () => {
      const res = await unblockAction({ blockId: r.id });
      setBusyId(null);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setDone(res.message);
      requestNavCountsRefresh();
      router.refresh();
    });
  }

  const chips: { key: Key; label: string }[] = [];
  if (params.kind)
    chips.push({
      key: "kind",
      label: `What: ${BLOCK_TARGET_WORDS[params.kind]}`,
    });
  if (params.strength)
    chips.push({
      key: "strength",
      label: `Strength: ${BLOCK_STRENGTH_WORDS[params.strength].label}`,
    });
  if (params.q) chips.push({ key: "q", label: `Search: ${params.q}` });

  return (
    <div className={b.stack} style={{ gap: "var(--s4)" }} aria-busy={isPending}>
      {chips.length > 0 && (
        <div className={b.wrap}>
          {chips.map((c) => (
            <span key={c.key} className={k.tag} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {c.label}
              <button
                type="button"
                className={k.textBtn}
                style={{ minHeight: 0, padding: 0 }}
                aria-label={`Remove filter ${c.label}`}
                onClick={() => set(c.key, null)}
              >
                ×
              </button>
            </span>
          ))}
          <Button variant="text" onClick={clearAll}>
            Clear all
          </Button>
        </div>
      )}

      <div className={b.wrap} style={{ alignItems: "flex-end", gap: "var(--s4)" }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("q");
            set("q", typeof v === "string" && v.trim() ? v.trim() : null);
          }}
          className={b.wrap}
          style={{ alignItems: "flex-end" }}
        >
          <label className={k.field} style={{ flex: "1 1 200px", maxWidth: 260 }}>
            <span className={k.small}>Find</span>
            <input className={k.control} name="q" type="search" defaultValue={params.q} placeholder="Name, website or note" />
          </label>
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>
        <FilterSelect
          label="What"
          allLabel="Everything"
          value={params.kind}
          options={BLOCK_TARGET_KINDS.map((kd) => ({
            value: kd,
            title: BLOCK_TARGET_WORDS[kd],
          }))}
          onChange={(v) => set("kind", v)}
        />
        <FilterSelect
          label="Strength"
          allLabel="Block and Never"
          value={params.strength}
          options={BLOCK_STRENGTHS.map((s) => ({
            value: s,
            title: BLOCK_STRENGTH_WORDS[s].label,
          }))}
          onChange={(v) => set("strength", v)}
        />
        <Checkbox label="Show unblocked history" checked={params.showUndone} onChange={(e) => set("undone", e.target.checked ? "1" : null)} />
      </div>

      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
      {error && (
        <p className={k.errorText} role="alert">
          {error}{" "}
          <button type="button" className={k.textBtn} onClick={() => setError(null)}>
            Dismiss
          </button>
        </p>
      )}

      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState
            title="Nothing blocked matches these filters"
            action={
              <Button variant="secondary" onClick={clearAll}>
                Clear filters
              </Button>
            }
          >
            Clear the filters to see everything blocked.
          </EmptyState>
        ) : (
          <EmptyState title="Nothing is blocked">Nothing is blocked. Use Block or Never on a person, organisation, name or website.</EmptyState>
        )
      ) : (
        <div>
          <p className={k.small} style={{ marginBottom: "var(--s2)" }}>
            <span className={k.num}>{`${range}, newest first`}</span>
          </p>
          <TableCard>
            <div className={k.tableWrap}>
              <table className={k.table}>
                <thead>
                  <tr>
                    <th scope="col">What</th>
                    <th scope="col">Strength</th>
                    <th scope="col">Why</th>
                    <th scope="col">Note</th>
                    <th scope="col">Blocked by</th>
                    <th scope="col">When</th>
                    <th scope="col">Came back</th>
                    <th scope="col" aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const href = blockTargetHref(r);
                    const undone = r.undoneAt !== null;
                    return (
                      <tr key={r.id}>
                        <td>
                          <div className={b.stack} style={{ gap: 2 }}>
                            {href ? (
                              <AppLink href={href} size="small">
                                {r.label}
                              </AppLink>
                            ) : (
                              <b>{r.label}</b>
                            )}
                            <span className={k.small}>{kindText(r)}</span>
                          </div>
                        </td>
                        <td>
                          {undone ? (
                            <Muted>Unblocked</Muted>
                          ) : (
                            <span className={r.strength === "never" ? b.danger : undefined} style={{ fontWeight: 500 }}>
                              {BLOCK_STRENGTH_WORDS[r.strength].label}
                            </span>
                          )}
                        </td>
                        <td>{reasonWord(r.reason)}</td>
                        <td>{r.note ? r.note : <Muted>—</Muted>}</td>
                        <td>{r.blockedByName ? r.blockedByName : <Muted>Someone</Muted>}</td>
                        <td>
                          <div className={b.stack} style={{ gap: 2 }}>
                            <Num>{formatDay(r.blockedAt) ?? "—"}</Num>
                            {undone && (
                              <span className={k.small}>{`Unblocked${r.undoneByName ? ` by ${r.undoneByName}` : ""} on ${formatDay(r.undoneAt) ?? "—"}`}</span>
                            )}
                          </div>
                        </td>
                        <td>
                          {r.hitCount === 0 ? (
                            <Muted>Not yet</Muted>
                          ) : (
                            <div className={b.stack} style={{ gap: 2 }}>
                              <Num>{`${r.hitCount} ${r.hitCount === 1 ? "time" : "times"}`}</Num>
                              <span className={k.small}>{`last ${formatDay(r.lastHitAt) ?? "—"}`}</span>
                            </div>
                          )}
                        </td>
                        <td>
                          {undone ? null : (
                            <Button
                              variant="text"
                              disabled={busyId !== null}
                              aria-busy={busyId === r.id}
                              aria-label={`Unblock ${r.label}`}
                              onClick={() => unblock(r)}
                            >
                              Unblock
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </TableCard>
          {pageCount > 1 && (
            <div className={k.tableFoot} style={{ justifyContent: "center", gap: "var(--s4)" }}>
              <Button
                variant="text"
                disabled={page <= 1 || isPending}
                onClick={() =>
                  go(
                    hrefFor(params, {
                      page: page - 1 > 1 ? String(page - 1) : null,
                    }),
                  )
                }
              >
                Previous
              </Button>
              <span className={k.small}>{`Page ${page} of ${pageCount}, ${range}`}</span>
              <Button variant="text" disabled={page >= pageCount || isPending} onClick={() => go(hrefFor(params, { page: String(page + 1) }))}>
                Next
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
