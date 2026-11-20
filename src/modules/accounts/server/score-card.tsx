import "server-only";
import Link from "next/link";
import { Card, Muted, Row, Stack, formatDay } from "@/shared/kit";
import st from "../ui/score-card.module.css";
import { Icon } from "@/shared/shell/icons";
import { ACCOUNT_TIER_WORDS, SCORE_CARD_WORDS as W, SCORE_WORDS } from "@/shared/ui/words";
import { RecheckScoreButton, SetTierButton } from "../ui/score-actions";
import { getAccountScore, SCORE_MESSAGES } from "./scoring";

const tierWord = (t: number | null) => (t === 1 || t === 2 || t === 3 ? ACCOUNT_TIER_WORDS[t] : null);

/**
 * Account Overview › Score (remediation plan Phase 5 item 2): Tier, Fit and Intent with the reasons scoring saved
 * (`score_breakdown`, CODE), Re-check score, and Set by hand for approvers and admins (a person always wins:
 * "Set by hand by X on date", with the computed tier beside it).
 */
export async function AccountScoreCard({ accountId, canWrite }: { accountId: string; canWrite: boolean }) {
  const sc = await getAccountScore(accountId);
  const actions = sc.hasProfile ? (
    <Row gap={2}>
      <RecheckScoreButton accountId={accountId} />
      {canWrite ? <SetTierButton accountId={accountId} current={sc.tier} computed={sc.computedTier} isSet={sc.setByHand !== null} /> : null}
    </Row>
  ) : undefined;
  if (!sc.hasProfile)
    return (
      <Card title={W.title} icon={<Icon name="accounts" size={16} />}>
        <Muted>{SCORE_MESSAGES.noProfile}</Muted>
      </Card>
    );
  const tw = tierWord(sc.tier);
  const tierNote = sc.setByHand
    ? [W.setByLine(sc.setByHand.by, sc.setByHand.at ? formatDay(sc.setByHand.at) : null), W.computed(sc.computedTier), sc.setByHand.reason].filter(Boolean).join(". ")
    : tw?.hint;
  // Compact (owner, 19 Nov 2026): one summary line, Fit and Intent side by side, each reason on one line with its points.
  const reasons = (part: "fit" | "intent") =>
    sc.items
      .filter((i) => i.part === part && i.points > 0)
      .sort((a, b) => b.points - a.points)
      .map((i) => ({ key: `${i.key}-${i.claimId ?? ""}`, label: i.reason, href: i.claimId ? `/claims/${i.claimId}` : undefined, value: i.points }));
  const part = (key: "fit" | "intent", total: number | null, empty: string) => {
    const rows = reasons(key);
    // One scale for both columns, so a 1-point reason never draws a full bar.
    const max = Math.max(1, ...sc.items.map((i) => i.points));
    return (
      <section className={st.part} aria-label={SCORE_WORDS[key].label}>
        <h3 className={st.partHead} title={SCORE_WORDS[key].hint}>
          {SCORE_WORDS[key].label}
          <span>{total === null ? W.notScored : W.of100(total)}</span>
        </h3>
        {rows.length ? (
          <ul className={st.rows}>
            {rows.map((r) => (
              <li key={r.key} className={st.row}>
                <span className={st.pts}>{r.value}</span>
                {r.href ? (
                  <Link className={st.reason} href={r.href}>
                    {r.label}
                  </Link>
                ) : (
                  <span className={st.reason}>{r.label}</span>
                )}
                <span className={st.bar} aria-hidden="true">
                  <i style={{ width: `${Math.round((r.value / max) * 100)}%` }} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <span className={st.note}>{empty}</span>
        )}
      </section>
    );
  };
  return (
    <Card title={W.title} icon={<Icon name="accounts" size={16} />} action={actions}>
      <Stack gap={3}>
        <div className={st.summary}>
          <span className={st.stat}>
            <span className={st.statLabel} title={W.cutoff(sc.cutoff, sc.intentAboveWithFit)}>
              {W.tierLabel}
            </span>
            <span className={st.statValue}>{tw?.label ?? W.notScored}</span>
          </span>
          <span className={st.stat}>
            <span className={st.statLabel} title={SCORE_WORDS.fit.hint}>
              {SCORE_WORDS.fit.label}
            </span>
            <span className={st.statValue}>{sc.fit === null ? W.notScored : W.of100(sc.fit)}</span>
          </span>
          <span className={st.stat}>
            <span className={st.statLabel} title={SCORE_WORDS.intent.hint}>
              {SCORE_WORDS.intent.label}
            </span>
            <span className={st.statValue}>{sc.intent === null ? W.notScored : W.of100(sc.intent)}</span>
          </span>
        </div>
        {tierNote ? <span className={st.note}>{tierNote}</span> : null}
        {sc.items.length === 0 ? (
          <Muted>{W.noReasons}</Muted>
        ) : (
          <div className={st.parts}>
            {part("fit", sc.fit, W.noReasons)}
            {part("intent", sc.intent, W.noSignals)}
          </div>
        )}
        {sc.scoredAt ? <span className={st.foot}>{W.lastScored(formatDay(sc.scoredAt))}</span> : null}
      </Stack>
    </Card>
  );
}
