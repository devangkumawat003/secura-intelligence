"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Badge, Box, Button, Chip, ChipGroup, Text, TextArea } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PLAYBOOK_WORDS } from "@/modules/extraction";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { askAction, startAccountResearchAction, startDiscoveryAction } from "../server/actions";
import type { AskResult, ResearchRunRow } from "../server/research";
import type { CollectorActionResult } from "../server/types";
import { RunsView } from "./research-card";

const EXAMPLES = ["Find drone first responder leads in Europe", "Police and fire agencies with docks in the Nordics", "Who leads the drone programme at Politiet", "Research Hamburg"];

/** Research › Ask: a request in plain words → a plan to check → a run in the background. */
export function AskView({ runs, firecrawlOn, aiOn }: { runs: ResearchRunRow[]; firecrawlOn: boolean; aiOn: boolean }) {
  const [request, setRequest] = useState("");
  const [plan, setPlan] = useState<Extract<AskResult, { ok: true }> | null>(null);
  const [countries, setCountries] = useState<string[]>([]);
  const [message, setMessage] = useState<CollectorActionResult | null>(null);
  const [planning, startPlanning] = useTransition();
  const [running, startRunning] = useTransition();
  const router = useRouter();

  const ask = () =>
    startPlanning(async () => {
      setMessage(null);
      setPlan(null);
      const r = await askAction({ request });
      if (!r.ok) {
        setMessage(r);
        return;
      }
      setPlan(r);
      setCountries(r.countries.map((c) => c.country));
    });
  const run = () =>
    startRunning(async () => {
      if (!plan) return;
      const r = plan.plan.mode === "account" && plan.plan.accountName ? await startAccountResearchAction({ accountName: plan.plan.accountName, playbook: plan.plan.playbook ?? "find-dock-evidence" }) : await startDiscoveryAction({ goal: plan.plan.goal, countries });
      setMessage(r);
      if (r.ok) {
        setPlan(null);
        setRequest("");
        router.refresh();
      }
    });

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <SectionCard title="Ask the researcher" about="Say what you want in plain words: a region, a country, a city or one account. You see the plan first; nothing runs until you press Run. The researcher finds and saves pages; the AI reads them; you approve what it found in the Inbox.">
        <Box display="flex" flexDirection="column" gap="spacing.4">
          {!aiOn && <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} description="The AI provider is off, so the researcher cannot run. Start it (npm run ai:proxy locally) or set the API key." />}
          {!firecrawlOn && <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} description="Firecrawl is not set up (FIRECRAWL_API_KEY), so the researcher has no web search. Only the tender register and known pages are available." />}
          <TextArea label="What should I research?" value={request} onChange={({ value }) => setRequest(value ?? "")} numberOfLines={2} placeholder={EXAMPLES[0]} maxCharacters={1000} />
          <Box display="flex" gap="spacing.2" flexWrap="wrap" alignItems="center">
            <Text size="xsmall" color="surface.text.gray.muted">Examples:</Text>
            {EXAMPLES.map((e) => (
              <Button key={e} size="xsmall" variant="tertiary" onClick={() => setRequest(e)}>
                {e}
              </Button>
            ))}
          </Box>
          <Box>
            <Button icon={ACTION_ICONS.ai} variant="primary" isLoading={planning} isDisabled={request.trim().length < 3 || !aiOn} onClick={ask}>
              Plan the research
            </Button>
          </Box>
          {message && !plan && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
        </Box>
      </SectionCard>

      {plan && (
        <SectionCard title="The plan" about="Check it, remove countries you do not want, then Run.">
          <Box display="flex" flexDirection="column" gap="spacing.4">
            <Text size="small">{plan.plan.goal}</Text>
            {plan.plan.mode === "account" ? (
              <Text size="small">
                {`One account: ${plan.plan.accountName ?? "?"} · playbook ${PLAYBOOK_WORDS[plan.plan.playbook ?? "find-dock-evidence"]}`}
              </Text>
            ) : (
              <>
                <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                  <Badge size="small" color="information">{`${countries.length} countries`}</Badge>
                  <Badge size="small" color="neutral">{`${plan.batches} run${plan.batches === 1 ? "" : "s"} of up to 12 countries`}</Badge>
                  <Text size="xsmall" color="surface.text.gray.muted">Per country: up to 3 searches, 6 pages opened, plus the EU tender register where it applies.</Text>
                </Box>
                <ChipGroup accessibilityLabel="Countries to search" selectionType="multiple" value={countries} onChange={({ values }) => setCountries(values)}>
                  {plan.countries.map((c) => (
                    <Chip key={c.country} value={c.country}>
                      {`${c.name}${c.nativeKeywords ? "" : " (English)"}`}
                    </Chip>
                  ))}
                </ChipGroup>
              </>
            )}
            {plan.notes.map((n) => (
              <Text key={n} size="xsmall" color="feedback.text.notice.intense">{n}</Text>
            ))}
            <Box display="flex" gap="spacing.3">
              <Button icon={ACTION_ICONS.run} variant="primary" isLoading={running} isDisabled={plan.plan.mode === "discover" && countries.length === 0} onClick={run}>
                Run
              </Button>
              <Button variant="tertiary" onClick={() => setPlan(null)}>Cancel</Button>
            </Box>
            {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
          </Box>
        </SectionCard>
      )}

      <SectionCard title="Runs" about="Every run with its steps: what was searched, what was opened and why, what the reader proposed. Refresh to see a running one advance.">
        <Box marginBottom="spacing.3">
          <AppLink href="/inbox" size="small">Open the Inbox</AppLink>
        </Box>
        <RunsView runs={runs} />
      </SectionCard>
    </Box>
  );
}
