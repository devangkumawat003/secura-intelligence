"use client";

import { Banner, DataTable, EmptyState, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { INBOX_WORDS, SUGGESTION_WORDS, V7_ACCOUNT_WORDS } from "@/shared/ui/words";
import { REVIEW_COUNT_WORDS } from "@/shared/ui/words-review-counts";
import type { ProcessingError } from "../server/inbox";
import type { ReviewQueueRow } from "./steps";
import t from "./todo.module.css";

/** Inbox (P10c): accounts with AI suggestions pending review, then the machine work only a person can do. */
export function InboxHeader({ accounts, names, errors, aiPaused }: { accounts: number; names: number; errors: number; aiPaused: string | null }) {
  return (
    <div className={k.stack} style={{ gap: "var(--s4)" }}>
      <header className={k.pageHeader}>
        <div className={k.pageHeaderText}>
          <span className={k.small}>Today</span>
          <h1 className={k.headline}>{INBOX_WORDS.title}</h1>
          <p className={k.muted}>
            {`${accounts} account${accounts === 1 ? "" : "s"} with suggestions pending review, ${names} name${names === 1 ? "" : "s"} in match review, ${errors} processing error${errors === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className={k.pageHeaderActions}>
          <LinkButton variant="primary" href="/researcher">
            Ask the researcher
          </LinkButton>
          <LinkButton href="/todo#add">Add source</LinkButton>
        </div>
      </header>
      {aiPaused ? <Banner title="The AI is paused">{aiPaused}</Banner> : null}
    </div>
  );
}

export function PendingAccountsTable({ rows }: { rows: readonly ReviewQueueRow[] }) {
  if (rows.length === 0) {
    return <EmptyState title="Nothing pending review">When the AI reads a page about an account you hold, its suggestions wait here.</EmptyState>;
  }
  return (
    <div>
      {rows.map((r) => (
        <div key={r.accountId} className={t.row}>
          <div className={t.grow}>
            <AppLink href={`/accounts/${r.accountId}`}>{r.name}</AppLink>
            <span className={k.small}>{r.country ?? ""}</span>
          </div>
          <span className={t.meta}>
            <span className={k.small}>{`${r.openAnswers} ${r.openAnswers === 1 ? SUGGESTION_WORDS.one : SUGGESTION_WORDS.many}`}</span>
            {r.leadAnswers > 0 ? <span className={k.small}>{`Qualification: ${INBOX_WORDS.qualification.would}`}</span> : null}
            {r.flaggedAnswers > 0 ? <span className={k.small}>{`${r.flaggedAnswers} ${SUGGESTION_WORDS.verdict.wrong.toLowerCase()}`}</span> : null}
          </span>
          <LinkButton href={`/accounts/${r.accountId}/review`} aria-label={`Review ${r.name}`}>{`Review (${r.openAnswers})`}</LinkButton>
        </div>
      ))}
    </div>
  );
}

export function ProcessingErrorsStrip({ rows, total }: { rows: readonly ProcessingError[]; total: number }) {
  return (
    <SectionCard
      title={`${INBOX_WORDS.processingErrors} (${total})`}
      about="Pages the AI could not read: a cookie wall, a page that needs JavaScript, a PDF. Open the page to paste its text, or try the address again."
    >
      {rows.length === 0 ? (
        <span className={k.muted}>No processing error.</span>
      ) : (
        <DataTable
          caption={INBOX_WORDS.processingErrors}
          rows={[...rows]}
          rowKey={(r) => r.itemId}
          minWidth={800}
          columns={[
            {
              key: "page",
              header: V7_ACCOUNT_WORDS.sourceColumns.page,
              frozen: true,
              width: "360px",
              cell: (r) => <AppLink href={`/pages/${r.itemId}`}>{r.title}</AppLink>,
            },
            { key: "reason", header: "Reason", cell: (r) => r.reason },
            { key: "added", header: REVIEW_COUNT_WORDS.auto.cols.added, cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{r.addedOn}</span> },
            { key: "actions", header: REVIEW_COUNT_WORDS.auto.cols.actions, cell: () => <AppLink href="/todo#add">Paste the text instead</AppLink> },
          ]}
        />
      )}
    </SectionCard>
  );
}
