"use client";

// `/accounts/[id]/review` fact list (plan Part G, owner 18 Nov 2026): one row per fact group (the same fact joined
// across pages, `server/fact-groups.ts`), sections in question order, "already known" facts folded at the end of each
// section, row checkboxes with a bulk bar. Every write goes through the fact-group actions or the existing review
// actions; nothing here decides anything on its own.
import { useState, useTransition } from "react";
import Link from "next/link";
import { QuoteText } from "@/modules/extraction";
import {
  Button,
  Card,
  DotWord,
  EmptyState,
  Modal,
  PriorityPill,
  RowCheckbox,
  Selection,
  SelectAllCheckbox,
  Small,
  Stack,
  Tag,
  formatDay,
  kitStyles as s,
} from "@/shared/kit";
import { CONFIDENCE_WORDS, TIER_WORDS, V7_SIGNAL_WORDS } from "@/shared/ui/words";
import { V7_REVIEW_WORDS } from "@/shared/ui/words-v7-admin";
import type { ReviewQuestion } from "../../rules/answers";
import { acceptFactGroupAction, addFactGroupAsProofAction } from "../../server/fact-group-actions";
import type { FactGroupView } from "../../server/fact-groups";
import type { ReviewGroupView } from "../../server/review-types";
import { FACT_REVIEW_WORDS as F, FIELD_LABELS, REVIEW_LABELS } from "./labels";
import { EditModal, Highlighted, RejectModal, WhoIsThis, useAfter, wordsBlocks } from "./review-kit";
import { secondReaderLine } from "./second-reader";

const W = V7_REVIEW_WORDS.account;
const QUESTIONS: ReviewQuestion[] = ["dock", "stage", "money", "people", "date"];
const PAGE = 20;
const STATUS_TONE = { new: "accounts", changes: "signals", contradicts: "signals", known: undefined } as const;

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
/**
 * The fact in one readable line: a stage in its word, money with its field names, the rest as the review row's
 * summary; values separated by commas (no "A · B · C" chains, skill Part 2).
 */
function factLine(g: FactGroupView): string {
  const lead = g.lead;
  const date = lead.date ? `, ${lead.date.value}` : "";
  if (g.question === "stage") {
    const v = lead.answers.find((a) => a.field === "stage")?.value ?? "";
    return `${V7_SIGNAL_WORDS.stages[v.toLowerCase()] ?? v}${date}`;
  }
  if (g.question === "money") return `${lead.answers.map((a) => `${FIELD_LABELS[a.field] ?? a.field}: ${a.value}`).join(", ")}${date}`;
  if (g.question === "dock") {
    // A dock reads as a dock even when the page names no maker (owner, 18 Nov 2026: a bare site name said nothing).
    const value = (field: string) => lead.answers.find((a) => a.field === field)?.value ?? null;
    const parts = [`${FIELD_LABELS.vendor}: ${value("vendor") ?? F.makerNotNamed}`];
    for (const field of ["model", "count", "site"]) {
      const v = value(field);
      if (v) parts.push(`${FIELD_LABELS[field] ?? field}: ${v}`);
    }
    return `${parts.join(", ")}${date}`;
  }
  return lead.summary.split(" · ").join(", ");
}

/** What blocks or flags a fact, in one tinted note under its headline: the thing to do first, then the reviewer's note. */
function AttentionNote({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <div role="note" style={{ background: "var(--warn-soft)", color: "var(--warn-ink)", borderRadius: "var(--radius)", padding: "var(--s2) var(--s3)" }}>
      <Stack gap={1}>
        {lines.map((l) => (
          <span key={l} className={s.small} style={{ color: "inherit" }}>
            {l}
          </span>
        ))}
      </Stack>
    </div>
  );
}

/** A stable, URL-safe anchor for a fact row (the key holds page ids and values). */
const anchorOf = (g: FactGroupView) => `fact-${g.answerIds[0] ?? g.key.length}`;

type Run = (jobs: Array<() => Promise<{ ok: boolean; message: string }>>) => Promise<boolean>;

/** Runs actions one after another (each re-checks its fact on the server), then one toast and one refresh. */
function useRun(): [boolean, Run] {
  const [pending, start] = useTransition();
  const after = useAfter();
  const run: Run = (jobs) =>
    new Promise((resolve) =>
      start(async () => {
        let done = 0;
        let firstError: string | null = null;
        let lastOk = "";
        for (const job of jobs) {
          const r = await job();
          if (r.ok) {
            done += 1;
            lastOk = r.message;
          } else firstError ??= r.message;
        }
        const failed = jobs.length - done;
        if (jobs.length === 1) after(firstError ? { ok: false, message: firstError } : { ok: true, message: lastOk });
        else {
          const message = F.done(done, jobs.length, firstError);
          // Nothing done is a failure; a partial run says how many were not done and why, in one toast.
          if (done === 0) after({ ok: false, message });
          else after({ ok: true, message }, { partial: failed > 0 });
        }
        resolve(failed === 0);
      }),
    );
  return [pending, run];
}

const acceptJob = (accountId: string, g: FactGroupView) => () => acceptFactGroupAction({ accountId, answerIds: g.answerIds });
const proofJob = (accountId: string, g: FactGroupView) => () => addFactGroupAsProofAction({ accountId, answerIds: g.answerIds });
const canAccept = (g: FactGroupView) => g.status !== "known" && g.question !== "date" && g.lead.blocker === null;

/** The whole list: sections, the bulk bar and "Accept all shown that agree". */
export function FactReview({ accountId, groups }: { accountId: string; groups: FactGroupView[] }) {
  const byKey = new Map(groups.map((g) => [g.key, g]));
  const agreed = groups.filter((g) => g.agreed && canAccept(g));
  const [pending, run] = useRun();
  if (groups.length === 0) {
    return (
      <Card>
        <EmptyState title={F.empty} />
      </Card>
    );
  }
  return (
    <Selection
      bulk={(ids, clear) => {
        const chosen = ids.flatMap((k) => byKey.get(k) ?? []);
        const toAccept = chosen.filter(canAccept);
        const toProof = chosen.filter((g) => g.status === "known");
        return (
          <>
            <Button disabled={pending || toAccept.length === 0} onClick={() => void run(toAccept.map((g) => acceptJob(accountId, g))).then(clear)}>
              {`${F.acceptSelected} (${toAccept.length})`}
            </Button>
            {toProof.length > 0 ? (
              <Button disabled={pending} onClick={() => void run(toProof.map((g) => proofJob(accountId, g))).then(clear)}>
                {`${F.addSelectedAsProof} (${toProof.length})`}
              </Button>
            ) : null}
          </>
        );
      }}
    >
      <Stack gap={4}>
        <div className={s.row} style={{ justifyContent: "space-between" }}>
          <span className={s.row} style={{ gap: "var(--s2)", paddingLeft: 14 }}>
            <SelectAllCheckbox ids={groups.map((g) => g.key)} />
            <Small>Words like “will”, “plans to” or “aims to” never mean the drones are in use.</Small>
          </span>
          <Modal
            trigger={F.acceptAgreed(agreed.length)}
            triggerVariant="primary"
            triggerDisabled={agreed.length === 0}
            title={F.acceptAgreedTitle}
            description={F.acceptAgreedBody}
          >
            {(close) => (
              <Stack gap={3}>
                <ul className={s.plainList}>
                  {agreed.map((g) => (
                    <li key={g.key}>
                      <Small>{W.questions[g.question]}</Small> {factLine(g)}
                    </li>
                  ))}
                </ul>
                <div className={s.row} style={{ justifyContent: "flex-end" }}>
                  <Button variant="text" onClick={close}>
                    {W.cancel}
                  </Button>
                  <Button
                    variant="primary"
                    disabled={pending}
                    onClick={() =>
                      void run(
                        agreed.map((g) => acceptJob(accountId, g)),
                      ).then(close)
                    }
                  >
                    {F.acceptAgreedConfirm(agreed.length)}
                  </Button>
                </div>
              </Stack>
            )}
          </Modal>
        </div>
        {QUESTIONS.map((q) => {
          const rows = groups.filter((g) => g.question === q);
          return rows.length ? <QuestionCard key={q} question={q} groups={rows} accountId={accountId} /> : null;
        })}
      </Stack>
    </Selection>
  );
}

function QuestionCard({ question, groups, accountId }: { question: ReviewQuestion; groups: FactGroupView[]; accountId: string }) {
  const [shown, setShown] = useState(PAGE);
  const [pending, run] = useRun();
  const open = groups.filter((g) => g.status !== "known");
  const known = groups.filter((g) => g.status === "known");
  return (
    <Card
      flush
      label={W.questions[question]}
      title={
        <>
          {W.questions[question]} <Small>{groups.length.toLocaleString("en-GB")}</Small>
        </>
      }
    >
      {open.slice(0, shown).map((g) => (
        <FactRow key={g.key} group={g} accountId={accountId} />
      ))}
      {open.length > shown ? (
        <div style={rowPad}>
          <button type="button" className={s.textBtn} onClick={() => setShown((n) => n + PAGE)}>
            {F.showMore(Math.min(PAGE, open.length - shown))}
          </button>
        </div>
      ) : null}
      {known.length > 0 ? (
        <details className={s.disclose} style={{ ...rowPad, paddingTop: 0, paddingBottom: 0 }} open={open.length === 0}>
          <summary>{F.knownFold(known.length)}</summary>
          <Stack gap={2}>
            <div className={s.row} style={{ justifyContent: "space-between" }}>
              <Small>{F.knownFoldHint}</Small>
              <Button disabled={pending} onClick={() => void run(known.map((g) => proofJob(accountId, g)))}>
                {`${F.addAllAsProof} (${known.length})`}
              </Button>
            </div>
          </Stack>
          <div style={{ margin: "0 calc(-1 * var(--s5))" }}>
            {known.map((g) => (
              <FactRow key={g.key} group={g} accountId={accountId} />
            ))}
          </div>
        </details>
      ) : null}
    </Card>
  );
}

const rowPad = { padding: "var(--s3) var(--s5)", borderTop: "1px solid var(--hairline)" } as const;

/** One fact: checkbox, the fact with its status and why it matters, its sources line, actions; expand for every page. */
function FactRow({ group: g, accountId }: { group: FactGroupView; accountId: string }) {
  const after = useAfter();
  const [pending, run] = useRun();
  const lead = g.lead;
  const pages = [lead, ...g.others];
  // The second reader's verdict and reason on every row (S-local-59): red when Wrong / Not supported, muted otherwise.
  const second = secondReaderLine(g.verdict, pages.flatMap((p) => p.answers));
  const flagged = second.flagged;
  const needPerson = lead.blocker?.problem === "need_person";
  const canEdit = lead.editable.length > 0 && g.question !== "date" && !needPerson && g.status !== "known";
  const newest = formatDay(g.newestSeen);
  const meta = [F.sources(g.pageCount), g.bestTier ? TIER_WORDS[g.bestTier].label : null, newest ? F.newest(newest) : null].filter(Boolean).join(", ");
  const blocked = lead.blocker !== null && !needPerson;
  // Blocked but fixable in Edit: Edit and accept is the row's button and the greyed Accept is not shown.
  const editIsMain = blocked && canEdit;
  const attention = [
    blocked && lead.blocker ? (lead.blocker.problem === "date_only" ? REVIEW_LABELS.dateOnly : lead.blocker.message) : null,
    lead.dateLeftOpen ? REVIEW_LABELS.dateOtherPage : null,
    flagged ? second.text : null,
  ].filter((l): l is string => l !== null);
  return (
    <div id={anchorOf(g)} style={{ ...rowPad, display: "flex", gap: "var(--s3)", alignItems: "flex-start", flexWrap: "wrap" }}>
      <div style={{ paddingTop: 10 }}>
        <RowCheckbox id={g.key} label={`Select ${factLine(g)}`} />
      </div>
      <div style={{ flex: "1 1 320px", minWidth: 0 }}>
        <Stack gap={1}>
          <div className={s.row} style={{ gap: "var(--s2)" }}>
            {g.priority ? <PriorityPill label={F.priority} /> : null}
            <b style={{ overflowWrap: "anywhere" }}>{factLine(g)}</b>
            <Tag tone={STATUS_TONE[g.status]}>{F.status[g.status]}</Tag>
          </div>
          <AttentionNote lines={attention} />
          {flagged ? null : <Small>{second.text}</Small>}
          {g.priority ? <Small>{`${V7_SIGNAL_WORDS.whyItMatters}: ${V7_SIGNAL_WORDS.priorityRules[g.priority]}`}</Small> : null}
          {g.matchedClaim ? (
            <Small>
              {`${F.alreadyAccepted} `}
              <Link href={`/claims/${g.matchedClaim.id}`}>{g.matchedClaim.sentence}</Link>
              {g.matchedClaim.when ? `, ${g.matchedClaim.when}` : ""}
            </Small>
          ) : null}
          <span className={s.small} style={{ display: "flex", gap: "var(--s2)", flexWrap: "wrap", alignItems: "center" }}>
            <span>{g.status === "known" ? meta : `${meta}. ${F.ifAccepted}`}</span>
            <DotWord value={g.wouldBe}>{CONFIDENCE_WORDS[g.wouldBe].label}</DotWord>
          </span>
          <PageQuote page={lead} />
          {g.others.length > 0 ? (
            <details>
              <summary className={`${s.small} ${s.textBtn}`} style={{ cursor: "pointer", width: "fit-content" }}>
                {F.otherSources(g.others.length)}
              </summary>
              <div style={{ paddingTop: "var(--s2)" }}>
                <Stack gap={3}>
                  {g.others.map((p) => (
                    <PageQuote key={p.key} page={p} />
                  ))}
                </Stack>
              </div>
            </details>
          ) : null}
        </Stack>
      </div>
      <div className={s.row} style={{ gap: "var(--s2)", flex: "0 1 auto" }}>
        {g.question === "date" ? null : g.status === "known" ? (
          <Button disabled={pending} onClick={() => void run([proofJob(accountId, g)])}>
            {F.addAsProof}
          </Button>
        ) : needPerson ? (
          <WhoIsThis group={lead} accountId={accountId} after={after} />
        ) : editIsMain ? null : (
          <Button disabled={pending || lead.blocker !== null} onClick={() => void run([acceptJob(accountId, g)])}>
            {F.accept}
          </Button>
        )}
        {canEdit ? <EditModal group={lead} accountId={accountId} after={after} /> : null}
        <RejectModal answerIds={g.answerIds} summary={factLine(g)} accountId={accountId} after={after} />
      </div>
    </div>
  );
}

/** One page of a fact: publisher, date, tier and origin, then its words with the values in bold. */
function PageQuote({ page: p }: { page: ReviewGroupView }) {
  const blocks = wordsBlocks([...p.answers, ...(p.date ? [p.date] : [])]);
  return (
    <div style={{ borderLeft: "2px solid var(--hairline)", paddingLeft: "var(--s3)", minWidth: 0 }}>
      <Stack gap={1}>
        <span className={s.small}>
          {p.page ? (
            <>
              <Link href={p.page.href} title={F.pageLink}>
                {host(p.page.url)}
              </Link>
              {`, ${[p.page.seen, TIER_WORDS[p.page.tier].label, W.sources[p.origin]].filter(Boolean).join(", ")}`}
            </>
          ) : (
            W.sources[p.origin]
          )}
        </span>
        {blocks.map((b) => (
          <Stack key={b.words} gap={1}>
            {p.page?.english && !b.english ? (
              <span style={{ overflowWrap: "anywhere" }}>
                <Highlighted words={b.words} values={b.rows.map((r) => r.value)} />
              </span>
            ) : (
              // English first, the original (with its values in bold) under it (owner, 18 Nov 2026).
              <QuoteText
                text={b.words}
                english={b.english}
                sourceItemId={p.page?.sourceItemId ?? null}
                quoted={false}
                original={<Highlighted words={b.words} values={b.rows.map((r) => r.value)} />}
              />
            )}
          </Stack>
        ))}
      </Stack>
    </div>
  );
}
