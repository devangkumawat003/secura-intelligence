import "server-only";
import type { ReactNode } from "react";
import { CRM_SYSTEM_WORDS } from "@/modules/crm";
import { Card, DotWord, kitStyles, Muted, Small, Stack, TextLink } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { ACCOUNT_LEAD_WORDS as W, LEAD_WORDS, SUPPRESSION_WORDS, V7_LEAD_WORDS } from "@/shared/ui/words";
import { DEFAULT_LEAD_PARAMS } from "../rules/qualification";
import { DisqualifyButton, QualifyButton, UndoDisqualifyButton, type QualifyChoice } from "../ui/v7-lead-actions";
import { getAccountQualification, type AccountSuppression } from "./account-qualification";
import type { LeadChampionView } from "./types";

// Account record › Overview › Lead qualification (remediation plan Phase 1 item 4): every MQL criterion of
// rule 9.12 with Met / Not met, the plain reason and a link to the screen that fixes it. CODE owns every word
// here (no AI text). The standing comes from `getAccountLead` (the same check as the Leads page); this card only
// lays it out. Qualify / Disqualify reuse the Leads page modals; the RPCs are the real check.

type State = "met" | "not_met" | "not_checked";
type Criterion = { key: string; label: string; state: State; reason: ReactNode; link?: { href: string; label: string } | null };

/** Dot colours reuse the evidence/freshness tokens: green = Met, red = Not met, grey = Not checked. */
const DOT: Record<State, string> = { met: "fresh", not_met: "stale", not_checked: "single_weak_source" };
const STATE_WORD: Record<State, string> = { met: W.met, not_met: W.notMet, not_checked: W.notChecked };

const DOCK_KEYS = new Set(["confirmed_dji_dock", "dji_dock_not_live", "dji_dock_too_old"]);
const CONTACT_KEYS = new Set(["approachable_champion"]);
const TIER_KEYS = new Set(["scuba_tier", "tier"]);

const missingWord = (key: string) => W.missing[key] ?? W.otherMissing;
/** "needs a Verified DJI dock" for the one-step-away line; new keys fall back to the reason sentence. */
const needsWord = (key: string) => (V7_LEAD_WORDS.needs as Readonly<Record<string, string>>)[key] ?? missingWord(key).replace(/\.$/, "");

function suppressionLine(s: AccountSuppression): string {
  const reason = SUPPRESSION_WORDS[s.reason];
  return s.crm ? W.listedCrm(reason, CRM_SYSTEM_WORDS[s.crm.system], s.crm.name) : W.listed(reason);
}

const isApproachableStatus = (c: LeadChampionView) => c.contactStatus === "champion" || c.contactStatus === "decision_maker";

/** Contacts that pass every check but the agency's suppression (that is its own criterion here). */
const passesBesidesSuppression = (c: LeadChampionView) => isApproachableStatus(c) && c.reasons.every((r) => r === "account_suppressed");

function contactCriterion(accountId: string, champions: LeadChampionView[]): Criterion {
  const ok = champions.filter(passesBesidesSuppression);
  if (ok.length > 0) {
    const names = ok.slice(0, 2).map((c) => c.name).join(", ");
    return { key: "contact", label: W.criteria.contact, state: "met", reason: W.approachable(names, ok.length - 2), link: null };
  }
  const named = champions.filter(isApproachableStatus);
  if (named.length === 0)
    return { key: "contact", label: W.criteria.contact, state: "not_met", reason: W.noContacts, link: { href: `/accounts/${accountId}/contacts`, label: W.links.findChampion } };
  return {
    key: "contact",
    label: W.criteria.contact,
    state: "not_met",
    reason: (
      <Stack gap={1}>
        {named.slice(0, 3).map((c) => {
          const reasons = c.reasons.filter((r) => r !== "account_suppressed");
          return (
            <span key={c.championId}>
              <TextLink href={`/contacts/${c.personId}`}>{c.name}</TextLink>
              {reasons.length ? `: ${reasons.map((r) => LEAD_WORDS.notApproachable[r]).join(", ")}` : null}
              {reasons.includes("not_verified_recently") ? (
                <>
                  {" "}
                  <TextLink href={`/contacts/${c.personId}`}>{W.links.verifyJob}</TextLink>
                </>
              ) : null}
            </span>
          );
        })}
        {named.length > 3 ? <Muted>{V7_LEAD_WORDS.board.more(named.length - 3)}</Muted> : null}
      </Stack>
    ),
    link: null,
  };
}

function tierCriterion(tier: number | null): Criterion {
  const ok = tier !== null && DEFAULT_LEAD_PARAMS.qualifyingTiers.includes(tier);
  return { key: "tier", label: W.criteria.tier, state: ok ? "met" : "not_met", reason: ok ? W.tierValue(tier) : `${W.tierValue(tier)} ${missingWord("tier")}` };
}

function suppressionCriterion(rows: AccountSuppression[]): Criterion {
  if (rows.length === 0) return { key: "suppression", label: W.criteria.suppression, state: "met", reason: W.notListed };
  return {
    key: "suppression",
    label: W.criteria.suppression,
    state: "not_met",
    reason: (
      <Stack gap={1}>
        {rows.map((s) => (
          <span key={`${s.reason}-${s.crm?.system ?? ""}-${s.crm?.name ?? ""}`}>{suppressionLine(s)}</span>
        ))}
        {rows.some((s) => s.crm) ? <Muted>{W.salesOwns}</Muted> : null}
      </Stack>
    ),
  };
}

/** The Lead qualification card on the account Overview. Render inside <Suspense> (it reads the session). */
export async function AccountLeadQualificationCard({ accountId, accountName, tier }: { accountId: string; accountName: string; tier: number | null }) {
  const { lead, standing, suppression, canQualify } = await getAccountQualification(accountId);
  const openLead = lead && lead.status !== "disqualified" ? lead : null;
  const factsHref = `/accounts/${accountId}/activity`;
  const tierOk = tier !== null && DEFAULT_LEAD_PARAMS.qualifyingTiers.includes(tier);

  const rows: Criterion[] = [];
  let headline: string;
  let action: ReactNode = null;

  if (openLead) {
    const dockLost = openLead.recheck.includes("dock_not_proven");
    const contactLost = openLead.recheck.includes("champion_lost") || openLead.recheck.includes("champion_not_verified");
    rows.push({
      key: "dock",
      label: W.criteria.dock,
      state: dockLost ? "not_met" : "met",
      reason: dockLost ? LEAD_WORDS.recheck.dock_not_proven : (openLead.dockSentence ?? W.criteria.dock),
      link: { href: factsHref, label: W.links.allFacts },
    });
    rows.push({
      key: "contact",
      label: W.criteria.contact,
      state: contactLost ? "not_met" : "met",
      reason: contactLost
        ? openLead.recheck.filter((r) => r !== "dock_not_proven").map((r) => LEAD_WORDS.recheck[r]).join(", ")
        : W.approachable(openLead.championName ?? "", 0),
      link: { href: `/accounts/${accountId}/contacts`, label: W.links.openContact },
    });
    rows.push(tierCriterion(tier), suppressionCriterion(suppression));
    headline = W.headline.mql(openLead.qualifiedOn, openLead.qualifiedBy);
    if (openLead.recheck.length) headline += ` ${W.headline.flagged(openLead.recheck.map((r) => LEAD_WORDS.recheck[r]).join(", "))}`;
    if (canQualify) action = <DisqualifyButton leadId={openLead.id} accountName={accountName} />;
  } else {
    const missing = standing?.missing ?? [];
    // No standing: Tier 3 / not scored (only Tier 1–2 are checked), or Tier 1–2 with no dock fact and no contact at all.
    const dockKey = standing ? (missing as readonly string[]).find((k) => DOCK_KEYS.has(k)) : tierOk ? "confirmed_dji_dock" : null;
    if (!standing && !tierOk) {
      rows.push({ key: "dock", label: W.criteria.dock, state: "not_checked", reason: W.tierOnly, link: { href: factsHref, label: W.links.allFacts } });
      rows.push({ key: "contact", label: W.criteria.contact, state: "not_checked", reason: W.tierOnly, link: { href: `/accounts/${accountId}/contacts`, label: W.links.findChampion } });
    } else {
      rows.push(
        dockKey
          ? { key: "dock", label: W.criteria.dock, state: "not_met", reason: missingWord(dockKey), link: { href: factsHref, label: W.links.allFacts } }
          : {
              key: "dock",
              label: W.criteria.dock,
              state: "met",
              reason: standing?.dock ? `${standing.dock.sentence}${standing.dock.when ? ` ${standing.dock.when}` : ""}` : W.criteria.dock,
              link: standing?.dock ? { href: `/claims/${standing.dock.claimId}`, label: W.links.openFact } : null,
            },
      );
      rows.push(contactCriterion(accountId, standing?.champions ?? []));
    }
    rows.push(tierCriterion(tier), suppressionCriterion(suppression));
    // Missing-part keys this card does not know yet (new rule parts) still show, with their words or a generic line.
    for (const k of missing as readonly string[]) {
      if (!DOCK_KEYS.has(k) && !CONTACT_KEYS.has(k) && !TIER_KEYS.has(k)) rows.push({ key: k, label: missingWord(k), state: "not_met", reason: W.otherMissing, link: { href: "/leads", label: W.links.leads } });
    }

    const notMet = rows.filter((r) => r.state !== "met");
    if (standing?.isCandidate) headline = W.headline.candidate;
    else if (!standing && !tierOk) headline = W.headline.tierFirst;
    else if (notMet.length === 1 && notMet[0]) {
      const k = notMet[0].key;
      headline = W.headline.oneStep(k === "dock" ? needsWord(dockKey ?? "confirmed_dji_dock") : k === "contact" ? needsWord("approachable_champion") : k === "tier" ? needsWord("scuba_tier") : k === "suppression" ? W.onSuppressionList : needsWord(k));
    } else headline = W.headline.notYet(notMet.length);
    if (lead?.status === "disqualified")
      headline += ` ${W.headline.disqualified(lead.disqualifyReason ? LEAD_WORDS.disqualify[lead.disqualifyReason] : "", lead.disqualifiedOn)}`;

    if (canQualify && standing?.isCandidate && standing.dock) {
      const choice: QualifyChoice = {
        accountId,
        name: accountName,
        dock: { claimId: standing.dock.claimId, sentence: standing.dock.sentence },
        contacts: standing.champions.filter((p) => p.approachable).map((p) => ({ championId: p.championId, name: p.name, title: p.title, email: p.email })),
      };
      // The account header spends the screen's one primary button (Add to outreach), so Qualify is secondary here.
      if (choice.contacts.length) action = <QualifyButton choices={[choice]} triggerVariant="secondary" />;
    }
    // S-local-69: an approver or admin can disqualify an account that is not an MQL, and undo a person's
    // disqualification (an undone automatic MQL stays final; Qualify by hand still works).
    if (canQualify) {
      const second =
        lead?.status === "disqualified" ? (
          lead.disqualifyReason !== "undone" ? <UndoDisqualifyButton leadId={lead.id} accountName={accountName} /> : null
        ) : (
          <DisqualifyButton accountId={accountId} accountName={accountName} />
        );
      if (second)
        action = action ? (
          <span style={{ display: "flex", flexWrap: "wrap", gap: "var(--s2)", alignItems: "center" }}>
            {action}
            {second}
          </span>
        ) : (
          second
        );
    }
  }

  return (
    <Card title={W.title} icon={<Icon name="leads" size={16} />} action={action ?? undefined}>
      <p style={{ margin: 0 }}>{headline}</p>
      <div>
        {rows.map((r) => (
          <div key={r.key} style={{ display: "grid", gap: 2, padding: "var(--s2) 0", borderTop: "1px solid var(--hairline)" }}>
            <span style={{ display: "flex", flexWrap: "wrap", gap: "var(--s2)", alignItems: "baseline", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>{r.label}</span>
              <DotWord value={DOT[r.state]}>{STATE_WORD[r.state]}</DotWord>
            </span>
            <div className={kitStyles.small}>{r.reason}</div>
            {r.link ? (
              <Small>
                <TextLink href={r.link.href}>{r.link.label}</TextLink>
              </Small>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}
