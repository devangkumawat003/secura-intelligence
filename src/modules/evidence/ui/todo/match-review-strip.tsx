"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Banner, Button, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AGENCY_TYPES, AGENCY_TYPE_LABELS, type AgencyType } from "@/modules/accounts";
import { AppLink } from "@/shared/ui/app-link";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { SectionCard } from "@/shared/ui/section-card";
import { INBOX_WORDS, SUGGESTION_WORDS, alikePercent } from "@/shared/ui/words";
import e from "../evidence.module.css";
import { createAccountsFromPendingNamesAction, dismissPendingNameAction, type BulkCreateResult } from "../../server/resolve/actions";

const QUESTION_WORDS: Record<string, string> = { dock: "dock", stage: "stage", money: "money", people: "who leads", date: "dates" };

/** One pending name (a spelling and country) with its pages and parked suggestions (v_pending_names). */
export type PendingName = {
  key: string;
  name: string;
  /** The English name the reader gave (null when the name is English already). */
  nameEnglish: string | null;
  /** The agency's own website, when the page stated it. */
  domain: string | null;
  /** Which questions the parked suggestions answer (dock, stage, money, people, date). */
  questions: string[];
  country: string | null;
  mentionIds: string[];
  pages: { id: string; title: string }[];
  parked: number;
  bestScore: number | null;
  hasCandidate: boolean;
  suggestedAgencyType: string | null;
  firstSeenOn: string;
};

/** Inbox › Match review: names the AI found that match no account; Add / Approve selected / Add all shown / Not relevant. */
export function MatchReviewStrip({ names, total }: { names: readonly PendingName[]; total: number }) {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BulkCreateResult | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dismissing, setDismissing] = useState<PendingName | null>(null);
  const router = useRouter();
  const done = (r: BulkCreateResult) => {
    setMessage(r);
    if (r.ok) {
      setSelected(new Set());
      requestNavCountsRefresh();
      router.refresh();
    }
  };
  // The type a person picked on the row wins; else the suggested one (only real public-safety types count).
  const [picked, setPicked] = useState<Record<string, AgencyType>>({});
  const typeOf = (n: PendingName): AgencyType | null =>
    picked[n.key] ?? ((AGENCY_TYPES as readonly string[]).includes(n.suggestedAgencyType ?? "") ? (n.suggestedAgencyType as AgencyType) : null);
  const add = (list: readonly PendingName[]) =>
    start(async () => done(await createAccountsFromPendingNamesAction({ rows: list.map((n) => ({ mentionIds: n.mentionIds, agencyType: typeOf(n) })) })));
  // Add all / Approve selected take only names with a type and no close match; the rest wait for a person.
  const ready = (n: PendingName) => !(n.bestScore !== null && n.bestScore > 0.6) && typeOf(n) !== null;
  const addable = names.filter(ready);
  const untyped = names.filter((n) => typeOf(n) === null).length;
  return (
    <SectionCard title={`${INBOX_WORDS.matchReview} (${total})`} about="Names the AI found on pages that match no account you hold. Their suggestions wait underneath and follow the account you choose. A name that looks like an account you already have is held for a look.">
      {names.length === 0 ? (
        <span className={k.muted}>No name is waiting.</span>
      ) : (
        <div className={k.stack} style={{ gap: "var(--s3)" }}>
          <div className={e.actions}>
            <Button variant="primary" aria-busy={isPending} disabled={isPending || selected.size === 0} onClick={() => add(names.filter((n) => selected.has(n.key) && ready(n)))}>
              {`${INBOX_WORDS.addSelected} (${selected.size})`}
            </Button>
            <Button aria-busy={isPending} disabled={isPending || addable.length === 0} onClick={() => add(addable)}>
              {`${INBOX_WORDS.addAll} (${addable.length})`}
            </Button>
            <Button variant="text" onClick={() => setSelected(selected.size === names.length ? new Set() : new Set(names.map((n) => n.key)))}>
              {selected.size === names.length ? "Clear selection" : "Select all"}
            </Button>
            <AppLink href="/todo?show=new-agencies">One at a time (existing account, parent, website)</AppLink>
          </div>
          {untyped > 0 ? (
            <span className={k.small}>
              {`${untyped} name${untyped === 1 ? "" : "s"} without a public-safety type wait${untyped === 1 ? "s" : ""}: choose a type on the row to add ${untyped === 1 ? "it" : "them"}, or mark ${untyped === 1 ? "it" : "them"} not relevant.`}
            </span>
          ) : null}
          {message ? (
            <div role={message.ok ? "status" : "alert"}>
              <Banner>
                <span className={message.ok ? undefined : k.errorText}>{message.message}</span>
              </Banner>
            </div>
          ) : null}
          <div>
            {names.map((n) => {
              const strong = n.bestScore !== null && n.bestScore > 0.6;
              const type = typeOf(n);
              return (
                <div key={n.key} className={e.reviewRow}>
                  <label className={e.checkLabel}>
                    <input
                      type="checkbox"
                      checked={selected.has(n.key)}
                      disabled={strong || type === null}
                      onChange={(ev) => {
                        const isChecked = ev.target.checked;
                        setSelected((s) => {
                          const next = new Set(s);
                          if (isChecked) next.add(n.key);
                          else next.delete(n.key);
                          return next;
                        });
                      }}
                    />
                    <span>{n.nameEnglish ? `${n.name} — ${n.nameEnglish}` : n.name}</span>
                  </label>
                  <div className={e.grow}>
                    <div className={e.meta}>
                      <span className={k.small}>{[n.country, type ? AGENCY_TYPE_LABELS[type] : null, n.domain].filter(Boolean).join(", ") || "country unknown"}</span>
                      {n.questions.length > 0 ? <span className={k.small}>{`found: ${n.questions.map((q) => QUESTION_WORDS[q] ?? q).join(", ")}`}</span> : null}
                      <span className={k.small}>{`${n.parked} ${n.parked === 1 ? SUGGESTION_WORDS.one : SUGGESTION_WORDS.many}`}</span>
                      {strong ? <span className={k.small}>{`${INBOX_WORDS.needsReview}: looks like an account you hold (${alikePercent(n.bestScore ?? 0)})`}</span> : null}
                    </div>
                    <div className={e.meta}>
                      {n.pages.slice(0, 3).map((p) => (
                        <span key={p.id} className={k.small}>
                          <AppLink href={`/pages/${p.id}`}>{p.title.length > 60 ? `${p.title.slice(0, 57)}…` : p.title}</AppLink>
                        </span>
                      ))}
                      {n.pages.length > 3 ? <span className={k.small}>{`+${n.pages.length - 3} pages`}</span> : null}
                      <span className={k.small}>{`first seen ${n.firstSeenOn}`}</span>
                    </div>
                  </div>
                  <div className={e.actions}>
                    {!strong && type === null ? (
                      <select
                        className={k.control}
                        style={{ width: 220, maxWidth: "100%" }}
                        aria-label={`What kind of organisation is ${n.name}?`}
                        defaultValue=""
                        onChange={(ev) => {
                          const v = ev.target.value as AgencyType | "";
                          if (v) setPicked((p) => ({ ...p, [n.key]: v }));
                        }}
                      >
                        <option value="">Choose a type</option>
                        {AGENCY_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {AGENCY_TYPE_LABELS[t]}
                          </option>
                        ))}
                      </select>
                    ) : null}
                    {!strong ? (
                      <Button disabled={isPending || type === null} onClick={() => add([n])}>
                        Add
                      </Button>
                    ) : null}
                    <LinkButton variant="text" href="/todo?show=new-agencies">
                      {INBOX_WORDS.existing}
                    </LinkButton>
                    <Button variant="text" disabled={isPending} onClick={() => setDismissing(n)}>
                      {INBOX_WORDS.notRelevant}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <ConfirmWithReasonModal
        isOpen={dismissing !== null}
        title={`Not relevant: ${dismissing?.name ?? ""}`}
        subtitle="Its suggestions are rejected and the name will not come back."
        confirmText="Dismiss"
        minLength={3}
        isLoading={isPending}
        onDismiss={() => setDismissing(null)}
        onConfirm={(reason) =>
          start(async () => {
            if (!dismissing) return;
            done(await dismissPendingNameAction({ mentionIds: dismissing.mentionIds, reason }));
            setDismissing(null);
          })
        }
      />
    </SectionCard>
  );
}
