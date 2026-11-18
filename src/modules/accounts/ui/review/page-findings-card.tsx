// Server Component: the saved page's "AI suggestions" card (plan Part G). Per account, one row per fact the AI proposed
// from this page, its status and how it compares with the account; then the names it could not link.
import Link from "next/link";
import { z } from "zod";
import { Card, PriorityPill, Small, Tag, kitStyles as s } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import {
  AUTO_ACCEPT_WORDS,
  SUGGESTION_WORDS,
  V7_SIGNAL_WORDS,
} from "@/shared/ui/words";
import { V7_REVIEW_WORDS } from "@/shared/ui/words-v7-admin";
import {
  getPageFindings,
  type PageFactRow,
  type PageFactStatus,
} from "../../server/page-findings";
import { FACT_REVIEW_WORDS as F } from "./labels";

const W = V7_REVIEW_WORDS.account;
const statusWord = (st: PageFactStatus) =>
  st === "auto" ? AUTO_ACCEPT_WORDS.title : SUGGESTION_WORDS.status[st];
const rowStyle = {
  padding: "var(--s3) var(--s5)",
  borderTop: "1px solid var(--hairline)",
  display: "flex",
  gap: "var(--s3)",
  flexWrap: "wrap",
  alignItems: "flex-start",
  justifyContent: "space-between",
} as const;

/** The fact in one line: a stage in its word, values separated by commas. */
function lineOf(f: PageFactRow): string {
  const parts = f.line.split(" · ");
  if (f.question === "stage" && parts[0])
    parts[0] = V7_SIGNAL_WORDS.stages[parts[0].toLowerCase()] ?? parts[0];
  return parts.join(", ");
}

function FactLine({ itemId, fact: f }: { itemId: string; fact: PageFactRow }) {
  const meta = [
    W.questions[f.question],
    statusWord(f.status),
    f.pageCount > 1 ? F.sources(f.pageCount) : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <div style={rowStyle}>
      <div
        style={{
          flex: "1 1 280px",
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 2,
        }}
      >
        <span className={s.row} style={{ gap: "var(--s2)" }}>
          {f.priority ? <PriorityPill label={F.priority} /> : null}
          <span style={{ overflowWrap: "anywhere" }}>{lineOf(f)}</span>
          {f.relation ? (
            <Tag
              tone={
                f.relation === "new"
                  ? "accounts"
                  : f.relation === "known"
                    ? undefined
                    : "signals"
              }
            >
              {F.status[f.relation]}
            </Tag>
          ) : null}
        </span>
        <Small>{meta}</Small>
        {f.priority ? (
          <Small>{`${V7_SIGNAL_WORDS.whyItMatters}: ${V7_SIGNAL_WORDS.priorityRules[f.priority]}`}</Small>
        ) : null}
      </div>
      <span className={s.row} style={{ gap: "var(--s3)" }}>
        {f.answerId ? (
          <Link href={`/pages/${itemId}?answer=${f.answerId}`} scroll={false}>
            {F.showInText}
          </Link>
        ) : null}
        {f.claimId ? (
          <Link href={`/claims/${f.claimId}`}>{F.theFact}</Link>
        ) : null}
      </span>
    </div>
  );
}

/** Top of `/pages/[id]`. Render inside <Suspense>; nothing when the AI proposed nothing from this page. */
export async function PageFindingsCard({ itemId }: { itemId: string }) {
  const found = await getPageFindings(itemId);
  if (found.total === 0) return null;
  return (
    <div style={{ marginBottom: "var(--s5)" }}>
      <Card
        flush
        title={
          <>
            {F.pageCard} <Small>{found.total.toLocaleString("en-GB")}</Small>
          </>
        }
        icon={<Icon name="review" size={16} />}
      >
        <div style={{ padding: "0 var(--s5) var(--s3)" }}>
          <Small>{F.pageCardAbout}</Small>
        </div>
        {found.accounts.map((a) => (
          <div key={a.id}>
            <div
              style={{
                ...rowStyle,
                background: "var(--ground)",
                alignItems: "center",
              }}
            >
              <b>
                <Link href={`/accounts/${a.id}`}>{a.name}</Link>
              </b>
              {a.facts.some((f) => f.status === "proposed") ? (
                <Link href={`/accounts/${a.id}/review`}>{F.review}</Link>
              ) : null}
            </div>
            {a.facts.map((f) => (
              <FactLine key={f.key} itemId={itemId} fact={f} />
            ))}
          </div>
        ))}
        {found.unlinked.length > 0 ? (
          <div>
            <div
              style={{
                ...rowStyle,
                background: "var(--ground)",
                alignItems: "center",
              }}
            >
              <b>{F.unlinked}</b>
              <Link href="/review?tab=match">{F.matchReview}</Link>
            </div>
            {found.unlinked.map((u) => (
              <div key={u.name} style={rowStyle}>
                <span style={{ overflowWrap: "anywhere" }}>
                  {u.name ? `“${u.name}”` : "—"}
                </span>
                <Small>{F.unlinkedLine(u.count)}</Small>
              </div>
            ))}
          </div>
        ) : null}
      </Card>
    </div>
  );
}

/** The card for a route: takes the route's params (invalid ids render nothing; the page itself says not found). */
export async function PageFindingsPanel({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return z.uuid().safeParse(id).success ? (
    <PageFindingsCard itemId={id} />
  ) : null;
}
