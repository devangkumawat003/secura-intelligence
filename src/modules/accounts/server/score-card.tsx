import "server-only";
import { BarList, Card, FieldGrid, H3, Muted, Row, Small, Stack, formatDay, type KeyField } from "@/shared/kit";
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
  const fields: KeyField[] = [
    { label: W.tierLabel, value: tw?.label ?? W.notScored, note: tierNote, help: W.cutoff(sc.cutoff, sc.intentAboveWithFit) },
    { label: SCORE_WORDS.fit.label, value: sc.fit === null ? W.notScored : W.of100(sc.fit), help: SCORE_WORDS.fit.hint },
    { label: SCORE_WORDS.intent.label, value: sc.intent === null ? W.notScored : W.of100(sc.intent), help: SCORE_WORDS.intent.hint },
  ];
  const reasons = (part: "fit" | "intent") =>
    sc.items
      .filter((i) => i.part === part && i.points > 0)
      .sort((a, b) => b.points - a.points)
      .map((i) => ({ key: `${i.key}-${i.claimId ?? ""}`, label: i.reason, href: i.claimId ? `/claims/${i.claimId}` : undefined, value: i.points }));
  const fit = reasons("fit");
  const intent = reasons("intent");
  return (
    <Card title={W.title} icon={<Icon name="accounts" size={16} />} action={actions}>
      <Stack gap={4}>
        <FieldGrid fields={fields} />
        {sc.items.length === 0 ? (
          <Muted>{W.noReasons}</Muted>
        ) : (
          <>
            <Stack gap={2}>
              <H3>{SCORE_WORDS.fit.label}</H3>
              {fit.length ? <BarList rows={fit} label={SCORE_WORDS.fit.label} /> : <Muted>{W.noReasons}</Muted>}
            </Stack>
            <Stack gap={2}>
              <H3>{SCORE_WORDS.intent.label}</H3>
              {intent.length ? <BarList rows={intent} label={SCORE_WORDS.intent.label} /> : <Muted>{W.noSignals}</Muted>}
            </Stack>
          </>
        )}
        {sc.scoredAt ? <Small>{W.lastScored(formatDay(sc.scoredAt))}</Small> : null}
      </Stack>
    </Card>
  );
}
