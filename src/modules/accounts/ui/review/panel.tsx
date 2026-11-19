// Server Component: `/accounts/[id]/review`, rebuilt around fact groups (plan Part G, owner 18 Nov 2026).
// Header with the counts, quick views (Pending review · Added automatically · All) and filters in the URL, the fact
// list (client), then Effect on the score, Where sources disagree, What is still missing and Already accepted.
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Card, CardGrid, EmptyState, FilterBar, LinkButton, PageHeader, QuickViews, Small, Stack, kitStyles as s } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { ACCOUNT_TIER_WORDS } from "@/shared/ui/words";
import { V7_REVIEW_WORDS } from "@/shared/ui/words-v7-admin";
import { isPseudoFactId, REVIEW_QUESTIONS, type ReviewQuestion } from "../../rules/answers";
import { AddedAutomaticallyCard } from "../../server/auto-accept-panels";
import { getPendingAutoAccept } from "../../server/auto-accept-queries";
import { getAccountFactGroups, type FactGroupView } from "../../server/fact-groups";
import { getAgencyReview, nextReviewAccount } from "../../server/review";
import { getScopeCountry } from "@/shared/shell/scope";
import { REVIEW_COUNT_WORDS } from "@/shared/ui/words-review-counts";
import type { AgencyReviewView, ScoreSnapshot } from "../../server/review-types";
import { FactReview } from "./fact-review";
import { FACT_REVIEW_WORDS as F, GAP_LABELS, REVIEW_LABELS } from "./labels";
import { ResearchStatusButtons } from "./review-kit";

const W = V7_REVIEW_WORDS.account;
const N = REVIEW_COUNT_WORDS.account;
type SearchParams = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

const tierText = (x: ScoreSnapshot) => (x.tier === null ? "Not scored" : ACCOUNT_TIER_WORDS[x.tier].label);
const parts = (x: ScoreSnapshot) => (x.fit === null || x.intent === null ? "" : ` (Fit ${x.fit} · Intent ${x.intent})`);
function impactText(impact: AgencyReviewView["impact"]): string {
  if (!impact) return REVIEW_LABELS.impactNoProfile;
  const { before, after } = impact;
  if (before.tier !== after.tier) return REVIEW_LABELS.impactChange(`${tierText(before)}${parts(before)}`, `${tierText(after)}${parts(after)}`);
  return before.intent === after.intent && before.fit === after.fit ? REVIEW_LABELS.impactSame(`${tierText(before)}${parts(before)}`) : REVIEW_LABELS.impactSame(`${tierText(before)}${parts(before)} → ${parts(after).trim()}`);
}

const disagrees = (g: FactGroupView) => g.verdict === "wrong" || g.verdict === "not_supported";
const origins = (g: FactGroupView) => new Set([g.lead, ...g.others].map((p) => p.origin));

/** `/accounts/[id]/review`. Render inside <Suspense>. */
export async function AgencyReviewPanel({ params, searchParams }: { params: Promise<{ id: string }>; searchParams?: Promise<SearchParams> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams ?? Promise.resolve({} as SearchParams)]);
  const lookup = await getAgencyReview(id);
  if (lookup.status === "not_found") notFound();
  if (lookup.status === "merged") redirect(`/accounts/${lookup.winnerId}/review`);
  const review = lookup.review;
  const scope = await getScopeCountry();
  const [facts, batches, next] = await Promise.all([getAccountFactGroups(id), getPendingAutoAccept(id), nextReviewAccount(id, scope)]);
  const groups = facts?.groups ?? [];
  const autoCount = batches.reduce((n, b) => n + b.items.filter((i) => i.reviewState === "pending").length, 0);

  const viewParam = one(sp.view);
  const view: "pending" | "auto" | "all" = viewParam === "auto" || viewParam === "all" ? viewParam : "pending";
  const qParam = one(sp.q);
  const question = (REVIEW_QUESTIONS as readonly string[]).includes(qParam ?? "") ? (qParam as ReviewQuestion) : null;
  const origin = one(sp.origin);
  const second = one(sp.second);
  const shown = groups.filter(
    (g) => (!question || g.question === question) && (!origin || origins(g).has(origin as "ai" | "import" | "manual")) && (second !== "disagrees" || disagrees(g)),
  );

  const href = (v: string) => {
    const next = new URLSearchParams();
    for (const [k, val] of Object.entries(sp)) if (typeof val === "string" && k !== "view") next.set(k, val);
    if (v !== "pending") next.set("view", v);
    const qs = next.toString();
    return qs ? `?${qs}` : "?";
  };
  const counts = facts?.counts;
  const knownTotal = review.questions.reduce((n, q) => n + q.known.length, 0);

  return (
    <Stack gap={5}>
      <PageHeader
        title={review.account.name}
        eyebrow={review.account.countryName ?? undefined}
        description={counts ? F.counts(counts) : W.intro(review.openCount)}
        actions={
          <>
            <ResearchStatusButtons accountId={id} status={review.account.researchStatus} />
            <LinkButton href={`/accounts/${id}`}>{W.open}</LinkButton>
            {/* Next after each decision (remediation plan Phase 5 item 5): the queue's next account in the same scope. */}
            {next ? <LinkButton href={`/accounts/${next.accountId}/review`}>{N.nextAccount}</LinkButton> : null}
          </>
        }
      />
      {groups.length === 0 && autoCount === 0 ? (
        <Card>
          <EmptyState
            title={N.allDone}
            action={
              <span className={s.row} style={{ gap: "var(--s3)" }}>
                {next ? <LinkButton href={`/accounts/${next.accountId}/review`} variant="primary">{N.nextAccountNamed(next.name)}</LinkButton> : null}
                <LinkButton href="/review" variant={next ? "text" : "primary"}>{N.backToQueue}</LinkButton>
              </span>
            }
          />
        </Card>
      ) : null}
      <QuickViews
        items={[
          { label: F.views.pending, href: href("pending"), count: groups.length, active: view === "pending" },
          { label: F.views.auto, href: href("auto"), count: autoCount, active: view === "auto" },
          { label: F.views.all, href: href("all"), count: groups.length + autoCount, active: view === "all" },
        ]}
      />
      {view !== "auto" ? (
        <>
          <FilterBar
            keep={["view"]}
            selects={[
              { name: "q", label: F.filters.question, options: REVIEW_QUESTIONS.map((q) => ({ value: q, label: W.questions[q] })) },
              {
                name: "origin",
                label: F.filters.origin,
                options: [
                  { value: "ai", label: W.sources.ai },
                  { value: "import", label: W.sources.import },
                  { value: "manual", label: W.sources.manual },
                ],
              },
              { name: "second", label: F.filters.second, options: [{ value: "disagrees", label: W.disagrees }] },
            ]}
          />
          {groups.length === 0 && autoCount === 0 ? null : <FactReview accountId={id} groups={shown} />}
        </>
      ) : null}
      {view !== "pending" ? (
        autoCount > 0 ? (
          <Suspense fallback={<Small>Loading…</Small>}>
            <AddedAutomaticallyCard accountId={id} accountName={review.account.name} />
          </Suspense>
        ) : view === "auto" ? (
          <Card>
            <EmptyState title={F.emptyAuto} />
          </Card>
        ) : null
      ) : null}

      <CardGrid cols={3}>
        <Card title={REVIEW_LABELS.impact} icon={<Icon name="accounts" size={16} />}>
          <Small>{REVIEW_LABELS.impactAbout}</Small>
          <p style={{ margin: 0 }}>{impactText(review.impact)}</p>
        </Card>
        <Card title={REVIEW_LABELS.contradictions} icon={<Icon name="review" size={16} />}>
          {review.contradictions.length === 0 ? (
            <Small>{REVIEW_LABELS.noContradictions}</Small>
          ) : (
            <Stack gap={4}>
              {review.contradictions.map((d, i) => (
                <Stack key={`${d.factId}-${i}`} gap={2}>
                  <b>{d.what}</b>
                  <ol className={s.plainList} style={{ display: "grid", gap: "var(--s2)" }}>
                    {d.sides.map((side, j) => (
                      <li key={j} style={{ borderLeft: "2px solid var(--hairline)", paddingLeft: "var(--s2)" }}>
                        <Stack gap={1}>
                          <span>
                            {isPseudoFactId(side.factId) ? (
                              <>
                                <Small>{REVIEW_LABELS.newFact}: </Small>
                                {side.text}
                              </>
                            ) : (
                              <Link href={`/claims/${side.factId}`}>{side.text}</Link>
                            )}
                          </span>
                          <Small>{`Source: ${side.from}${side.when ? `, ${side.when}` : ""}`}</Small>
                        </Stack>
                      </li>
                    ))}
                  </ol>
                </Stack>
              ))}
            </Stack>
          )}
        </Card>
        <Card title={REVIEW_LABELS.gaps} icon={<Icon name="review" size={16} />}>
          {review.gaps.length === 0 ? (
            <Small>{REVIEW_LABELS.noGaps}</Small>
          ) : (
            <ul className={s.plainList} style={{ display: "grid", gap: "var(--s2)" }}>
              {review.gaps.map((g) => (
                <li key={g.kind}>
                  {GAP_LABELS[g.kind]}
                  {g.mayFill > 0 ? <Small> {GAP_LABELS.mayFill(g.mayFill)}</Small> : null}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </CardGrid>
      <Card title={W.alsoKnown} icon={<Icon name="accounts" size={16} />}>
        {knownTotal === 0 ? (
          <Small>{REVIEW_LABELS.nothingKnown}</Small>
        ) : (
          <details className={s.disclose}>
            <summary>{`${knownTotal} ${W.alsoKnown.toLowerCase()}`}</summary>
            <ul className={s.plainList} style={{ display: "grid", gap: "var(--s2)" }}>
              {review.questions.flatMap((q) =>
                q.known.map((f) => (
                  <li key={`${q.question}-${f.id}`}>
                    <Small>{W.questions[q.question]}</Small> <Link href={`/claims/${f.id}`}>{f.sentence}</Link>
                    {f.when ? <Small>{`, ${f.when}`}</Small> : null}
                  </li>
                )),
              )}
            </ul>
          </details>
        )}
      </Card>
    </Stack>
  );
}
