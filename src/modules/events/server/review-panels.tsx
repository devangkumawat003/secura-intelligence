import "server-only";
import { Card, Small, Stack, TextLink } from "@/shared/kit";
import { requireUser } from "@/shared/auth/session";
import { Icon } from "@/shared/shell/icons";
import { EVENT_WORDS } from "@/shared/ui/words";
import { EVENT_REVIEW_WORDS as W } from "@/shared/ui/words-v8-events";
import { EventRowProof } from "../ui/event-proof";
import { EventRowReview, KeepAllEventRowsButton } from "../ui/event-review";
import st from "../ui/events-v8.module.css";
import { getAccountPendingRows, getEditionPendingRows, type PendingEventRow } from "./review-queries";

// S-local-63: cards listing event rows pending review, each with its page, its words, Keep and Undo.

const roleWord = (r: PendingEventRow) =>
  r.kind === "appearance" ? ((EVENT_WORDS.appearanceRoles as Record<string, string>)[r.role] ?? r.role) : ((EVENT_WORDS.presenceRoles as Record<string, string>)[r.role] ?? r.role);
const who = (r: PendingEventRow) => r.personName ?? r.accountName ?? "";

/** One pending row: who, role (and the event when `withEvent`), the words on the page, Keep and Undo. */
export function PendingEventRowItem({ row, withEvent }: { row: PendingEventRow; withEvent: boolean }) {
  const label = `${who(row)}, ${roleWord(row)}${withEvent ? `, ${row.editionTitle}` : ""}`;
  return (
    <div className={st.sideItem}>
      <span>
        {row.personId ? <TextLink href={`/contacts/${row.personId}`}>{who(row)}</TextLink> : row.accountId ? <TextLink href={`/accounts/${row.accountId}`}>{who(row)}</TextLink> : who(row)}
        {", "}
        {roleWord(row)}
        {withEvent ? (
          <>
            {", "}
            <TextLink href={`/events/${row.editionId}`}>{row.editionTitle}</TextLink>
          </>
        ) : null}
      </span>
      <Small>{W.pendingReview}</Small>
      <EventRowProof sourceItemId={row.sourceItemId} words={row.words} />
      <EventRowReview row={{ kind: row.kind, id: row.id }} label={label} />
    </div>
  );
}

/** Edition Overview: every row pending review here, with Keep all for approvers. Nothing when none. */
export async function EditionPendingCard({ editionId, editionTitle }: { editionId: string; editionTitle: string }) {
  const [rows, user] = await Promise.all([getEditionPendingRows(editionId), requireUser()]);
  if (rows.length === 0) return null;
  const canKeepAll = user.tokenRole === "approver" || user.tokenRole === "admin";
  return (
    <Card
      title={
        <>
          {W.pendingReview} <Small>{rows.length}</Small>
        </>
      }
      icon={<Icon name="events" size={16} />}
      action={canKeepAll ? <KeepAllEventRowsButton editionId={editionId} label={editionTitle} /> : undefined}
    >
      <span id="pending-review" />
      <Stack gap={2}>
        <Small>{W.howTo}</Small>
        <div className={st.sideList}>
          {rows.map((r) => (
            <PendingEventRowItem key={`${r.kind}:${r.id}`} row={r} withEvent={false} />
          ))}
        </div>
      </Stack>
    </Card>
  );
}

/** Account record: event rows pending review for this account and its people. Nothing when none. */
export async function AccountPendingEventsCard({ accountId, compact = false }: { accountId: string; compact?: boolean }) {
  const rows = await getAccountPendingRows(accountId);
  if (rows.length === 0) return null;
  // Decision 30: on the account record this is one line; the rows are reviewed per event in the Review queue.
  if (compact)
    return (
      <section
        aria-label={W.events}
        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--s3)", flexWrap: "wrap", background: "var(--surface)", border: "1px solid var(--hairline)", borderRadius: "var(--radius-card)", padding: "var(--s3) var(--s5)" }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap" }}>
          <span style={{ fontWeight: 500 }}>{W.events}</span>
          <Small>{`${W.pendingReview} ${rows.length}`}</Small>
        </span>
        <TextLink href="/review?tab=events">Review</TextLink>
      </section>
    );
  return (
    <Card
      title={
        <>
          {W.events} <Small>{`${W.pendingReview} ${rows.length}`}</Small>
        </>
      }
      icon={<Icon name="events" size={16} />}
    >
      <Stack gap={2}>
        <Small>{W.howTo}</Small>
        <div className={st.sideList}>
          {rows.map((r) => (
            <PendingEventRowItem key={`${r.kind}:${r.id}`} row={r} withEvent />
          ))}
        </div>
      </Stack>
    </Card>
  );
}
