// Server Components: fetch with the queries, hand plain props to the client views.
import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionCard } from "@/shared/ui/section-card";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { ACCOUNT_RESEARCH_WORDS } from "@/shared/ui/words";
import { AccountBriefPanel } from "@/modules/briefs/server";
import { AccountResearchPanel, AccountWatchPanel } from "@/modules/collectors/server";
import { WaysInPanel } from "@/modules/crm/server";
import { AccountLeadPanel } from "@/modules/leads/server";
import { AccountBidsPanel } from "@/modules/bids/server";
import { AccountSignalsPanel } from "@/modules/recommendations/server";
import { AccountTendersPanel } from "@/modules/tenders/server";
import { SuppressionPanel } from "./suppression-panel";
import { AccountsListView } from "./accounts-list-view";
import { AccountsOverview } from "./accounts-overview";
import { RecheckAllScores, ScubaCard } from "./scuba-card";
import {
  AccountBody,
  AccountMasthead,
  ActivityView,
  ClaimsList,
  DfrProfileView,
  PeopleList,
  RelationsView,
} from "./account-view";
import {
  accountDisagreements,
  getAccountClaims,
  getAccountCore,
  getAccountPeople,
  getAccountRelations,
  getAccountOverview,
  getDockStanding,
  listAccountCountries,
  listAccounts,
  newerLikelyStage,
  parseAccountListParams,
} from "../server/queries";
import type { AccountCore, AccountListParams } from "../server/types";

type SearchParams = Record<string, string | string[] | undefined>;

/** `/accounts`: reads search params, lists one page. Render inside <Suspense>. */
export async function AccountsListPanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = parseAccountListParams(await searchParams);
  const [result, countries] = await Promise.all([listAccounts(params), listAccountCountries()]);
  // The overview streams in on its own, so the table never waits for the charts.
  const overview = (
    <SectionErrorBoundary label="the overview">
      <Suspense fallback={<LoadingBlock rows={4} />}>
        <OverviewSection params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
  return <AccountsListView result={result} params={{ ...params, page: result.page }} countries={countries} overview={overview} />;
}

async function OverviewSection({ params }: { params: AccountListParams }) {
  const overview = await getAccountOverview({ showBlocked: params.showBlocked, showCrm: params.showCrm || params.crm !== null });
  return <AccountsOverview overview={overview} params={params} />;
}

// ---------------------------------------------------------------------------
// Account page
// ---------------------------------------------------------------------------

async function ClaimsSection({ accountId }: { accountId: string }) {
  return <ClaimsList claims={await getAccountClaims(accountId)} />;
}

async function PeopleSection({ accountId }: { accountId: string }) {
  return <PeopleList groups={await getAccountPeople(accountId)} />;
}

async function RelationsSection({ accountId }: { accountId: string }) {
  return <RelationsView relations={await getAccountRelations(accountId)} />;
}

function Section({ title, about, label, children }: { title: string; about: string; label: string; children: ReactNode }) {
  return (
    <SectionCard title={title} about={about}>
      <SectionErrorBoundary label={label}>
        <Suspense fallback={<LoadingBlock rows={4} />}>{children}</Suspense>
      </SectionErrorBoundary>
    </SectionCard>
  );
}

/** `/accounts/[id]`: masthead + two columns of section cards. Render inside <Suspense>. */
export async function AccountPagePanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getAccountCore(id);
  if (lookup.status === "not_found") notFound();
  if (lookup.status === "merged") redirect(`/accounts/${lookup.winnerId}`);
  const account: AccountCore = lookup.account;

  const [claims, dock] = await Promise.all([getAccountClaims(account.id), getDockStanding(account.id)]);
  const anchor = claims.find((c) => c.id === account.anchorClaimId) ?? null;
  const likelyStage = newerLikelyStage(claims, anchor);
  const disagreements = accountDisagreements(account, claims);

  return (
    <>
      <AccountMasthead account={account} anchor={anchor} likelyStage={likelyStage} dock={dock} disagreements={disagreements} />
      <AccountBody
        left={
          <>
            <Section
              title="Facts"
              about="What sources say about this agency, with the best proof for each fact."
              label="claims"
            >
              <ClaimsSection accountId={account.id} />
            </Section>
            <Section
              title="Relationships"
              about="Parent body, units, integrators and drone service providers."
              label="relationships"
            >
              <RelationsSection accountId={account.id} />
            </Section>
          </>
        }
        right={
          <>
            <SectionCard
              title="Score"
              about="SCUBA: Scale, Clarity, Urgency, Budget and Authority, suggested from proven facts. A part set by hand always wins."
            >
              <ScubaCard
                accountId={account.id}
                scuba={account.scuba}
                hasFacts={account.hasFacts}
                researchStatus={account.researchStatus}
              />
            </SectionCard>
            {/* Buying signals (owner decision 14): accepted facts, suggestions pending review, notices, warm introductions, stale records. */}
            <SectionErrorBoundary label="the buying signals">
              <Suspense fallback={null}>
                <AccountSignalsPanel accountId={account.id} accountName={account.name} />
              </Suspense>
            </SectionErrorBoundary>
            <Section
              title="Ways in"
              about="Who already trusts Secura and is linked to this agency: a former employer, a partner, a shared group. Suggestions only; you write the way in."
              label="ways in"
            >
              <WaysInPanel accountId={account.id} />
            </Section>
            <Section title="Lead" about="Where this agency stands against the lead rule, and its lead once you qualify it." label="the lead">
              <AccountLeadPanel accountId={account.id} />
            </Section>
            {/* Tenders and bids (P9c): each card shows only when the account has any. */}
            <SectionErrorBoundary label="the tenders">
              <Suspense fallback={null}>
                <AccountTendersPanel accountId={account.id} />
              </Suspense>
            </SectionErrorBoundary>
            <SectionErrorBoundary label="the bids">
              <Suspense fallback={null}>
                <AccountBidsPanel accountId={account.id} />
              </Suspense>
            </SectionErrorBoundary>
            <Section title="Account Brief" about="A short summary built only from accepted facts, each line citing them. Never saved as fact." label="the account brief">
              <AccountBriefPanel accountId={account.id} />
            </Section>
            <Section title="Never email" about="Customers, open deals, other CRMs, do-not-contact and opt-outs. A suppressed agency is never a lead and gets no Ready brief." label="suppression">
              <SuppressionPanel accountId={account.id} />
            </Section>
            <Section title={ACCOUNT_RESEARCH_WORDS.researchTitle} about={ACCOUNT_RESEARCH_WORDS.researchAbout} label="research">
              <AccountResearchPanel accountId={account.id} />
            </Section>
            <Section title={ACCOUNT_RESEARCH_WORDS.alertsTitle} about={ACCOUNT_RESEARCH_WORDS.alertsAbout} label="the news alerts">
              <AccountWatchPanel accountId={account.id} />
            </Section>
            <SectionCard title="DFR profile" about="Agency type and size.">
              <DfrProfileView account={account} />
            </SectionCard>
            <Section
              title="People"
              about="People in a current job here, grouped by level, most senior first."
              label="people"
            >
              <PeopleSection accountId={account.id} />
            </Section>
            <SectionCard title="Activity" about="Outreach, replies and meetings.">
              <ActivityView />
            </SectionCard>
          </>
        }
      />
    </>
  );
}

/** Settings › Scores: re-check every agency's SCUBA score. */
export function ScoresSettingsPanel() {
  return <RecheckAllScores />;
}
